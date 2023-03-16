import { OpenAIApi } from "openai";

import {
  JarvisBaseForwardState,
  JarvisBaseForwardStateOptions,
  JarvisContext,
  JarvisForwardState,
  JarvisTaskForwardState,
} from "../jarvis_context";

import {
  buildInitialMessage,
  buildLogsMessage,
  buildSystemPrompt,
  buildTaskStepsPrompt,
} from "./chatgpt_jarvis_prompts";

import { ConfigService } from "services/jarvis/src/config/config_service";
import {
  DockerContainer,
  DockerContainerRunBashResponse,
} from "services/jarvis/src/docker/docker_client";
import {
  ChatGPTClient,
  ChatGPTMessage,
} from "services/jarvis/src/openai/chatgpt_client";
import { CodeBlock, extractCodeBlocks } from "services/jarvis/src/utils/code";

export interface ChatGPTJarvisDeps {
  chatGPTClient: ChatGPTClient;
  dockerContainer: DockerContainer;
  openAIClient: OpenAIApi;
  configService: ConfigService;
}

export type ChatGPTJarvisFowardState =
  | JarvisTaskForwardState
  | ChatGPTJarvisMessageForwardState
  | ChatGPTJarvisCodeForExecutionForwardState
  | ChatGPTJarvisExecutedCodeForwardState;

export class ChatGPTJarvisMessageForwardState
  extends JarvisBaseForwardState<
    JarvisTaskForwardState | ChatGPTJarvisExecutedCodeForwardState
  >
  implements JarvisForwardState
{
  constructor(
    public readonly messages: ChatGPTMessage[],
    options: JarvisBaseForwardStateOptions<
      JarvisTaskForwardState | ChatGPTJarvisExecutedCodeForwardState
    >,
  ) {
    super(options);
  }
}

export class ChatGPTJarvisCodeForExecutionForwardState
  extends JarvisBaseForwardState<ChatGPTJarvisMessageForwardState>
  implements JarvisForwardState
{
  constructor(
    public readonly code: CodeBlock[],
    public readonly env: Record<string, string>,
    options: JarvisBaseForwardStateOptions<ChatGPTJarvisMessageForwardState>,
  ) {
    super(options);
  }
}

export class ChatGPTJarvisExecutedCodeForwardState
  extends JarvisBaseForwardState<ChatGPTJarvisCodeForExecutionForwardState>
  implements JarvisForwardState
{
  constructor(
    public readonly logs: string | undefined,
    public readonly env: Record<string, string>,
    options: JarvisBaseForwardStateOptions<ChatGPTJarvisCodeForExecutionForwardState>,
  ) {
    super(options);
  }
}

/**
 * State chain
 * TaskForwardState -> MessageForwardState -> CodeForExecutionForwardState -> ExecutedCodeForwardState -> MessageForwardState -> ...
 */

export class ChatGPTJarvisContext implements JarvisContext {
  constructor(
    private readonly id: string,
    private readonly deps: ChatGPTJarvisDeps,
  ) {}

  public getId(): string {
    return this.id;
  }

  public async stateFromTask(task: string): Promise<JarvisTaskForwardState> {
    return new JarvisTaskForwardState(task, {
      ctx: this,
      depth: 0,
      parent: undefined,
    });
  }

  public async forward(
    state: ChatGPTJarvisFowardState,
  ): Promise<ChatGPTJarvisFowardState> {
    if (state instanceof JarvisTaskForwardState) {
      const apiEmbeddings = await this.generateApiEmbeddings(state.task);
      const taskSteps = await this.generateTaskSteps(state.task, apiEmbeddings);
      const messages: ChatGPTMessage[] = [
        {
          role: "system",
          content: buildSystemPrompt(apiEmbeddings),
        },
        {
          role: "user",
          content: buildInitialMessage(state.task, taskSteps),
        },
      ];

      const nextState = new ChatGPTJarvisMessageForwardState(messages, {
        ctx: this,
        depth: state.depth + 1,
        parent: state,
      });

      return nextState;
    }

    if (state instanceof ChatGPTJarvisMessageForwardState) {
      const res = await this.deps.chatGPTClient.complete(state.messages, {
        temperature: 0,
      });
      const choice = res.choices[0];
      const message = choice.message;

      const codeBlocks = extractCodeBlocks(message.content).map((r) => ({
        ...r,
        lang: r.lang.trim().length === 0 ? "bash" : r.lang,
      }));

      const newState = new ChatGPTJarvisCodeForExecutionForwardState(
        codeBlocks,
        {},
        { depth: state.depth + 1, ctx: this, parent: state },
      );

      return newState;
    }

    if (state instanceof ChatGPTJarvisCodeForExecutionForwardState) {
      const nextState = await this.run(state);
      return nextState;
    }

    if (state instanceof ChatGPTJarvisExecutedCodeForwardState) {
      const prevMessages = state.parent?.parent?.messages ?? [];

      const nextState = new ChatGPTJarvisMessageForwardState(
        [
          ...prevMessages,
          {
            role: "user",
            content: buildLogsMessage(state.logs ?? ""),
          },
        ],
        {
          depth: state.depth + 1,
          ctx: this,
          parent: state,
        },
      );
      return nextState;
    }

    throw new Error("Invalid forward state");
  }

  private async generateApiEmbeddings(task: string): Promise<string> {
    return `
Method: network.fetch(url: string): Promise<string>
Description: Fetches an URL
Returns: Returns contents of the URL

Method: wikipedia.search(query: string): Promise<string | undefined>
Description: Searches wikipedia for a given query. The query must be in English language. 
Returns: If the query is found, it returns an URL to the wikipedia page. If the query is not found, it returns undefined. If query is not found, you can try using different query.

Method: text.summary(text: string, max: number): Promise<string>
Description: Returns a summarized text.

Method: text.translate(text: string, originLanguage: string, targetLanguage: string): Promise<string>
Description: Translates a text from origin language to target language.

Method: pdf.fromText(text: string): Promise<Buffer>
Description: Creates a PDF file out of the text.

Method: ctx.message(message: string): Promise<void>
Description: Sends a message to the user. You must use it for direct communication.

Method: ctx.done(message: string): Promise<void>
Description: Acknowledges that you successfully finished your task. 

Example usage:
\`\`\`js
const { ctx } = require("@nersent/jarvis");
await ctx.done("I am done");
\`\`\`
  `;
  }

  private async generateTaskSteps(
    task: string,
    apiEmbeddings: string,
  ): Promise<string> {
    const prompt = buildTaskStepsPrompt(task, apiEmbeddings);
    const promptCompletion = await this.deps.openAIClient.createCompletion({
      model: "text-davinci-003",
      prompt: prompt,
      temperature: 0.25,
      // eslint-disable-next-line @typescript-eslint/naming-convention
      max_tokens: 500,
    });
    const res = promptCompletion.data.choices[0].text ?? "";
    return res?.trim();
  }

  public async runBash(
    code: string,
    env: Record<string, any> = {},
  ): Promise<DockerContainerRunBashResponse> {
    return await this.deps.dockerContainer.runBash(code, {
      env: {
        ...env,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        JARVIS_API_ENDPOINT: this.deps.configService.jarvisApiEndpoint,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        JARVIS_CONTEXT_ID: this.getId(),
      },
    });
  }

  private async run(
    ctx: ChatGPTJarvisCodeForExecutionForwardState,
  ): Promise<ChatGPTJarvisExecutedCodeForwardState> {
    let ctxLogs: string | undefined = undefined;
    let ctxEnv: Record<string, any> = {};

    for (const block of ctx.code) {
      if (block.lang === "bash" || block.lang === "") {
        let bashScript = block.content;
        let additionalLogs = "";

        if (bashScript.includes(`npm install @nersent/jarvis`)) {
          bashScript = bashScript.replaceAll(`npm install @nersent/jarvis`, "");
          additionalLogs +=
            "Node.js package @nersent/jarvis is already installed";
        }

        const { stdout, env, stderr } = await this.runBash(bashScript, ctxEnv);

        const logs = `${stdout}${additionalLogs}\n${stderr}`;

        ctxLogs = ctxLogs == null ? `${logs}` : `${ctxLogs}\n${logs}`;
        ctxEnv = { ...ctxEnv, ...env };
      }
    }

    const nextState = new ChatGPTJarvisExecutedCodeForwardState(
      ctxLogs,
      ctxEnv,
      { depth: ctx.depth + 1, ctx: this, parent: ctx },
    );

    return nextState;
  }
}
