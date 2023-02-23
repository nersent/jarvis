import { OpenAIApi } from "openai";

import { CodeModule as ICodeModule } from "./declarations";

export class CodeModule implements ICodeModule {
  constructor(protected readonly openAIClient: OpenAIApi) {}

  public async explain(code: string, maxTokens = 512): Promise<string> {
    try {
      const normalizedCode = code.slice(0, 4000);

      const completion = await this.openAIClient.createCompletion({
        model: "code-davinci-002",
        prompt: `${normalizedCode}\nHere's what the above class is doing:`,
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

  public async estimateTimeComplexity(
    code: string,
    maxTokens = 512,
  ): Promise<string> {
    try {
      const normalizedCode = code.slice(0, 4000);

      const completion = await this.openAIClient.createCompletion({
        model: "text-davinci-003",
        prompt: `${normalizedCode}\nThe time complexity of this function is:`,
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

  public async generateSQL(code: string, maxTokens = 512): Promise<string> {
    try {
      const normalizedCode = code.slice(0, 4000);

      const completion = await this.openAIClient.createCompletion({
        model: "text-davinci-003",
        prompt: `Create a SQL query for this prompt:\n${normalizedCode}`,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        max_tokens: maxTokens,
        temperature: 0.3,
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

  public async commandFromText(text: string, maxTokens = 512): Promise<string> {
    try {
      const normalizedText = text.slice(0, 4000);

      const completion = await this.openAIClient.createCompletion({
        model: "text-davinci-003",
        prompt: `Extract keywords from this text:\n${normalizedText}`,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        max_tokens: maxTokens,
        temperature: 0,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        top_p: 1,
        // eslint-disable-next-line @typescript-eslint/naming-convention
        frequency_penalty: 0.2,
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
