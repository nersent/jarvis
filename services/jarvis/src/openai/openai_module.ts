import { Module } from "@nestjs/common";

import { ConfigModule } from "../config/config_module";

import { chatGPTClientProvider } from "./chatgpt_client_provider";
import { openAIClientProvider } from "./openai_client_provider";

@Module({
  imports: [ConfigModule],
  providers: [openAIClientProvider, chatGPTClientProvider],
  exports: [openAIClientProvider, chatGPTClientProvider],
})
export class OpenAIModule {}
