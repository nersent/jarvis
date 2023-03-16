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
import { DockerClient, DockerContainer } from "./docker/docker_client";
import { HttpExceptionHandler } from "./errors/http_handler";
import { JarvisService } from "./jarvis/jarvis_service";
import { ChatGPTJarvisContext } from "./jarvis/models/chatgpt/chatgpt_jarvis_context";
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
  const jarvisService = app.get(JarvisService);
  const dockerClient = new DockerClient();
  const dockerContainer = await dockerClient.getContainerByName(
    config.jarvisContainerName,
  );

  //   const xd = await dockerContainer?.runBash(`
  // #!/bin/bash
  // # Fetch the contents of the URL google.com
  // contents=$(node -e "const { network } = require('@nersent/jarvis'); network.fetch('https://www.google.com');")

  // # Check if contents are fetched successfully
  // if [ -z "$contents" ]
  // then
  //   echo "Error: Failed to fetch contents of the URL"
  //   exit 1
  // fi

  // echo "Contents of the URL fetched successfully"`);
  //   console.log(xd);

  // await jarvisService.run(
  //   `Jarvis, download url "https://stackoverflow.com/questions/57534295/npm-err-tracker-idealtree-already-exists-while-creating-the-docker-image-for" to file xd.html`,
  // );

  //   const res = await dockerContainer?.runBash(`
  // #!/bin/bash

  // # create method _on_bash_exit
  // function _on_bash_exit {
  //   echo  "Exiting bash script"

  // }
  // trap _on_bash_exit EXIT

  // # Fetch the contents of the URL google.com
  // contents=$(node -e "const { network } = require('@nersent/jarvis'); network.fetch('https://www.google.com');")

  // # Check if contents are fetched successfully
  // if [ -z "$contents" ]
  // then
  //   echo "Error: Failed to fetch contents of the URL"
  //   exit 1
  // fi

  // echo "Contents of the URL fetched successfully"
  // `);

  //   console.log(res);

  const listenPort = config.appPort;
  const listenHost = "0.0.0.0";

  return app.listen(listenPort, listenHost, async (err, address) => {
    if (err) throw err;
    console.log(`Listening on ${address}`);

    // await jarvisService.run(
    //   `view the contents of the url "https://www.google.com"`,
    // );
  });
};
