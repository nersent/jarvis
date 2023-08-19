import {
  Option,
  None,
  Some,
  EventRegistry,
  EventEmitter,
  randomString,
} from "@nersent/js";
import { Client, ClientChannel } from "ssh2";

export interface SshClientConfig {
  useDataBuffer?: boolean;
  dataBufferSize?: number;
}

export const DEFAULT_SSH_CLIENT_CONFIG: Partial<SshClientConfig> = {};

export interface SshClientConnectOptions {
  host: string;
  port?: number;
  username?: string;
  password?: string;
}

export interface SshClientEvent {
  client: SshClient;
}

export interface SshClientDataEvent extends SshClientEvent {
  message: string;
  // rawMessage: string;
}

export type SshClientIdleEvent = SshClientEvent;

export type SshClientEvents = {
  data: (event: SshClientDataEvent) => void;
};

export class SshClient extends EventRegistry<SshClientEvents> {
  private readonly eventEmitter = new EventEmitter<SshClientEvents>(this);

  public readonly config: SshClientConfig;

  private client: Option<Client> = None;

  private clientChannel: Option<ClientChannel> = None;

  private dataBuffer = "";

  public input = "";

  constructor(config: SshClientConfig) {
    super();
    this.config = {
      ...DEFAULT_SSH_CLIENT_CONFIG,
      ...config,
    };
  }

  private bufferData(data: string): void {
    if (!this.config.useDataBuffer) return;
    this.dataBuffer += data;
    const maxSize = this.config.dataBufferSize;
    if (maxSize != null && this.dataBuffer.length > maxSize) {
      this.dataBuffer = this.dataBuffer.slice(-maxSize);
    }
  }

  public consumeDataBuffer(reset = true): string {
    const data = this.dataBuffer;
    if (reset) this.dataBuffer = "";
    return data;
  }

  public type(message: string): void {
    this.input += message;
  }

  public clear(): void {
    this.input = "";
  }

  public send(): void {
    this.write(this.input, true);
    this.clear();
  }

  public async connect(options: SshClientConnectOptions): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      const client = new Client();

      client.once("ready", (err) => {
        if (err) return reject(err);

        this.client = Some(client);

        client.shell((err, stream) => {
          if (err) return reject(err);

          stream.on("close", this.onStreamClose.bind(this));
          stream.on("data", this.onStreamData.bind(this));

          this.client = Some(client);
          this.clientChannel = Some(stream);

          resolve();
        });
      });

      client.connect({
        host: options.host,
        port: options.port || 22,
        username: options.username ?? "root",
        password: options.password ?? "",
      });
    });
  }

  public get isConnected(): boolean {
    return this.client.isSome && this.clientChannel.isSome;
  }

  private onStreamClose(): void {
    console.log("Stream :: close");
    this.client.unwrap().end();
  }

  private onStreamData(data: any): void {
    const rawMessage: string = data.toString();

    // const lines = rawMessage.split("\n");

    // const filteredLines = lines
    //   .filter((line) => !line.includes("echo CONTINUA_WAIT_FOR_IDLE_"))
    //   .filter((line) => !line.includes("CONTINUA_WAIT_FOR_IDLE_"));

    // if (filteredLines.length === 0) return;

    // const normalizedMessage = filteredLines.join("\n");

    this.bufferData(rawMessage);

    this.eventEmitter.emit("data", {
      client: this,
      message: rawMessage,
      // rawMessage,
    });
  }

  // public async waitForIdle(): Promise<void> {
  //   const id = `CONTINUA_WAIT_FOR_IDLE_${randomString(6)}`;
  //   const print = `echo ${id}_$RANDOM`;

  //   await new Promise<void>((resolve, reject) => {
  //     const onData = (e: SshDataEvent): void => {
  //       const regex = new RegExp(`${id}_[0-9]+`, "gsi");
  //       const matches = regex.test(e.rawMessage);
  //       if (matches) {
  //         this.off("data", onData);
  //         resolve();
  //       }
  //     };

  //     this.on("data", onData);

  //     this.write(print);
  //   });
  // }

  public exec(command: string): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      this.client.unwrap().exec(command, (err, stream) => {
        if (err) return reject(err);

        stream
          .on("data", (data: any) => {
            console.log("STDOUT: " + data);
          })
          .stderr.on("data", (data) => {
            console.log("STDERR: " + data);
          });

        stream.on("close", (code: any, signal: any) => {
          console.log(
            "Stream :: close :: code: " + code + ", signal: " + signal,
          );
        });

        resolve();
      });
    });
  }

  public write(command: string, autoExec = true): void {
    this.clientChannel.unwrap().write(command + (autoExec ? "\n" : ""));
  }

  public async disconnect(): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      this.clientChannel.unwrap().end();
      this.client.unwrap().end();
      this.client = None;
      this.clientChannel = None;
      resolve();
    });
  }
}
