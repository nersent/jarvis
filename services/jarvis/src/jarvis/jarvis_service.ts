import assert from "assert";

import { Inject, Injectable } from "@nestjs/common";
import { OpenAIApi } from "openai";

import { ConfigService } from "../config/config_service";
import { DockerClient, DockerContainer } from "../docker/docker_client";
import { ChatGPTClient } from "../openai/chatgpt_client";
import { TOKEN_CHATGPT_CLIENT } from "../openai/chatgpt_client_provider";
import { TOKEN_OPENAI_CLIENT } from "../openai/openai_client_provider";

import { ChatGPTJarvisContext } from "./chatgpt_jarvis_context";
import { JarvisContext, JarvisTask } from "./jarvis_context";

@Injectable()
export class JarvisService {
  private readonly dockerClient: DockerClient;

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

  private async createJarvisContext(
    task: string,
  ): Promise<ChatGPTJarvisContext> {
    const dockerContainer = await this.getDockerContainer();

    return new ChatGPTJarvisContext(task, {
      chatGPTClient: this.chatGPTClient,
      openAIClient: this.openAIClient,
      dockerContainer,
    });
  }

  public async run(task: string): Promise<void> {
    const ctx = await this.createJarvisContext(task);

    await ctx.forward();
    await ctx.forward();
    await ctx.forward();
    await ctx.forward();
    console.log(ctx.messages);
    // const run = await forward.run();

    // console.log(run.getOutput());

    // const ctx: JarvisContext = new ChatGPTJarvisContext(
    //   buildInitialMessage(
    //     "Jarvis, create a new file at path xd.js",
    //     `1. Create new file at path xd.js`,
    //   ),
    //   { chatGPTClient, dockerContainer },
    // );
    // const forward = await ctx.forward();
    // const res = await forward.run();
  }
}
