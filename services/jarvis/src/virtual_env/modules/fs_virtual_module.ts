import { readFile, writeFile } from "fs/promises";

import { virtualMethod } from "../decorators";
import { VirtualModule } from "../virtual_env_context";

export type FileSystemFileEncoding = "utf-8" | "ascii" | "binary";

export class FileSystemVirtualModule implements VirtualModule {
  public readonly description = "Manages the file system";

  @virtualMethod({
    description: "Reads a file",
    returnType: "Promise<string | Buffer>",
  })
  public async readFile(
    path: string,
    encoding: FileSystemFileEncoding = "utf-8",
  ): Promise<string | Buffer> {
    return readFile(path, encoding);
  }

  @virtualMethod({
    description: "Writes a file",
    returnType: "Promise<string | Buffer>",
  })
  public async writeFile(
    path: string,
    data: string | Buffer,
    encoding: BufferEncoding = "utf-8",
  ): Promise<void> {
    await writeFile(path, data, encoding);
  }
}
