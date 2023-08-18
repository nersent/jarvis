import { stdout } from "process";

import {
  None,
  Option,
  Some,
  delay,
  getCodeBlocks,
  randomString,
  writeJson,
} from "@nersent/js";
import { Inject, Injectable } from "@nestjs/common";
import chalk from "chalk";
import OpenAI from "openai";

import { ConfigService } from "./config_service";
import {
  EnvService,
  EnvTaskDoneEvent,
  EnvUserMessageEvent,
} from "./env_service";
import { OPEN_AI_CLIENT_TOKEN } from "./openai_client_provider";
import { SshClient } from "./ssh_client";

export interface Message {
  role: string;
  content: string;
}

export interface State extends Message {
  id: string;
  isDisabled?: boolean;
}

const FEEDBACK_ROLE = "user";

@Injectable()
export class JarvisService {
  public sshClient: Option<SshClient> = None;

  private contentBuffer = "";

  constructor(
    private readonly configService: ConfigService,
    private readonly envService: EnvService,
    @Inject(OPEN_AI_CLIENT_TOKEN) private readonly openAIClient: OpenAI,
  ) {}

  private async complete(ctx: Message[]): Promise<Message> {
    const res = await this.openAIClient.chat.completions.create({
      messages: ctx.map((e) => ({
        content: e.content,
        role: e.role,
      })) as any,
      model: "gpt-4",
      // model: "gpt-3.5-turbo-16k",
      // model: "gpt-3.5-turbo",
      temperature: 0.5,
      // max_tokens: ,
    });

    const { choices } = res;

    const choice = choices[0];

    return choice.message as Message;
  }

  public async init(): Promise<void> {
    const client = new SshClient({ useDataBuffer: true });
    this.sshClient = Some(client);

    client.on("data", (e) => {
      process.stdout.write(chalk.blackBright(e.message));
    });

    await client.connect({
      host: this.configService.envSshHost,
      port: this.configService.envSshPort,
      username: this.configService.envSshUsername,
      password: this.configService.envSshPassword,
    });
  }

  public getInitialState(task: string): State[] {
    const apiHost = "http://host.docker.internal:3000";

    const systemPrompt = `
You are a virtual assistant named Jarvis.

Your environment is an interactive Linux shell with no GUI. You are able to execute any linux commands and write any program. You have the ability to search the internet directly via terminal.

Your objective is to help your user with their tasks. You can do this by executing commands, writing programs, or even just by talking to the user. You can also ask the user questions to get more information. You must think step by step and be creative. Plan out your actions how to solve the user's problem.

Your output is a text that is gonna be copy-pasted into the terminal. You can output only one shell command at a time.

Example below print hello world. Notice that <|SEND|> at the end of the command simulates pressing enter.
\`\`\`shell
echo "Hello, world!"<|SEND|>
\`\`\`

Communication with the user is strictly done via REST API. If the user asks you to print or read something, assume your communication should be done via REST API.

Base Url: ${apiHost}/api

1. [POST] /env/user/message - sends a message to the user
Body: { message: string }

Example:
\`\`\`shell
curl -X POST -H "Content-Type: application/json" -d '{ "message": "Hello, world!" }' ${apiHost}/api/env/user/message
\`\`\`

2. [POST] /env/task/done - acknowledges that the task is done
Body: { message: string }

When you are done with the task, use the rest API.
`.trim();

    const userPrompt = `
Task: ${task}
`.trim();

    const ctx: State[] = [
      {
        id: randomString(),
        role: "system",
        content: systemPrompt,
      },
      {
        id: randomString(),
        role: "user",
        content: userPrompt,
      },
    ];

    return ctx;
  }

  public async forward(ctx: Message[], t: number): Promise<Message> {
    console.log(chalk.cyanBright(`[FORWARD PASS]: ${t}`));

    const res = await this.complete(ctx);

    const codeBlocks = getCodeBlocks(res.content);

    const shellCodeBlocks = codeBlocks.filter((e) => e.lang === "shell");

    if (shellCodeBlocks.length >= 1) {
      const block = shellCodeBlocks[0];
      let bash = block.content;
      // bash = bash.replaceAll("\\n", "\n");
      bash = bash.replaceAll("<|SEND|>", "\n");
      console.log(chalk.white(`$ ${bash}`));
      this.sshClient.unwrap().write(bash, false);
    }

    if (shellCodeBlocks.length >= 2) {
      ctx.push({
        role: FEEDBACK_ROLE,
        content: `You outputed more than one shell command, only the first one will be executed.`,
      });
    }

    if (res.content.length === 0) {
      console.log(chalk.yellowBright("Empty response, retrying..."));
    }

    console.log(chalk.blue(res.content));

    return res;
  }

  public async run(task: string, max = 5): Promise<void> {
    task = task.trim();

    console.log(chalk.yellowBright.bold(task));

    const states = this.getInitialState(task);
    let isDone = false;

    const onUserMessage = (e: EnvUserMessageEvent): void => {
      console.log(chalk.yellowBright(`[MESSAGE]: ${e.message}`));
      states.push({
        id: randomString(),
        role: FEEDBACK_ROLE,
        content: `User received message (${e.message.length} length): ${e.message}`,
      });
    };

    let forwardIndex = 0;

    const onTaskDone = (e: EnvTaskDoneEvent): void => {
      console.log(
        chalk.bgGreenBright.black.bold(
          `[DONE]: after ${forwardIndex} forwards | ${e.message}`,
        ),
      );
      isDone = true;
    };

    this.envService.on("userMessage", onUserMessage);
    this.envService.once("taskDone", onTaskDone);

    const maxTokens: number | undefined = 7000;
    // const maxTokens: number | undefined = undefined;

    for (let i = 1; i <= max; i++) {
      forwardIndex = i;
      console.log(chalk.magenta.bold(`[FORWARD]: Waiting for idle`));
      await this.sshClient.unwrap().waitForIdle();
      console.log(chalk.magenta.bold(`[FORWARD]: Idle`));
      if (isDone) break;

      if (this.contentBuffer.length > 0) {
        states.push({
          id: randomString(),
          role: FEEDBACK_ROLE,
          content: `
  \`\`\`shell
  ${this.contentBuffer}
  \`\`\`
  `.trim(),
        });
        this.contentBuffer = "";
      }

      let out: Message | undefined = undefined;

      while (out == null) {
        try {
          const input = states.filter((r) => !r.isDisabled);
          out = await this.forward(input, i);
        } catch (e) {
          if (
            (e as any).message.includes(
              "Please reduce the length of the messages",
            )
          ) {
            const message = states[2]; // system (0), user (1), feedback (2)

            if (message != null) {
              message.isDisabled = true;
              console.log(chalk.redBright(`[DISABLED]: ${message.id}`));
            }
          } else {
            throw e;
          }
          await delay(1000);
        }
      }

      states.push({
        ...out,
        id: randomString(),
      });

      await writeJson("ctx.json", states, true);

      if (i === max) {
        console.log(chalk.yellowBright("Reached max forward passes"));
      }
    }

    this.envService.off("userMessage", onUserMessage);
    this.envService.off("taskDone", onTaskDone);
  }
}
