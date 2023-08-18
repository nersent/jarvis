import { Injectable } from "@nestjs/common";
import { ConfigService as NestConfigService } from "@nestjs/config";
import { config } from "dotenv";
import { address } from "ip";

@Injectable()
export class ConfigService {
  constructor(private readonly env: NestConfigService) {
    config();
  }

  public get port(): number {
    return this.env.get("PORT", { infer: true }) as number;
  }

  public get openAIAccessKey(): string {
    return this.env.get("OPENAI_ACCESS_KEY") as string;
  }

  public get envSshHost(): string {
    return this.env.get("ENV_SSH_HOST") as string;
  }

  public get envSshPort(): number {
    return this.env.get("ENV_SSH_PORT", { infer: true }) as number;
  }

  public get envSshUsername(): string {
    return this.env.get("ENV_SSH_USERNAME") as string;
  }

  public get envSshPassword(): string {
    return this.env.get("ENV_SSH_PASSWORD") as string;
  }

  public get dockerJarvisApiEndpoint(): string {
    return "http://host.docker.internal:3000";
  }
}
