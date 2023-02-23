import { OpenAIApi } from "openai";

import { OpenAIModule as IOpenAIModule } from "./declarations";

export class OpenAIModule implements IOpenAIModule {
  constructor(protected readonly openAIClient: OpenAIApi) {}

  public async gpt3(prompt: string): Promise<string> {
    const normalizedPrompt = prompt.slice(0, 4000);

    const completion = await this.openAIClient.createCompletion({
      model: "text-davinci-003",
      prompt: normalizedPrompt,
    });

    return completion?.data?.choices[0]?.text ?? "";
  }
}
