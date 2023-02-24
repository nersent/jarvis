import chalk from "chalk";
import { OpenAIApi } from "openai";

import { EmbeddingsManager } from "../modules/embeddings_manager";

import { ExecutionContext } from "./execution_context";
import {
  formatPromptBase,
  formatPromptExecutionInfo,
  formatPromptFix,
  formatPromptInput,
  formatPromptValidation,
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
  isDone: boolean;
  hasFailed: boolean;
  failReason?: string;
}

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

  public async buildPrompt(): Promise<string> {
    const { input, parentCtx } = this.options;

    const inputEmbedding = await this.deps.embeddingsManager.encode(input);

    const embeddings = this.deps.embeddingsManager.getBest(inputEmbedding);
    const apiDefinition =
      embeddings.map((embedding) => embedding.text).join("\n") + "\n";

    let prompt = `${formatPromptBase(apiDefinition).trim()}\n`;

    if (parentCtx == null) {
      prompt += formatPromptInput(input);
    } else if (parentCtx.executionResult?.error != null) {
      const history = this.getExecutionHistoryPrompt();
      prompt += formatPromptFix(input, history);
    } else {
      const history = this.getExecutionHistoryPrompt();
      prompt += formatPromptFix(input, history);
    }

    prompt = prompt.trim();

    return prompt;
  }

  private getExecutionHistoryPrompt(): string {
    const { parentCtx } = this.options;
    if (parentCtx == null) return ``;
    const nodes = parentCtx.getNodesToTop().slice(0, 2);
    const info = nodes
      .map((node, index) =>
        formatPromptExecutionInfo(
          node.executionResult!,
          node.depth,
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
      model: "text-davinci-003",
      prompt,
      // eslint-disable-next-line @typescript-eslint/naming-convention
      max_tokens: 800,
      temperature: 0.2,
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
      prompt,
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
          console.log(res);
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
    let currentCtx: JarvisContext = this;

    while (currentCtx.options.parentCtx != null) {
      nodes.push(currentCtx);
      currentCtx = currentCtx.options.parentCtx;
    }

    return nodes;
  }
}
