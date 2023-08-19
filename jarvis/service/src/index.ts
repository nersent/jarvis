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
import {
  TOKEN_BACKSPACE,
  TOKEN_CTRL,
  TOKEN_DELETE,
  TOKEN_SHIFT,
  TerminalClient,
} from "./terminal_client";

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

  const terminal = new TerminalClient(sshClient);

  // terminal.type("ls");

  // await delay(500);

  // terminal.type(" -l");

  // await delay(500);

  // terminal.type(TOKEN_HOME);
  // await delay(500);
  // terminal.type(`xd`);
  // terminal.type(TOKEN_END);
  // terminal.type(`wrar`);
  // terminal.type(`${TOKEN_DELETE}`);

  // sshClient.on("data", (e) => process.stdout.write(e.message));

  // sshClient.write("12\b", false);

  // sshClient.type("ls -l");
  // sshClient.send();

  // await sshClient.exec("ls -l");

  const jarvis = new Jarvis(
    { shellThroughTime: false },
    {
      configService,
      envService: app.get(EnvService),
      openAIClient: app.get(OPEN_AI_CLIENT_TOKEN),
      terminal,
    },
  );

  // await jarvis.completeTask(
  //   `sing in to ssh nersent@nersent.com -p 1811 with password !#@Twojstary123 and list all files`,
  // );

  // await jarvis.completeTask(
  //   `create a new folder at path /root/messenger and create a new nodejs (typescript) library that opens facebook messenger in browser and allows sending messages and receiving messages. make sure the api supports promises and is easy to use. also, it must allow to sign in via email and password`,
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
