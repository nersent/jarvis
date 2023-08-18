import { Option, None, Some, EventRegistry, EventEmitter } from "@nersent/js";
import { Client, ClientChannel } from "ssh2";

export interface SshClientConfig {}

export interface SshClientConnectOptions {
  host: string;
  port?: number;
  username?: string;
  password?: string;
}

export interface SshClientEvent {
  client: SshClient;
}

export interface SshDataEvent extends SshClientEvent {
  data: string;
}

export type SshClientIdleEvent = SshClientEvent;

export type SshClientEvents = {
  data: (event: SshDataEvent) => void;
  idle: (event: SshClientIdleEvent) => void;
};

export class SshClient extends EventRegistry<SshClientEvents> {
  private readonly eventEmitter = new EventEmitter<SshClientEvents>(this);

  private client: Option<Client> = None;

  private clientChannel: Option<ClientChannel> = None;

  private isIdle = true;

  private idleResetTimeout: NodeJS.Timeout | undefined = undefined;

  constructor(public readonly config: SshClientConfig) {
    super();
  }

  public async connect(options: SshClientConnectOptions): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      const client = new Client();

      client.once("ready", (err) => {
        if (err) return reject(err);

        this.client = Some(client);

        client.shell((err, stream) => {
          if (err) return reject(err);

          // this.markAsBusy();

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
    // this.markAsBusy();
    this.eventEmitter.emit("data", {
      client: this,
      data: data.toString(),
    });
  }

  private markAsBusy(): void {
    clearTimeout(this.idleResetTimeout);
    this.isIdle = false;
    console.log("[MARK AS BUSY]", this.idleResetTimeout);
    this.idleResetTimeout = undefined;

    this.idleResetTimeout = setTimeout(() => {
      this.isIdle = true;
      this.eventEmitter.emit("idle", {
        client: this,
      });
    }, 2000);
  }

  public async waitForIdle(): Promise<void> {
    // check if there is no command running
    await new Promise<void>((resolve, reject) => {
  }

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
    // this.client.unwrap().exec(command, (err, stream) => {
    //   if (err) throw err;
    //   console.log(stream);
    //   stream.on("close", this.onStreamClose.bind(this));
    //   stream.on("data", this.onStreamData.bind(this));
    // });
    this.clientChannel.unwrap().write(command + (autoExec ? "\n" : ""));
    // this.markAsBusy();
    // console.log("[WRITE]");
  }

  // we want to check if interactive shell is frozen because of executing command before like curl and that command isnt finished
  // public async isFrozen(): Promise<boolean> {
  //   return new Promise<boolean>((resolve, reject) => {

  // }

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
