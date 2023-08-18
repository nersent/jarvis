import { Body, Controller, Post, Headers } from "@nestjs/common";
import { IsString } from "class-validator";

import { EnvService } from "./env_service";

class UserMessageDto {
  @IsString()
  message: string;
}

class PromptUserDto {
  @IsString()
  prompt: string;
}

class TaskDoneDto {
  @IsString()
  message: string;
}

@Controller("env")
export class EnvApiController {
  constructor(private readonly envService: EnvService) {}

  @Post("user/message")
  public async onUserMessage(@Body() data: UserMessageDto): Promise<void> {
    this.envService.onUserMessage(data.message);
  }

  @Post("user/prompt")
  public async promptUser(@Body() data: PromptUserDto): Promise<void> {
    this.envService.promptUser(data.prompt);
  }

  @Post("task/done")
  public async onTaskDone(@Body() data: TaskDoneDto): Promise<void> {
    this.envService.onTaskDone(data.message);
  }
}
