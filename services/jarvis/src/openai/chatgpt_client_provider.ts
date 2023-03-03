import { ConfigService } from "../config/config_service";

import { ChatGPTClient } from "./chatgpt_client";

export const TOKEN_CHATGPT_CLIENT = "CHATGPT_CLIENT_PROVIDER";

export const chatGPTClientProvider = {
  provide: TOKEN_CHATGPT_CLIENT,
  inject: [ConfigService],
  useFactory: async (configService: ConfigService): Promise<ChatGPTClient> => {
    const client = new ChatGPTClient({
      apiKey: configService.openAIAccessKey,
    });
    return client;
  },
};
