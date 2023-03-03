import { Injectable } from "@nestjs/common";
import axios from "axios";

export interface ChatGPTClientOptions {
  apiKey: string;
}

export interface ChatGPTCompleteOptions {
  temperature?: number;
}

export interface ChatGPTMessage {
  role: string;
  content: string;
}

export interface ChatGPTResponse {
  choices: ChatGPTChoice[];
  usage: ChatGPTUsage;
}

export interface ChatGPTUsage {
  promptTokens: string;
  completionTokens: string;
  totalTokens: string;
}

export interface ChatGPTChoice {
  message: ChatGPTMessage;
  finishReason?: string;
  index: number;
}

export class ChatGPTClient {
  private readonly endpoint = "https://api.openai.com/v1/chat/completions";

  constructor(private readonly options: ChatGPTClientOptions) {}

  public async complete(
    messages: ChatGPTMessage[],
    options?: ChatGPTCompleteOptions,
  ): Promise<ChatGPTResponse> {
    const { data } = await axios.post(
      this.endpoint,
      {
        model: "gpt-3.5-turbo",
        temperature: options?.temperature,
        messages,
      },
      {
        headers: {
          // eslint-disable-next-line @typescript-eslint/naming-convention
          Authorization: `Bearer ${this.options.apiKey}`,
        },
      },
    );

    const choices = data.choices.map(
      (r: any) =>
        ({
          message: r.message,
          finishReason: r["finish_reason"],
          index: r.index,
        } as ChatGPTChoice),
    );

    const usage: ChatGPTUsage = {
      completionTokens: data.usage["completion_tokens"],
      promptTokens: data.usage["prompt_tokens"],
      totalTokens: data.usage["total_tokens"],
    };

    return { usage, choices };
  }
}
