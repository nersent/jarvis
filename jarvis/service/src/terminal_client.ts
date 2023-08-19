import chalk from "chalk";

import { SshClient, SshClientDataEvent } from "./ssh_client";

export const TOKEN_EOL = "<|eol|>";
export const TOKEN_LINE_FEED = "<|lf|>";
export const TOKEN_CARRIAGE_RETURN = "<|cr|>";
export const TOKEN_BACKSPACE = "<|backspace|>";
export const TOKEN_DELETE = "<|delete|>";
export const TOKEN_CTRL = "<|ctrl|>";
export const TOKEN_SHIFT = "<|shift|>";
export const TOKEN_ESCAPE = "<|escape|>";
// export const TOKEN_HOME = "<|home|>";
// export const TOKEN_END = "<|end|>";

const TOKEN_TO_KEY: Record<string, string> = {
  [TOKEN_EOL]: "\r\n",
  [TOKEN_LINE_FEED]: "\n",
  [TOKEN_CARRIAGE_RETURN]: "\r",
  [TOKEN_BACKSPACE]: "\b",
  [TOKEN_DELETE]: "\x1b[3~",
  [TOKEN_CTRL]: "\x1b",
  [TOKEN_SHIFT]: "\x1b",
  [TOKEN_ESCAPE]: "\x1b",
};

const parseMessageWithTokens = (message: string): string => {
  for (const [token, key] of Object.entries(TOKEN_TO_KEY)) {
    message = message.replaceAll(token, key);
  }
  return message;
};

const parseMessageToTokens = (message: string): string => {
  for (const [token, key] of Object.entries(TOKEN_TO_KEY)) {
    message = message.replaceAll(key, token);
  }
  return message;
};

export class TerminalClient {
  private content = "";

  constructor(private readonly sshClient: SshClient) {
    this.sshClient.on("data", this.onData.bind(this));
  }

  private onData(e: SshClientDataEvent): void {
    this.content += e.message;
    this.render();
  }

  public render(): void {
    // console.clear();
    process.stdout.write(chalk.black(this.content));
  }

  public getContent(maxLength: number | undefined = undefined): string {
    const content = maxLength
      ? this.content.substring(this.content.length - maxLength)
      : this.content;

    // content = parseMessageToTokens(content);

    return content;
  }

  public type(message: string): void {
    message = parseMessageWithTokens(message);
    // message = message.replaceAll(TOKEN_HOME, "\x1b[1~");
    // message = message.replaceAll(TOKEN_END, "\x1b[4~");

    // if <|ctrl_a|> is found, replace it with the correct sequence. this selects all text in the terminal.
    // if (message.includes("<|ctrl_a|>")) {
    //   message = message.replaceAll("<|ctrl_a|>", "\x01");
    // }

    this.sshClient.write(message, false);
  }
}
