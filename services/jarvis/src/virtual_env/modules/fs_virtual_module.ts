import { readFile, writeFile } from "fs/promises";

import {
  module,
  arg,
  method,
  VirtualModule,
  VirtualMethod,
  getVirtualModuleMethods,
  VirtualComponentPromptBuilder,
} from "../decorators";
import { virtualMethodsPrompt, virtualMethodToPrompt } from "../prompt";

export type FileSystemFileEncoding = "utf-8" | "ascii" | "binary";

export class FileSystemVirtualModule
  implements VirtualModule, VirtualComponentPromptBuilder
{
  public readonly scope = "fs";

  public readonly description = "Manages the file system";

  public get methods(): VirtualMethod[] {
    return getVirtualModuleMethods(this);
  }

  public toPrompt(): string {
    return virtualMethodsPrompt(this.methods);
  }

  @method({
    description: "Reads a file",
    returnType: "Promise<string | Buffer>",
  })
  public async readFile(
    @arg({ name: "path", type: "string" })
    path: string,
    @arg({
      name: "encoding",
      type: "FileSystemFileEncoding",
      defaultValue: '"utf-8"',
    })
    encoding: FileSystemFileEncoding = "utf-8",
  ): Promise<string | Buffer> {
    return readFile(path, encoding);
  }

  @method({
    description: "Writes a file",
    returnType: "Promise<string | Buffer>",
  })
  public async writeFile(
    @arg({ name: "path", type: "string" })
    path: string,
    @arg({ name: "data", type: "string | Buffer" })
    data: string | Buffer,
    @arg({
      name: "encoding",
      type: "FileSystemFileEncoding",
      defaultValue: '"utf-8"',
    })
    encoding: FileSystemFileEncoding = "utf-8",
  ): Promise<void> {
    await writeFile(path, data, encoding);
  }
}
