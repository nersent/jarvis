import { OpenAI } from "openai";

import { ConfigService } from "./config_service";

export const OPEN_AI_CLIENT_TOKEN = "OPENAI_CLIENT_PROVIDER";

export interface Message {
  role: string;
  content: string;
}

export const openAIClientProvider = {
  provide: OPEN_AI_CLIENT_TOKEN,
  inject: [ConfigService],
  useFactory: async (configService: ConfigService): Promise<OpenAI> => {
    const client = new OpenAI({
      apiKey: configService.openAIAccessKey,
    });
    return client;
  },
};
