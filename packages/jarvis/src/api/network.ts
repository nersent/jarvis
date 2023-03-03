import axios from "axios";

import { FunctionEmbeddingOptions } from "../internal/embeddings";

export interface NetworkFetchOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  headers?: Record<string, any>;
  body?: Record<string, any>;
}

const NETWORK_FETCH_OPTIONS_EMBEDDING = `
interface NetworkFetchOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  headers?: Record<string, any>;
  body?: Record<string, any>;
}
`;

export interface NetworkFetchResponse {
  status: number;
  data: string;
}

const NETWORK_FETCH_RESPONSE_EMBEDDING = `
interface NetworkFetchResponse {
  status: number;
  data: string;
}
`;

const FETCH_FN_EMBEDDING: FunctionEmbeddingOptions = {
  definition:
    "network.fetch(url: string, options?: NetworkFetchOptions): Promise<NetworkFetchResponse>",
  description: "Fetch a URL and return the response",
  components: [
    NETWORK_FETCH_OPTIONS_EMBEDDING,
    NETWORK_FETCH_RESPONSE_EMBEDDING,
  ],
};

export const fetch = async (
  url: string,
  options?: NetworkFetchOptions,
): Promise<NetworkFetchResponse> => {
  const res = await axios({
    url,
    method: options?.method ?? "GET",
    headers: options?.headers,
  });
  return {
    status: res.status,
    data: res.data,
  };
};

export const EMBEDDINGS = [FETCH_FN_EMBEDDING];
