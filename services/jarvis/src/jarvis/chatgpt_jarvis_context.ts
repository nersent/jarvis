import assert from "assert";

import { makeId } from "@common/node";
import { OpenAIApi } from "openai";

import { DockerContainer } from "../docker/docker_client";
import { ChatGPTClient, ChatGPTMessage } from "../openai/chatgpt_client";
import { CodeBlock, extractCodeBlocks } from "../utils/code";

import {
  buildInitialMessage,
  buildLogsMessage,
  buildSystemPrompt,
  buildTaskStepsPrompt,
} from "./chatgpt_jarvis_prompts";
import {
  JarvisContext,
  JarvisForwardContext,
  JarvisTask,
} from "./jarvis_context";
export interface ChatGPTJarvisContextDeps {
  chatGPTClient: ChatGPTClient;
  dockerContainer: DockerContainer;
  openAIClient: OpenAIApi;
}

export class ChatGPTJarvisContext {
  public readonly id: string;

  public currentForwardDepth: number;

  public env: Record<string, any>;

  public messages: ChatGPTMessage[] = [];

  constructor(
    public readonly task: string,
    private readonly deps: ChatGPTJarvisContextDeps,
  ) {
    this.id = makeId();
    this.env = {};
    this.currentForwardDepth = 0;
  }

  public async forward(): Promise<boolean> {
    if (this.messages.length === 0) {
      const apiEmbeddings = await this.generateApiEmbeddings(this.task);
      const taskSteps = await this.generateTaskSteps(this.task, apiEmbeddings);
      this.messages = [
        {
          role: "system",
          content: buildSystemPrompt(apiEmbeddings),
        },
        {
          role: "user",
          content: buildInitialMessage(this.task, taskSteps),
        },
      ];
    }

    const res = await this.deps.chatGPTClient.complete(this.messages, {
      temperature: 0,
    });
    const choice = res.choices[0];
    const message = choice.message;

    this.messages.push(message);

    const logs = await this.run(message.content);

    this.messages.push({
      role: "user",
      content: buildLogsMessage(logs ?? ""),
    });

    this.currentForwardDepth += 1;

    return false;
  }

  private async run(text: string): Promise<string | undefined> {
    const codeBlocks = extractCodeBlocks(text);

    let ctxLogs: string | undefined = undefined;
    let ctxEnv: Record<string, any> = {};

    for (const block of codeBlocks) {
      if (block.lang === "bash" || block.lang === "") {
        let bashScript = block.content;
        let additionalLogs = "";

        if (bashScript.includes(`npm install @nersent/jarvis`)) {
          bashScript = bashScript.replaceAll(`npm install @nersent/jarvis`, "");
          additionalLogs +=
            "Node.js package @nersent/jarvis is already installed";
        }

        const { stdout, env, stderr } = await this.deps.dockerContainer.runBash(
          bashScript,
          ctxEnv,
        );

        const logs = `${stdout}${additionalLogs}\n${stderr}`;

        if (stderr?.trim().length > 0) {
          console.log(`StdErr: ${stderr}`);
        }

        ctxLogs = ctxLogs == null ? `${logs}` : `${ctxLogs}\n${logs}`;
        ctxEnv = { ...ctxEnv, ...env };
      }
    }

    this.env = { ...this.env, ...ctxEnv };

    return ctxLogs;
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
      temperature: 0,
      // eslint-disable-next-line @typescript-eslint/naming-convention
      max_tokens: 500,
    });
    const res = promptCompletion.data.choices[0].text ?? "";
    return res?.trim();
  }
}
