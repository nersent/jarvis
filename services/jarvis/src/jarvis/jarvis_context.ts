import chalk from "chalk";
import { OpenAIApi } from "openai";

import { EmbeddingsManager } from "../modules/embeddings_manager";

import { ExecutionContext } from "./execution_context";
import {
  formatAttemptPrompt,
  formatBasePrompt,
  formatDebugPrompt,
  formatInputPrompt,
  prevEmbeddingsSearchPrompt,
} from "./jarvis_prompt";

const JARVIS_START_WORD = `==OUTPUT_START==`;
const JARVIS_STOP_WORD = `==OUTPUT_END==`;

export enum JarvisContextMode {
  // eslint-disable-next-line @typescript-eslint/naming-convention
  Initial = "initial",
  // eslint-disable-next-line @typescript-eslint/naming-convention
  Error = "error",
  // eslint-disable-next-line @typescript-eslint/naming-convention
  Validate = "validate",
}

export interface JarvisContextOptions {
  input: string;
  parentCtx?: JarvisContext;
  depth?: number;
}

export interface JarvisContextDeps {
  readonly embeddingsManager: EmbeddingsManager;
  readonly executionCtx: ExecutionContext;
  readonly openAIClient: OpenAIApi;
}

export interface JarvisContextExecutionResult {
  logs: string[];
  error: any;
  code: string;
  time: number;
  prompt: string;
  apiDefinition: string;
  isDone: boolean;
  hasFailed: boolean;
  failReason?: string;
}

const removeUntil = (str: string, start: string, stop: string) => {
  let startIndex = str.indexOf(start);
  let stopIndex = str.indexOf(stop);
  if (startIndex !== -1 && stopIndex !== -1) {
    return str.slice(0, startIndex) + str.slice(stopIndex);
  }
  return str;
};

export class JarvisContext {
  public readonly mode: JarvisContextMode = JarvisContextMode.Initial;

  public executionResult?: JarvisContextExecutionResult;

  public readonly depth: number;

  constructor(
    public readonly options: JarvisContextOptions,
    private readonly deps: JarvisContextDeps,
  ) {
    this.depth = options.depth ?? 0;
    if (this.options.parentCtx == null) {
      this.mode = JarvisContextMode.Initial;
    } else if (this.options.parentCtx.executionResult?.error != null) {
      this.mode = JarvisContextMode.Error;
    } else if (this.options.parentCtx.executionResult != null) {
      this.mode = JarvisContextMode.Validate;
    } else {
      throw new Error("Invalid context");
    }
  }

  public static async build(
    input: string,
    deps: JarvisContextDeps,
  ): Promise<JarvisContext> {
    return new JarvisContext({ input }, deps);
  }

  public child(): JarvisContext {
    return new JarvisContext(
      { ...this.options, parentCtx: this, depth: this.depth + 1 },
      this.deps,
    );
  }

  public async buildPrompt(): Promise<{
    prompt: string;
    apiDefinition: string;
  }> {
    const { input, parentCtx } = this.options;

    let prevPrompt = parentCtx?.executionResult?.prompt;
    // remove ==RELEVANT_API_DOCS_START== until ==RELEVANT_API_DOCS_END==
    if (prevPrompt != null) {
      prevPrompt = removeUntil(
        prevPrompt,
        "==RELEVANT_API_DOCS_START==",
        "==RELEVANT_API_DOCS_END==",
      );
      prevPrompt = removeUntil(prevPrompt, "==CODE_START==", "==CODE_END==");
    }

    const inputEmbedding = await this.deps.embeddingsManager.encode(
      prevPrompt ?? input,
    );

    const embeddings = this.deps.embeddingsManager.getBest(inputEmbedding);
    const apiDefinition = embeddings
      .map((embedding) => embedding.text)
      .join("\n\n");

    let prompt = `${formatBasePrompt().trim()}\n\n\n`;

    if (parentCtx == null) {
      prompt += formatInputPrompt(input, apiDefinition);
    } else {
      const history = this.getExecutionHistoryPrompt();
      prompt += "\n" + formatDebugPrompt(input, history, apiDefinition);
    }

    prompt = prompt.trim();

    return {
      prompt,
      apiDefinition,
    };
  }

  private getExecutionHistoryPrompt(): string {
    const { parentCtx } = this.options;
    if (parentCtx == null) return `No history`;
    const nodes = parentCtx.getNodesToTop().slice(0, 2);
    const info = nodes
      .map((node, index, arr) =>
        formatAttemptPrompt(
          node.executionResult!,
          arr.length - index,
          index === 0,
        ),
      )
      .reverse();
    return info.join("\n");
  }

  public async forward(): Promise<JarvisContextExecutionResult> {
    if (this.executionResult != null) {
      throw new Error("Already executed");
    }

    const prompt = await this.buildPrompt();

    const promptCompletion = await this.deps.openAIClient.createCompletion({
      // model: "text-davinci-003",
      model: "text-davinci-003",
      prompt: prompt.prompt,
      // eslint-disable-next-line @typescript-eslint/naming-convention
      max_tokens: 800,
      temperature: 0,
      // eslint-disable-next-line @typescript-eslint/naming-convention
      top_p: 1,
      // eslint-disable-next-line @typescript-eslint/naming-convention
      frequency_penalty: 0,
      // eslint-disable-next-line @typescript-eslint/naming-convention
      presence_penalty: 0,
      stop: JARVIS_STOP_WORD,
    });

    const code =
      promptCompletion?.data?.choices[0]?.text
        ?.replaceAll(JARVIS_STOP_WORD, "")
        .replaceAll(JARVIS_START_WORD, "")
        ?.trim() ?? "";

    const executionRes: Partial<JarvisContextExecutionResult> = {
      prompt: prompt.prompt,
      apiDefinition: prompt.apiDefinition,
      code,
      isDone: false,
      logs: [],
    };
    const startTime = performance.now();

    try {
      await this.deps.executionCtx.run(code, {
        console: {
          log: (...args: any[]) => {
            executionRes.logs!.push(...args);
          },
          error: (...args: any[]) => {
            executionRes.logs!.push(...args);
          },
          warn: (...args: any[]) => {
            executionRes.logs!.push(...args);
          },
        },
        ctx: {
          done: () => {
            executionRes.isDone = true;
          },
          failed: (reason?: string) => {
            executionRes.hasFailed = true;
            executionRes.failReason = reason;
          },
        },
      });
    } catch (error) {
      executionRes.error = error;
    } finally {
      executionRes.time = performance.now() - startTime;
    }

    this.executionResult = executionRes as JarvisContextExecutionResult;

    return this.executionResult;
  }

  public async run(
    maxDepth = 10,
    debug: false | "full" | "code" = false,
  ): Promise<JarvisContext> {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    let currentCtx: JarvisContext = this;

    for (let i = 0; i < maxDepth; i++) {
      console.log(
        chalk.yellowBright.bold(
          `Current forwad: ${currentCtx.depth}/${maxDepth}`,
        ),
      );
      const res = await currentCtx.forward();
      if (debug) {
        if (debug === "full") {
          console.log(res.prompt);
          console.log(res.code);
        } else {
          console.log(chalk.blackBright(res.code));
          console.log(
            chalk.white(
              res.logs.length === 0 ? "No logs" : res.logs.join("\n"),
            ),
          );
          if (res.error != null) {
            console.log(chalk.redBright(res.error));
          }
        }
      }
      if (res.hasFailed) {
        if (debug) {
          console.log(res.failReason);
        }
        break;
      }
      if (res.isDone) {
        return currentCtx;
      }
      currentCtx = currentCtx.child();
    }

    return currentCtx;
  }

  public print(): void {
    const res = this.executionResult;
    if (res == null) {
      console.log(chalk.yellowBright.redBright(`Failed`));
      return;
    }
    if (res.isDone) {
      console.log(chalk.greenBright.bold(`Done at ${this.depth}`));
      console.log(chalk.magentaBright(this.options.input));
      console.log(chalk.blueBright(res.logs.join("\n")));
      return;
    }
    console.log(res);
    console.log(
      chalk.redBright.bold(
        `Could not fulfil the prompt input ${chalk.bgRedBright.black.bold(
          this.options.input,
        )}`,
      ),
    );
  }

  public getNodesToTop(): JarvisContext[] {
    const nodes: JarvisContext[] = [];

    // eslint-disable-next-line @typescript-eslint/no-this-alias
    let currentCtx: JarvisContext | undefined = this;

    while (currentCtx != null) {
      nodes.push(currentCtx);
      currentCtx = currentCtx.options.parentCtx;
    }

    return nodes;
  }
}
