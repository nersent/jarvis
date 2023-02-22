import { readFile, writeFile } from "fs/promises";

import { virtualMethod } from "../decorators";
import { VirtualModule } from "../virtual_env_context";

export type FetchMethod = "GET" | "POST" | "PUT" | "DELETE";

export class FetchOptions {
  public method?: string;
  public headers: { [key: string]: string };
  public body: string;
}

export class FetchResponse {
  public status: number;
  public data: string;
}

export class NetworkVirtualModule implements VirtualModule {
  public readonly description = "Manages the internet access";

  @virtualMethod({
    description:
      "Sends a request to the given URL and options and returns the response",
  })
  public async fetch(
    url: string,
    options?: FetchOptions,
  ): Promise<FetchResponse> {
    return null as any;
  }
}
