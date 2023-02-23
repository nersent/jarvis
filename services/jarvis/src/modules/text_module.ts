import { OpenAIApi } from "openai";

import { TextModule as ITextModule } from "./declarations";

export class TextModule implements ITextModule {
  constructor(protected readonly openAIClient: OpenAIApi) {}

  public async summarize(text: string, maxTokens = 512): Promise<string> {
    try {
      const normalizedText = text.slice(0, 4000);

      const completion = await this.openAIClient.createCompletion({
        model: "text-davinci-003",
        prompt: `Summarize this text by keeping the most important information:\n${normalizedText}`,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        max_tokens: maxTokens,
        temperature: 0.7,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        top_p: 1,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        frequency_penalty: 0,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        presence_penalty: 1,
      });

      return completion?.data?.choices[0]?.text?.trim() ?? "";
    } catch (error) {
      console.log(error);
      return "";
    }
  }

  public async explain(text: string, maxTokens = 512): Promise<string> {
    try {
      const normalizedText = text.slice(0, 4000);

      const completion = await this.openAIClient.createCompletion({
        model: "text-davinci-003",
        prompt: `Summarize this for a second-grade student:\n${normalizedText}`,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        max_tokens: maxTokens,
        temperature: 0.7,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        top_p: 1,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        frequency_penalty: 0,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        presence_penalty: 0,
      });

      return completion?.data?.choices[0]?.text?.trim() ?? "";
    } catch (error) {
      console.log(error);
      return "";
    }
  }

  public async summarizeToTable(
    text: string,
    maxTokens = 512,
  ): Promise<string> {
    try {
      const normalizedText = text.slice(0, 4000);

      const completion = await this.openAIClient.createCompletion({
        model: "text-davinci-003",
        prompt: `A table summarizing this text:\n${normalizedText}`,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        max_tokens: maxTokens,
        temperature: 0,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        top_p: 1,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        frequency_penalty: 0,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        presence_penalty: 0,
      });

      return completion?.data?.choices[0]?.text?.trim() ?? "";
    } catch (error) {
      console.log(error);
      return "";
    }
  }

  public async extractKeywords(text: string, maxTokens = 512): Promise<string> {
    try {
      const normalizedText = text.slice(0, 4000);

      const completion = await this.openAIClient.createCompletion({
        model: "text-davinci-003",
        prompt: `Extract keywords from this text:\n${normalizedText}`,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        max_tokens: maxTokens,
        temperature: 0.5,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        top_p: 1,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        frequency_penalty: 0.8,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        presence_penalty: 0,
      });

      return completion?.data?.choices[0]?.text?.trim() ?? "";
    } catch (error) {
      console.log(error);
      return "";
    }
  }

  public async correctSentence(
    text: string,
    language = "english",
    maxTokens = 512,
  ): Promise<string> {
    try {
      const normalizedText = text.slice(0, 4000);

      const completion = await this.openAIClient.createCompletion({
        model: "text-davinci-003",
        prompt: `Correct this text into standard ${language}:\n${normalizedText}`,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        max_tokens: maxTokens,
        temperature: 0,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        top_p: 1,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        frequency_penalty: 0.0,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        presence_penalty: 0,
      });

      return completion?.data?.choices[0]?.text?.trim() ?? "";
    } catch (error) {
      console.log(error);
      return "";
    }
  }
}
