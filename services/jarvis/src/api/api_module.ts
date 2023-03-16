import { Module } from "@nestjs/common";

import { JarvisApiModule } from "./jarvis/jarvis_api_module";

@Module({
  imports: [JarvisApiModule],
})
export class ApiModule {}
