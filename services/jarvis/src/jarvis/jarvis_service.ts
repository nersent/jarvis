import assert from "assert";

import { makeId } from "@common/node";
import { Inject, Injectable } from "@nestjs/common";
import chalk from "chalk";
import { OpenAIApi } from "openai";

import { ConfigService } from "../config/config_service";
import { DockerClient, DockerContainer } from "../docker/docker_client";
import { ChatGPTClient } from "../openai/chatgpt_client";
import { TOKEN_CHATGPT_CLIENT } from "../openai/chatgpt_client_provider";
import { TOKEN_OPENAI_CLIENT } from "../openai/openai_client_provider";

import { ChatGPTJarvisContext } from "./models/chatgpt/chatgpt_jarvis_context";
import { ChatGPTJarvisLogger } from "./models/chatgpt/chatgpt_jarvis_logger";
import { JarvisContext, JarvisForwardState } from "./models/jarvis_context";
import { JarvisLogger } from "./models/jarvis_logger";

@Injectable()
export class JarvisService {
  private readonly dockerClient: DockerClient;

  private readonly ctxMap = new Map<string, JarvisContext>();

  private readonly finishedCtx = new Set<string>();

  constructor(
    private readonly configService: ConfigService,
    @Inject(TOKEN_CHATGPT_CLIENT)
    private readonly chatGPTClient: ChatGPTClient,
    @Inject(TOKEN_OPENAI_CLIENT)
    private readonly openAIClient: OpenAIApi,
  ) {
    this.dockerClient = new DockerClient();
  }

  private async getDockerContainer(): Promise<DockerContainer> {
    const dockerContainer = await this.dockerClient.getContainerByName(
      this.configService.jarvisContainerName,
    );
    assert(dockerContainer, "Docker container not found");
    return dockerContainer;
  }

  public async createContext(): Promise<JarvisContext> {
    const dockerContainer = await this.getDockerContainer();
    const ctxId = makeId(8);

    const ctx = new ChatGPTJarvisContext(ctxId, {
      chatGPTClient: this.chatGPTClient,
      openAIClient: this.openAIClient,
      dockerContainer,
      configService: this.configService,
    });

    this.ctxMap.set(ctxId, ctx);

    return ctx;
  }

  public async markContextAsDone(
    ctxId: string,
    message?: string,
  ): Promise<void> {
    const ctx = this.ctxMap.get(ctxId);
    if (!ctx) throw new Error(`Context not found for id ${ctxId}`);
    if (this.finishedCtx.has(ctxId))
      throw new Error("Context already finished");
    this.finishedCtx.add(ctxId);
    console.log(chalk.bgGreenBright.black.bold(`Context ${ctxId} finished`));
    if (message != null) {
      console.log(chalk.greenBright(message));
    }
  }

  public async onContextMessage(ctxId: string, text: string): Promise<void> {
    const ctx = this.ctxMap.get(ctxId);
    if (!ctx) throw new Error(`Context not found for id ${ctxId}`);
    console.log(chalk.bgYellowBright.black.bold(`Got message:`));
    console.log(chalk.greenBright(text));
  }

  public async run(task: string): Promise<void> {
    const logger: JarvisLogger = new ChatGPTJarvisLogger();

    const ctx = await this.createContext();

    let forwardState: JarvisForwardState = await ctx.stateFromTask(task);

    // eslint-disable-next-line no-constant-condition
    while (true) {
      const hasFinished = this.finishedCtx.has(ctx.getId());
      if (hasFinished) {
        console.log(chalk.yellowBright(`[FORWARD] break for ${ctx.getId()}`));
        break;
      }
      await logger.log({ type: "forward-start", state: forwardState });
      forwardState = await ctx.forward(forwardState);
      if (!this.finishedCtx.has(ctx.getId())) {
        await logger.log({ type: "forward-end", state: forwardState });
      }
    }
  }
}
