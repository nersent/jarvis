// eslint-disable-next-line import/no-unresolved

import { EventEmitter, EventRegistry, randomString } from "@nersent/js";
import { Injectable } from "@nestjs/common";
import chalk from "chalk";
import prompts from "prompts";

export interface EnvUserMessageEvent {
  message: string;
}

export interface EnvTaskDoneEvent {
  message: string;
}

export interface UserPromptRequestEvent {
  id: string;
  prompt: string;
}

export interface UserPromptResponseEvent {
  id: string;
  prompt: string;
  answer: string;
}

export type EnvEvents = {
  userMessage: (e: EnvUserMessageEvent) => void;
  taskDone: (e: EnvTaskDoneEvent) => void;
  userPromptRequest: (e: UserPromptRequestEvent) => void;
  userPromptResponse: (e: UserPromptResponseEvent) => void;
};

@Injectable()
export class EnvService extends EventRegistry<EnvEvents> {
  private promptRequests = new Set<string>();

  private readonly eventEmitter = new EventEmitter<EnvEvents>(this);

  public async onUserMessage(message: string): Promise<void> {
    this.eventEmitter.emit("userMessage", { message });
  }

  public async waitForUserPrompt(): Promise<UserPromptResponseEvent[]> {
    if (this.promptRequests.size === 0) return [];

    const responses = await Promise.all(
      [...this.promptRequests].map((id) => {
        return new Promise<UserPromptResponseEvent | undefined>((resolve) => {
          const onUserPromptResponse = (e: UserPromptResponseEvent): void => {
            if (id === e.id) {
              this.off("userPromptResponse", onUserPromptResponse);
              resolve(e);
            }
          };

          this.on("userPromptResponse", onUserPromptResponse);
        });
      }),
    );

    return responses.filter(
      (r) => r !== undefined,
    ) as UserPromptResponseEvent[];
  }

  public async promptUser(prompt: string): Promise<void> {
    const id = randomString();
    this.promptRequests.add(id);
    this.eventEmitter.emit("userPromptRequest", { id, prompt });

    const { answer } = await prompts({
      type: "text",
      name: "answer",
      message: prompt,
    });

    this.promptRequests.delete(id);
    this.eventEmitter.emit("userPromptResponse", { id, prompt, answer });
  }

  public async onTaskDone(message: string): Promise<void> {
    this.eventEmitter.emit("taskDone", { message });
  }
}
