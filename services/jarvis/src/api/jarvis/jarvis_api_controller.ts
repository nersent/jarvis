import { Body, Controller, Post, Headers } from "@nestjs/common";
import {
  ContextMarkAsDoneDto,
  ContextMessageDto,
  JarvisRequestHeaders,
} from "@network/jarvis";

import { JarvisApiService } from "./jarvis_api_service";

@Controller("jarvis")
export class JarvisApiController {
  constructor(private readonly jarvisApiService: JarvisApiService) {}

  @Post("ctx/done")
  public markContextAsDone(
    @Headers() headers: JarvisRequestHeaders,
    @Body() data: ContextMarkAsDoneDto,
  ): Promise<void> {
    return this.jarvisApiService.markContextAsDone(
      headers["jarvis-context-id"],
      data.message,
    );
  }

  @Post("ctx/message")
  public contextMessage(
    @Headers() headers: JarvisRequestHeaders,
    @Body() data: ContextMessageDto,
  ): Promise<void> {
    return this.jarvisApiService.contextMessage(
      headers["jarvis-context-id"],
      data.text,
    );
  }
}
