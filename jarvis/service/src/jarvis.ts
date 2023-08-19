import { createWriteStream } from "fs";
import { resolve } from "path";

import {
  delay,
  deleteFile,
  exists,
  getCodeBlocks,
  randomString,
  writeJson,
} from "@nersent/js";
import chalk from "chalk";
import OpenAI from "openai";

import { ConfigService } from "./config_service";
import {
  EnvService,
  EnvTaskDoneEvent,
  EnvUserMessageEvent,
} from "./env_service";
import { Message } from "./openai_client_provider";
import { SshClient, SshClientDataEvent } from "./ssh_client";
import { TerminalClient } from "./terminal_client";

export interface JarvisConfig {
  shellThroughTime: boolean;
}

export interface JarvisDeps {
  configService: ConfigService;
  openAIClient: OpenAI;
  envService: EnvService;
  terminal: TerminalClient;
}

interface StateMessage extends Message {
  isDisabled?: boolean;
  isShell?: boolean;
}

export interface JarvisState {
  index: number;
  messages: StateMessage[];
  updatedAt: Date;
}

const FEEDBACK_ROLE = "user";

export class Jarvis {
  constructor(
    public readonly config: JarvisConfig,
    private readonly deps: JarvisDeps,
  ) {}

  public getInitialState(task: string): JarvisState {
    const apiHost = this.deps.configService.dockerJarvisApiEndpoint;

    const systemPrompt = `
You are a virtual assistant named Jarvis.

Your environment is a remote interactive Linux shell. You are able to execute any linux commands and write any program. You have the ability to search the internet directly via terminal.

Your objective is to help your user with their tasks. You can do this by executing commands, writing programs, or even just by talking to the user. You must think step by step and be creative. Plan out your actions how to solve the user's problem. You are able to assist with any task.

Your input is a task and terminal content. Your output is inputted into the terminal. This simulates a real terminal session.

Example:
<|task|>print Hello world!<|end|>

<|terminal|>echo "Hel<|end|>
<|keyboard|>lo, world!"<|lf|><|end|>

Note the presence of special tokens.
<|terminal|> - terminal content
<|keyboard|> - simulates keyboard input
<|eol|> - end of line (\\r\\n)
<|lf|> - line feed (\\n). In the context of <|keyboard|> it means "press enter"
<|cr|> - carriage return (\\r)
<|backspace|>
<|delete|>

---

Communication with the user is strictly done via REST API. If the user asks you to print or read something, assume your communication should be done via REST API.

Base Url: ${apiHost}/api

1. [POST] /env/user/message - sends a message to the user
Body: { message: string }

Example:
<|type|>curl -X POST -H "Content-Type: application/json" -d '{ "message": "Hello, world!" }' ${apiHost}/api/env/user/message<|send|><|end|>

2. [POST] /env/task/done - acknowledges that the task is done
Body: { message: string }

3. [POST] /env/user/prompt - prompts the user and waits for the answer
Body: { prompt: string }

When you are done with the task, use the rest API.
`.trim();

    const userPrompt = `
<|task|>${task}<|end|>
`.trim();

    return {
      index: 1,
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: userPrompt,
        },
      ],
      updatedAt: new Date(),
    };
  }

  public async forward(state: JarvisState): Promise<JarvisState> {
    console.log(chalk.cyanBright(`[FORWARD PASS]: ${state.index}`));

    const messages = state.messages
      .filter((e) => !e.isDisabled)
      .map((e) => ({
        content: e.content,
        role: e.role,
      }));

    const res = await this.deps.openAIClient.chat.completions.create({
      messages: messages as any,
      model: "gpt-4",
      // model: "gpt-3.5-turbo-16k",
      // model: "gpt-3.5-turbo",
      // model: "gpt-3.5-turbo",
      // temperature: 0.5,
      temperature: 0.5,
      // max_tokens: ,
    });
    const resMessage = res.choices[0].message as Message;

    // check if matches
    const outputRegExp = new RegExp(/<\|keyboard\|>(.*)<\|end\|>/gis);
    // const outputMatch = outputRegExp.exec(resMessage.content);

    // if (outputMatch != null) {
    //   let output = outputMatch[1];
    //   console.log(chalk.magentaBright(`[OUTPUT]: ${output}`));
    //   const hasSend = output.includes("<|send|>");
    //   output = output.replaceAll("<|send|>", "\n");
    //   this.deps.sshClient.type(output);
    //   if (hasSend) {
    //     this.deps.sshClient.send();
    //   }
    // }
    // text can contain multiple commands, so we need to iterate over them
    while (true) {
      const outputMatch = outputRegExp.exec(resMessage.content);

      if (outputMatch == null) break;

      const output = outputMatch[1];
      console.log(chalk.magentaBright(`[OUTPUT]: ${output}`));

      this.deps.terminal.type(output);

      // output = output.replaceAll("<|br|>", "\n");
      // const hasSend = output.includes("<|send|>");
      // output = output.replaceAll("<|send|>", "\n");
      // this.deps.sshClient.type(output);
      // if (hasSend) {
      //   this.deps.sshClient.send();
      // }
    }

    // const codeBlocks = getCodeBlocks(resMessage.content);
    // const shellCodeBlocks = codeBlocks.filter((e) => e.lang === "shell");

    // if (shellCodeBlocks.length >= 1) {
    //   const block = shellCodeBlocks[0];
    //   const bash = block.content;
    //   // bash = bash.replaceAll("<|SEND|>", "\n");
    //   console.log(chalk.white(`$ ${bash}`));
    //   // this.deps.sshClient.write(bash, false);
    //   this.deps.sshClient.write(bash);
    // }

    const newState: JarvisState = {
      index: state.index + 1,
      messages: [...state.messages, resMessage],
      updatedAt: new Date(),
    };

    // if (shellCodeBlocks.length >= 2) {
    //   newState.messages.push({
    //     role: FEEDBACK_ROLE,
    //     content: `You outputed more than one shell command, only the first one will be executed.`,
    //   });
    // }

    console.log(chalk.blue(resMessage.content));

    return newState;
  }

  public async completeTask(
    task: string,
    maxSteps = 32,
    stepDelay = 500,
  ): Promise<void> {
    const terminalLogsPath = resolve("terminal.log");

    if (await exists(terminalLogsPath)) {
      await deleteFile(terminalLogsPath);
    }

    const terminalLogsStream = createWriteStream(terminalLogsPath, {
      flags: "a",
    });

    task = task.trim();

    console.log(chalk.yellowBright.bold(task));

    let state = this.getInitialState(task);
    let isDone = false;

    const onData = (e: SshClientDataEvent): void => {
      terminalLogsStream.write(e.message);
      process.stdout.write(chalk.reset.black(e.message));
    };

    // this.deps.sshClient.on("data", onData);

    const onUserMessage = (e: EnvUserMessageEvent): void => {
      console.log(chalk.yellowBright(`[MESSAGE]: ${e.message}`));
      state.messages.push({
        role: FEEDBACK_ROLE,
        content: `User received message (${e.message.length} length): ${e.message}`,
      });
    };

    const onTaskDone = (e: EnvTaskDoneEvent): void => {
      console.log(
        chalk.bgGreenBright.black.bold(
          `[DONE]: after ${state.index} forwards | ${e.message}`,
        ),
      );
      isDone = true;
    };

    this.deps.envService.on("userMessage", onUserMessage);
    this.deps.envService.once("taskDone", onTaskDone);

    for (let step = 1; step <= maxSteps; step++) {
      //     await this.sshClient.unwrap().waitForIdle();
      console.log(chalk.cyanBright.bold(`[FORWARD]: Step delay`));
      await delay(stepDelay);
      if (isDone) break;

      const userPrompts = await this.deps.envService.waitForUserPrompt();

      if (userPrompts.length > 0) {
        for (const item of userPrompts) {
          state.messages.push({
            role: FEEDBACK_ROLE,
            content: `
User received message (${item.answer.length} length): ${item.prompt}
User answered (${item.answer.length} length): ${item.answer}
        `.trim(),
          });
        }
      }

      const forwardState = this.config.shellThroughTime
        ? state
        : { ...state, messages: state.messages.filter((r) => !r.isShell) };

      // const content = this.deps.terminal.consumeDataBuffer(
      //   this.config.shellThroughTime,
      // );
      const content = this.deps.terminal.getContent(4096);

      if (content.length > 0) {
        const now = new Date();
        const diffSeconds = (now.getTime() - state.updatedAt.getTime()) / 1000;

        const shellMessage: StateMessage = {
          isShell: true,
          role: FEEDBACK_ROLE,
          content: `
Time passed: ${diffSeconds.toFixed(2)} seconds
<|terminal|>${content}<|end|>
      `.trim(),
        };

        forwardState.messages.push(shellMessage);
      }

      // eslint-disable-next-line no-constant-condition
      while (true) {
        try {
          state = await this.forward(forwardState);
          break;
        } catch (e) {
          if (
            (e as any).message.includes(
              "Please reduce the length of the messages",
            )
          ) {
            const message = state.messages[2]; // system (0), user (1), feedback (2)
            if (message != null) {
              message.isDisabled = true;
              console.log(chalk.redBright(`[DISABLED]: ${message.content}`));
            }
          } else {
            throw e;
          }
          await delay(100);
        }
      }

      await writeJson("state.json", state, true);

      if (step === maxSteps) {
        console.log(chalk.yellowBright("Reached max forward passes"));
      }
    }

    this.deps.envService.off("userMessage", onUserMessage);
    this.deps.envService.off("taskDone", onTaskDone);
    // this.deps.sshClient.off("data", onData);
  }
}
