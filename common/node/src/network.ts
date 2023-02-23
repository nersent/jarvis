import { createWriteStream } from "fs";
import { Readable, Writable } from "stream";

import axios, { AxiosPromise, AxiosRequestConfig } from "axios";
import http2 from "http2-wrapper";

export const axiosHttp2Adapter = (config: AxiosRequestConfig): AxiosPromise => {
  let req: http2.ClientRequest | undefined = undefined;
  (config as any).transport = {
    request: function request(options: any, handleResponse: any): any {
      req = http2.request(options, handleResponse);
      return req;
    },
  };
  const ret = axios.defaults.adapter!(config);
  // Remove the axios action `socket.setKeepAlive` because the HTTP/2 sockets should not be directly manipulated
  const listeners = req!.listeners("socket");
  if (listeners.length) req!.removeListener("socket", listeners[0] as any);
  return ret;
};

export const downloadUrlToPath = async (
  url: string,
  path: string,
): Promise<void> => {
  const req = await axios({
    method: "get",
    url,
    responseType: "stream",
    // httpsAgent: new https.Agent({ keepAlive: true }),
  });

  const readableStream = req.data as Readable;
  const writeStream = createWriteStream(path);

  readableStream.pipe(writeStream);

  return new Promise<void>((resolve, reject) => {
    writeStream.on("close", () => {
      resolve();
    });

    writeStream.on("error", (err) => {
      reject(err);
    });
  });
};
