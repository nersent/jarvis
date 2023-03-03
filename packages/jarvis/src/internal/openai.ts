import assert from "assert";

import { Configuration, OpenAIApi } from "openai";

export interface CreateOpenAIClientOptions {
  apiKey: string;
}

export const createOpenAIClient = async (
  options: CreateOpenAIClientOptions,
): Promise<OpenAIApi> => {
  const openAIClient = new OpenAIApi(
    new Configuration({
      apiKey: options.apiKey,
    }),
  );
  return openAIClient;
};

let OPEN_AI_CLIENT_INSTANCE: OpenAIApi | undefined = undefined;

export const getDefaultOpenAIClient = async (): Promise<OpenAIApi> => {
  if (OPEN_AI_CLIENT_INSTANCE == null) {
    assert(process.env["OPENAI_API_KEY"], "OPENAI_API_KEY is not set");
    const openAIClient = await createOpenAIClient({
      apiKey: process.env["OPENAI_API_KEY"],
    });
    OPEN_AI_CLIENT_INSTANCE = openAIClient;
  }
  return OPEN_AI_CLIENT_INSTANCE;
};
