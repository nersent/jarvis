import {
  module,
  arg,
  dto,
  method,
  prop,
  VirtualModule,
  VirtualMethod,
  getVirtualModuleMethods,
  VirtualComponentPromptBuilder,
} from "../decorators";
import { virtualMethodsPrompt } from "../prompt";

export type FetchMethod = "GET" | "POST" | "PUT" | "DELETE";

@dto({ name: "FetchOptions" })
export class FetchOptions {
  @prop({ type: `"GET" | "POST" | "PUT" | "DELETE"` })
  public method?: FetchMethod;

  @prop({ type: "Record<string, any>" })
  public headers: { [key: string]: any };
}

@dto({ name: "FetchResponse" })
export class FetchResponse {
  @prop({ type: "number" })
  public status: number;

  @prop({ type: "string" })
  public data: string;
}

export class NetworkVirtualModule
  implements VirtualModule, VirtualComponentPromptBuilder
{
  public readonly scope = "network";

  public readonly description = "Manages the internet access";

  public get methods(): VirtualMethod[] {
    return getVirtualModuleMethods(this);
  }

  public toPrompt(): string {
    return virtualMethodsPrompt(this.methods);
  }

  @method({
    description:
      "Sends a request to the given URL and options and returns the response",
  })
  public async fetch(
    @arg({ name: "url", type: "string" })
    url: string,
    @arg({ name: "options", type: "FetchOptions", isOptional: true })
    options?: FetchOptions,
  ): Promise<FetchResponse> {
    return null as any;
  }
}
