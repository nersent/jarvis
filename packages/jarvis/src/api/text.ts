import { FunctionEmbeddingOptions } from "../internal/embeddings";

import { completePrompt } from "./openai";

const SUMMARIZE_FN_EMBEDDING: FunctionEmbeddingOptions = {
  definition:
    "text.summarize(text: string, maxTokens?: number): Promise<string>",
  description: "Returns a summarized text.",
};

export const summarize = async (
  text: string,
  maxTokens?: number,
): Promise<string> => {
  const summary = await completePrompt(
    `Summarize this text by keeping the most important information:\n${text}`,
    {
      model: "text-davinci-003",
      temperature: 0.7,
      topP: 1,
      frequencyPenalty: 0,
      presencePenalty: 1,
      maxTokens,
    },
  );

  return summary;
};

const TRANSLATE_FN_EMBEDDING: FunctionEmbeddingOptions = {
  definition:
    "text.translate(text: string, originLanguage: string, targetLanguage, maxTokens?: number): Promise<string>",
  description:
    "Returns a translated text from origin language to target language.",
};

export const translate = async (
  text: string,
  originLanguage: string,
  targetLanguage: string,
  maxTokens?: number,
): Promise<string> => {
  const summary = await completePrompt(
    `Translate the text below from ${originLanguage} to ${targetLanguage}:\nText in ${originLanguage}: ${text}\n\nText in ${targetLanguage}:`,
    {
      model: "text-davinci-003",
      temperature: 0.7,
      topP: 1,
      frequencyPenalty: 0,
      presencePenalty: 1,
      maxTokens,
    },
  );

  return summary;
};

const EXPLAIN_FN_EMBEDDING: FunctionEmbeddingOptions = {
  definition: "text.explain(text: string, maxTokens?: number): Promise<string>",
  description: "Returns a simplified version of given text.",
};

export const explain = async (
  text: string,
  maxTokens?: number,
): Promise<string> => {
  const summary = await completePrompt(
    `Summarize this for a second-grade student:\n${text}`,
    {
      model: "text-davinci-003",
      temperature: 0.7,
      topP: 1,
      frequencyPenalty: 0,
      presencePenalty: 0,
      maxTokens,
    },
  );

  return summary;
};

const KEYWORDS_FN_EMBEDDING: FunctionEmbeddingOptions = {
  definition:
    "text.keywords(text: string, maxTokens?: number): Promise<string>",
  description: "Extracts keywords from a given text.",
};

export const keywords = async (
  text: string,
  maxTokens?: number,
): Promise<string> => {
  const summary = await completePrompt(
    `Extract keywords from this text:\n${text}`,
    {
      model: "text-davinci-003",
      temperature: 0.5,
      topP: 1,
      frequencyPenalty: 0.8,
      presencePenalty: 0,
      maxTokens,
    },
  );

  return summary;
};

const CORRECT_FN_EMBEDDING: FunctionEmbeddingOptions = {
  definition: "text.correct(text: string, maxTokens?: number): Promise<string>",
  description:
    "Corrects a given text with grammar and spelling mistakes in its native language.",
};

export const correct = async (
  text: string,
  maxTokens?: number,
): Promise<string> => {
  const summary = await completePrompt(
    `Correct this text in its native language:\n${text}`,
    {
      model: "text-davinci-003",
      temperature: 0,
      topP: 1,
      frequencyPenalty: 0,
      presencePenalty: 0,
      maxTokens,
    },
  );

  return summary;
};

const TABLE_FN_EMBEDDING: FunctionEmbeddingOptions = {
  definition: "text.table(text: string, maxTokens?: number): Promise<string>",
  description:
    "Parses an unstructured text and converts it into a table format.",
};

export const table = async (
  text: string,
  maxTokens?: number,
): Promise<string> => {
  const summary = await completePrompt(
    `A table summarizing this text:\n${text}`,
    {
      model: "text-davinci-003",
      temperature: 0,
      topP: 1,
      frequencyPenalty: 0,
      presencePenalty: 0,
      maxTokens,
    },
  );

  return summary;
};

export const EMBEDDINGS = [
  SUMMARIZE_FN_EMBEDDING,
  TRANSLATE_FN_EMBEDDING,
  EXPLAIN_FN_EMBEDDING,
  KEYWORDS_FN_EMBEDDING,
  CORRECT_FN_EMBEDDING,
  TABLE_FN_EMBEDDING,
];
