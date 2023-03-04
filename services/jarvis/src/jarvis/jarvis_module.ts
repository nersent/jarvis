import { Module } from "@nestjs/common";

import { ConfigModule } from "../config/config_module";
import { OpenAIModule } from "../openai/openai_module";

import { JarvisService } from "./jarvis_service";

@Module({
  imports: [ConfigModule, OpenAIModule],
  providers: [JarvisService],
  exports: [JarvisService],
})
export class JarvisModule {}
