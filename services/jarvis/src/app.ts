import "reflect-metadata";
import assert from "assert";

import { ValidationPipe } from "@nestjs/common";
import { HttpAdapterHost, NestFactory } from "@nestjs/core";
import {
  FastifyAdapter,
  NestFastifyApplication,
} from "@nestjs/platform-fastify";
import { FastifyInstance } from "fastify";
import {
  utilities as nestWinstonModuleUtilities,
  WinstonModule,
} from "nest-winston";
import winston from "winston";

import { AppModule } from "./app_module";
import { ConfigService } from "./config/config_service";
import { DockerClient } from "./docker/docker_client";
import { HttpExceptionHandler } from "./errors/http_handler";
import { ChatGPTJarvisContext } from "./jarvis/chatgpt_jarvis_context";
import { buildInitialMessage } from "./jarvis/chatgpt_jarvis_prompts";
import { JarvisContext } from "./jarvis/jarvis_context";
import { ChatGPTClient } from "./openai/chatgpt_client";

export const runApp = async (): Promise<void> => {
  // const app = await NestFactory.createApplicationContext(AppModule, {
  const adapter = new FastifyAdapter();

  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    adapter,
    {
      logger: WinstonModule.createLogger({
        transports: [
          new winston.transports.Console({
            format: winston.format.combine(
              winston.format.timestamp(),
              winston.format.ms(),
              nestWinstonModuleUtilities.format.nestLike("Main", {
                colors: true,
                prettyPrint: true,
              }),
            ),
          }),
        ],
      }),
    },
  );

  const { httpAdapter } = app.get(HttpAdapterHost);
  const fastifyInstance = app.getHttpAdapter().getInstance() as FastifyInstance;

  app.useGlobalFilters(new HttpExceptionHandler(httpAdapter));
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));

  app.enableCors();
  app.setGlobalPrefix("api");

  const config = app.get(ConfigService);
  const chatGPTClient = new ChatGPTClient({ apiKey: config.openAIAccessKey });

  const listenPort = config.appPort;
  const listenHost = "0.0.0.0";

  return app.listen(listenPort, listenHost, (err, address) => {
    if (err) throw err;
    console.log(`Listening on ${address}`);
  });
};
