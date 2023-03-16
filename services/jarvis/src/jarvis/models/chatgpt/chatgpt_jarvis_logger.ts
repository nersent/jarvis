import chalk from "chalk";

import { JarvisTaskForwardState } from "../jarvis_context";
import { JarvisLogEvent, JarvisLogger } from "../jarvis_logger";

import {
  ChatGPTJarvisCodeForExecutionForwardState,
  ChatGPTJarvisExecutedCodeForwardState,
  ChatGPTJarvisFowardState,
  ChatGPTJarvisMessageForwardState,
} from "./chatgpt_jarvis_context";

export type ChatGPTJarvisLogEvent = JarvisLogEvent<ChatGPTJarvisFowardState>;

export class ChatGPTJarvisLogger
  implements JarvisLogger<ChatGPTJarvisFowardState, ChatGPTJarvisLogEvent>
{
  private getForwardScope(state: ChatGPTJarvisFowardState): string {
    let scope = `UNKNOWN`;

    if (state instanceof JarvisTaskForwardState) {
      scope = "TASK";
    } else if (state instanceof ChatGPTJarvisMessageForwardState) {
      scope = "MESSAGE";
    } else if (state instanceof ChatGPTJarvisCodeForExecutionForwardState) {
      scope = "CODE_FOR_EXECUTION";
    } else if (state instanceof ChatGPTJarvisExecutedCodeForwardState) {
      scope = "EXECUTED_CODE";
    }

    return scope;
  }

  public async log(e: ChatGPTJarvisLogEvent): Promise<void> {
    const forwardPrefixChalk = chalk.bgCyanBright.black.bold;
    const scopeChalk = chalk;
    switch (e.type) {
      case "forward-start": {
        const scope = this.getForwardScope(e.state);
        console.log(
          chalk.blueBright(
            `${forwardPrefixChalk(`[FORWARD_START]:`)} ${scopeChalk(
              scope,
            )} | Depth ${e.state.depth}`,
          ),
        );
        if (e.state instanceof JarvisTaskForwardState) {
          console.log(chalk.magentaBright(e.state.task));
        }
        break;
      }
      case "forward-end": {
        const parentState = e.state.parent;
        const parentScope = this.getForwardScope(parentState);
        const scope = this.getForwardScope(e.state);

        console.log(
          chalk.blueBright(
            `${forwardPrefixChalk(`[FORWARD_END]`)} ${scopeChalk(
              parentScope,
            )} > ${scopeChalk(scope)} | Depth ${e.state.depth}`,
          ),
        );

        if (e.state instanceof ChatGPTJarvisMessageForwardState) {
          let lastMessages = 1;

          if (parentState instanceof JarvisTaskForwardState) {
            lastMessages = 2;
          }

          const messages = e.state.messages.slice(-lastMessages);

          for (const message of messages) {
            console.log(chalk.blackBright(message.content));
          }
        } else if (
          e.state instanceof ChatGPTJarvisCodeForExecutionForwardState
        ) {
          for (const codeBlock of e.state.code) {
            console.log(chalk.blackBright(`Code language: ${codeBlock.lang}`));
            console.log(chalk.blackBright(codeBlock.content));
          }
        } else if (e.state instanceof ChatGPTJarvisExecutedCodeForwardState) {
          if (e.state.logs != null) {
            console.log(chalk.white(e.state.logs));
          }
        }

        break;
      }
    }
  }
}
