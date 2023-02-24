import { readFile, writeFile } from "fs/promises";
import { resolve } from "path";

import { md5, pathExists } from "@common/node";
import similarity from "compute-cosine-similarity";
import GPT3Tokenizer from "gpt3-tokenizer";
import { CreateEmbeddingResponseDataInner, OpenAIApi } from "openai";

import { EMBEDDINGS } from "./embeddings";

export interface Embedding {
  text: string;
  textHash: string;
  encoded: CreateEmbeddingResponseDataInner;
}

export const hashEmbeddingText = (text: string): string => md5(text);

export interface EmbeddingsManagerOptions {
  cache?: string;
}

type EmbeddingsManagerCache = Record<string, Embedding>;

export class EmbeddingsManager {
  public map = new Map<string, Embedding>();

  constructor(
    public readonly options: EmbeddingsManagerOptions,
    private readonly openAIClient: OpenAIApi,
  ) {}

  public async init(): Promise<void> {
    const list = EMBEDDINGS;

    await this.loadFromCache();

    await Promise.all(
      list.map(async (text) => {
        text = text.trim();
        const textHash = hashEmbeddingText(text);
        if (this.map.has(textHash)) {
          return;
        }
        const embedding = await this.encode(text, textHash);
        this.map.set(textHash, embedding);
      }),
    );

    await this.saveToCache();
  }

  private async loadFromCache(): Promise<void> {
    if (this.options.cache != null) {
      const cachePath = resolve(this.options.cache);
      if (await pathExists(cachePath)) {
        const cache = await readFile(cachePath, "utf-8");
        const json = JSON.parse(cache) as EmbeddingsManagerCache;
        for (const [key, value] of Object.entries(json)) {
          const hash = value.textHash;
          if (this.map.has(hash)) {
            throw new Error(`Embedding already exists for text hash: ${hash}`);
          }
          this.map.set(key, value);
        }
      }
    }
  }

  private async saveToCache(): Promise<void> {
    if (this.options.cache != null) {
      const cachePath = resolve(this.options.cache);
      const json: EmbeddingsManagerCache = {};
      for (const [key, value] of this.map.entries()) {
        json[key] = value;
      }
      await writeFile(cachePath, JSON.stringify(json), "utf-8");
    }
  }

  public similarity(first: Embedding, second: Embedding): number {
    return similarity(first.encoded.embedding, second.encoded.embedding);
  }

  public getBest(target: Embedding, limit = 5): Embedding[] {
    const scores = Array.from(this.map.values()).map((item) => {
      return {
        item,
        score: this.similarity(target, item),
      };
    });
    const sorted = scores.sort((a, b) => b.score - a.score);
    return sorted.slice(0, limit).map((item) => item.item);
  }

  public async encode(text: string, textHash?: string): Promise<Embedding> {
    const chunkEncoded = await this.encodeFromOpenAI(text);

    return {
      text,
      textHash: textHash ?? hashEmbeddingText(text),
      encoded: chunkEncoded,
    };
  }

  private async encodeFromOpenAI(
    text: string,
  ): Promise<CreateEmbeddingResponseDataInner> {
    const openAIEmbedding = await this.openAIClient.createEmbedding({
      model: "text-embedding-ada-002",
      // model: "code-embedding-davinci-002",
      input: text,
    });
    const openAIEmbeddingEncoded = openAIEmbedding.data.data[0];
    return openAIEmbeddingEncoded;
  }
}
