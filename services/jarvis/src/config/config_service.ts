import { Injectable } from "@nestjs/common";
import { ConfigService as NestConfigService } from "@nestjs/config";
import { config } from "dotenv";

@Injectable()
export class ConfigService {
  constructor(private readonly env: NestConfigService) {
    config();
  }

  public get appPort(): number {
    return this.env.get("APP_PORT", { infer: true }) as number;
  }

  public get jarvisCtxAccessToken(): string {
    return this.env.get("JARVIS_CTX_ACCESS_TOKEN") as string;
  }

  public get jarvisContainerName(): string {
    return this.env.get("JARVIS_CONTAINER_NAME") as string;
  }

  public get openAIAccessKey(): string {
    return this.env.get("OPENAI_ACCESS_KEY") as string;
  }
}
