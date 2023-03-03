import { Configuration, OpenAIApi } from "openai";

import { getDefaultOpenAIClient } from "../internal/openai";

export type OpenAIModel = "text-davinci-003";
export const getOpenAIModelContextSize = (model: OpenAIModel): number => {
  switch (model) {
    case "text-davinci-003":
      return 4000;
    default:
      throw new Error(`Unknown model: ${model}`);
  }
};

export const normalizePrompt = (prompt: string, model: OpenAIModel): string => {
  let normalizedPrompt = prompt.trim();
  const contextSize = getOpenAIModelContextSize(model);
  normalizedPrompt = normalizedPrompt.slice(0, contextSize);
  return normalizedPrompt;
};

export interface CompletePromptOptions {
  maxTokens?: number;
  model?: OpenAIModel;
  temperature?: number;
  topP?: number;
  frequencyPenalty?: number;
  presencePenalty?: number;
}

export const completePrompt = async (
  prompt: string,
  options?: CompletePromptOptions,
): Promise<string> => {
  const model = options?.model ?? "text-davinci-003";
  const maxTokens = options?.maxTokens ?? 512;
  const client = await getDefaultOpenAIClient();
  const normalizedPrompt = normalizePrompt(prompt, model);

  const completion = await client.createCompletion({
    model,
    // eslint-disable-next-line @typescript-eslint/naming-convention
    max_tokens: maxTokens,
    prompt: normalizedPrompt,
    temperature: options?.temperature,
    // eslint-disable-next-line @typescript-eslint/naming-convention
    top_p: options?.topP,
    // eslint-disable-next-line @typescript-eslint/naming-convention
    frequency_penalty: options?.frequencyPenalty,
    // eslint-disable-next-line @typescript-eslint/naming-convention
    presence_penalty: options?.presencePenalty,
  });

  return completion?.data?.choices[0]?.text ?? "";
};
