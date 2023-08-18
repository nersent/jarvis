import "reflect-metadata";

import { resolve } from "path";

import { runApp, delay, writeJson, getCodeBlocks } from "@nersent/js";
import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import {
  FastifyAdapter,
  NestFastifyApplication,
} from "@nestjs/platform-fastify";
import chalk from "chalk";
import Joi from "joi";
import OpenAI from "openai";

import { ConfigService } from "./config_service";
import { EnvApiController } from "./env_api_controller";
import { EnvService } from "./env_service";
import { Jarvis } from "./jarvis";
import {
  OPEN_AI_CLIENT_TOKEN,
  openAIClientProvider,
} from "./openai_client_provider";
import { SshClient } from "./ssh_client";

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: [resolve(".env.test"), resolve(".env")],
      cache: true,
      validationSchema: Joi.object({
        PORT: Joi.number().required(),
        OPENAI_ACCESS_KEY: Joi.string().required(),
      }),
    }),
  ],
  controllers: [EnvApiController],
  providers: [ConfigService, openAIClientProvider, EnvService],
})
class AppModule {}

runApp(async (): Promise<void> => {
  const adapter = new FastifyAdapter();

  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    adapter,
    {},
  );

  app.enableCors();
  app.setGlobalPrefix("api");

  const configService = app.get(ConfigService);

  const listenPort = configService.port;
  const listenHost = "0.0.0.0";

  await app.listen(listenPort, listenHost, async (err, address) => {
    if (err) throw err;
    console.log(`Listening on ${address}`);
  });

  const sshClient = new SshClient({
    useDataBuffer: true,
    dataBufferSize: 4096,
  });

  await sshClient.connect({
    host: configService.envSshHost,
    port: configService.envSshPort,
    username: configService.envSshUsername,
    password: configService.envSshPassword,
  });

  // sshClient.type("ls -l");
  // sshClient.send();

  // await sshClient.exec("ls -l");

  const jarvis = new Jarvis(
    { shellThroughTime: false },
    {
      configService,
      envService: app.get(EnvService),
      openAIClient: app.get(OPEN_AI_CLIENT_TOKEN),
      sshClient,
    },
  );

  // await jarvis.completeTask(
  //   `find who is sentialx and xnerhu on github, save the information in a table format in pdf`,
  // );

  // await jarvisService.init();

  // jarvisService.sshClient
  //   .unwrap()
  //   .write(
  //     `curl "https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=Jacek_Palkiewicz&utf8=&format=json"`,
  //   );
  // const ssh = jarvisService.sshClient.unwrap();

  // console.log("xd");

  // await ssh.waitForIdle();

  //   await jarvisService.run(
  //     `
  // list all files in github repo fingerprintjs/botd and save them at path /root/botd_files.pdf in a indented beatiful format
  //       `,
  //     30,
  //   );

  // await jarvisService.run(
  //   `
  // summarize key points from readme in numbered list from github repo fingerprintjs/botd and save it to pdf at path /root/botd.pdf
  //     `,
  //   30,
  // );

  // await jarvisService.run(
  //   `search wikipedia for "Chrome". summarize the contents into two sentences and create a bullet list. then create pdf from the bullet list and save that pdf at path /home/jarvis/siur.pdf`,
  //   20,
  // );
});
