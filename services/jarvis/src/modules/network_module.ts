import { downloadUrlToPath } from "@common/node";
import axios from "axios";

import {
  NetworkFetchOptions,
  NetworkFetchResponse,
  NetworkModule as INetworkModule,
} from "./declarations";
import { FileSystemModule } from "./fs_module";

export class NetworkModule implements INetworkModule {
  constructor(protected readonly fsModule: FileSystemModule) {}

  public async fetch(
    url: string,
    options?: NetworkFetchOptions,
  ): Promise<NetworkFetchResponse> {
    const res = await axios({
      url,
      method: options?.method ?? "GET",
      headers: options?.headers,
    });
    return {
      status: res.status,
      data: res.data,
    };
  }

  public async download(url: string, path: string): Promise<void> {
    path = this.fsModule.path.escape(path);
    const dirname = this.fsModule.path.dirname(path);
    await this.fsModule.createDir(dirname);
    await downloadUrlToPath(url, path);
  }
}
