import { EMBEDDINGS as CTX_EMBEDDINGS } from "./ctx";
import { EMBEDDINGS as NETWORK_EMBEDDINGS } from "./network";
import { EMBEDDINGS as TEXT_EMBEDDINGS } from "./text";

export const EMBEDDINGS = [
  ...NETWORK_EMBEDDINGS,
  ...TEXT_EMBEDDINGS,
  ...CTX_EMBEDDINGS,
];
