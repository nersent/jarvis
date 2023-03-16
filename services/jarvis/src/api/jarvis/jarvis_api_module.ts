import { Module } from "@nestjs/common";

import { JarvisModule } from "../../jarvis/jarvis_module";

import { JarvisApiController } from "./jarvis_api_controller";
import { JarvisApiService } from "./jarvis_api_service";

@Module({
  imports: [JarvisModule],
  providers: [JarvisApiService],
  controllers: [JarvisApiController],
})
export class JarvisApiModule {}
