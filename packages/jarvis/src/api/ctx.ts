import { ContextMarkAsDoneDto, ContextMessageDto } from "@network/jarvis";

import { getAxios } from "../internal";
import { FunctionEmbeddingOptions } from "../internal/embeddings";

const MESSAGE_FN_EMBEDDING: FunctionEmbeddingOptions = {
  definition: "ctx.message(text: string): Promise<void>",
  description:
    "Sends a message to the user. Use it for direct communication with the user, instead of using text out of bash script.",
};

export const message = async (text: string): Promise<void> => {
  await getAxios().post(`ctx/message`, { text } as ContextMessageDto);
};

const DONE_FN_EMBEDDING: FunctionEmbeddingOptions = {
  definition: "ctx.done(text?: string): Promise<void>",
  description: "Acknowledges that you successfully finished your task.",
};

export const done = async (message?: string): Promise<void> => {
  await getAxios().post(`ctx/done`, { message } as ContextMarkAsDoneDto);
};

export const EMBEDDINGS = [MESSAGE_FN_EMBEDDING, DONE_FN_EMBEDDING];
