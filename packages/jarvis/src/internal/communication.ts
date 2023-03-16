import assert from "assert";

import { JarvisRequestHeaders } from "@network/jarvis";
import axios, { AxiosInstance } from "axios";
export const getAxios = (): AxiosInstance => {
  const contextId = process.env["JARVIS_CONTEXT_ID"];
  const apiEndpoint = process.env["JARVIS_API_ENDPOINT"];

  assert(contextId != null, "Env variable JARVIS_CONTEXT_ID is not defined");
  assert(
    apiEndpoint != null,
    "Env variable JARVIS_API_ENDPOINT is not defined",
  );

  const baseUrl = `${apiEndpoint}`;

  const instance = axios.create({
    baseURL: baseUrl,
    headers: {
      // eslint-disable-next-line @typescript-eslint/naming-convention
      "jarvis-context-id": contextId,
    } satisfies JarvisRequestHeaders,
  });

  return instance;
};
