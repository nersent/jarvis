import { createOpenAIClient } from "@nersent/jarvis";
import { OpenAIApi } from "openai";

import { ConfigService } from "../config/config_service";

export const TOKEN_OPENAI_CLIENT = "OPENAI_CLIENT_PROVIDER";

export const openAIClientProvider = {
  provide: TOKEN_OPENAI_CLIENT,
  inject: [ConfigService],
  useFactory: async (configService: ConfigService): Promise<OpenAIApi> => {
    const client = await createOpenAIClient({
      apiKey: configService.openAIAccessKey,
    });
    return client;
  },
};
