import { Injectable } from "@nestjs/common";

import { JarvisService } from "../../jarvis/jarvis_service";

@Injectable()
export class JarvisApiService {
  constructor(private readonly jarvisService: JarvisService) {}

  public async markContextAsDone(
    ctxId: string,
    message?: string,
  ): Promise<void> {
    await this.jarvisService.markContextAsDone(ctxId, message);
  }

  public async contextMessage(ctxId: string, text: string): Promise<void> {
    await this.jarvisService.onContextMessage(ctxId, text);
  }
}
