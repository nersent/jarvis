import { resolve } from "path";

import { Module } from "@nestjs/common";
import { ConfigModule as NestConfigModule } from "@nestjs/config";
import Joi from "joi";

import { ApiModule } from "./api/api_module";
import { ConfigModule } from "./config/config_module";
import { JarvisModule } from "./jarvis/jarvis_module";
import { OpenAIModule } from "./openai/openai_module";

@Module({
  imports: [
    NestConfigModule.forRoot({
      envFilePath: [resolve(".env.test"), resolve(".env")],
      cache: true,
      validationSchema: Joi.object({
        // eslint-disable-next-line @typescript-eslint/naming-convention
        APP_PORT: Joi.number().default(3000),
        // eslint-disable-next-line @typescript-eslint/naming-convention
        JARVIS_CTX_ACCESS_TOKEN: Joi.string().required(),
        // eslint-disable-next-line @typescript-eslint/naming-convention
        JARVIS_CONTAINER_NAME: Joi.string().required(),
        // eslint-disable-next-line @typescript-eslint/naming-convention
        OPENAI_ACCESS_KEY: Joi.string().required(),
      }),
    }),
    ConfigModule,
    ApiModule,
    OpenAIModule,
    JarvisModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
