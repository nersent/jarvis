// import { delay, getRandomInt, makeId } from "@common/node";
// import chalk from "chalk";
// import { OpenAIApi } from "openai";

// import {
//   Embedding,
//   EmbeddingsManager,
//   hashEmbeddingText,
// } from "../modules/embeddings_manager";
// import {
//   formatPromptBase,
//   formatPromptFail,
//   formatPromptInput,
//   formatPromptValidation,
// } from "../prompt";

// import { ExecutionContext } from "./execution_context";

// export enum JarvisContextMode {
//   // eslint-disable-next-line @typescript-eslint/naming-convention
//   Initial = "initial",
//   // eslint-disable-next-line @typescript-eslint/naming-convention
//   Error = "error",
//   // eslint-disable-next-line @typescript-eslint/naming-convention
//   Validate = "validate",
// }

// export interface JarvisContextExecutionInfo {
//   output?: string;
//   error?: any;
//   time?: number;
//   code?: string;
//   logs?: string;
// }

// export class JarvisContext {
//   public readonly id: string;

//   // eslint-disable-next-line @typescript-eslint/naming-convention
//   private _input: string;

//   // eslint-disable-next-line @typescript-eslint/naming-convention
//   private _inputEmbedding: Embedding;

//   public execution: JarvisContextExecutionInfo;

//   constructor(
//     private readonly embeddingsManager: EmbeddingsManager,
//     public readonly parentCtx?: JarvisContext,
//   ) {
//     this.id = makeId(8);
//   }

//   public get input(): string | undefined {
//     return this._input;
//   }

//   public async withInput(input: string): Promise<JarvisContext> {
//     if (this._input != null) {
//       throw new Error("Input already set");
//     }
//     if (this._inputEmbedding != null) {
//       throw new Error("Input embedding already set");
//     }
//     this._input = input;
//     const inputHash = hashEmbeddingText(input);
//     this._inputEmbedding = await this.embeddingsManager.encode(
//       input,
//       inputHash,
//     );
//     return this;
//   }

//   public async withExecution(
//     execution: JarvisContextExecutionInfo,
//   ): Promise<JarvisContext> {
//     if (this.execution != null) {
//       throw new Error("Error already set");
//     }
//     this.execution = execution;
//     return this;
//   }

//   private getMode(): JarvisContextMode {
//     if (this.parentCtx == null) {
//       return JarvisContextMode.Initial;
//     } else if (this.parentCtx.parentCtx?.execution?.error != null) {
//       return JarvisContextMode.Error;
//     } else {
//       return JarvisContextMode.Validate;
//     }
//   }

//   public async buildPrompt(): Promise<string> {
//     const mode = this.getMode();

//     const moduleEmbeddings = this.embeddingsManager.getBest(
//       this._inputEmbedding,
//     );

//     let prompt = ``;

//     const apiDefinition =
//       `\n` +
//       moduleEmbeddings.map((embedding) => embedding.text).join("\n") +
//       "\n";

//     prompt += formatPromptBase(apiDefinition);

//     switch (mode) {
//       case JarvisContextMode.Initial:
//         prompt += "\n" + formatPromptInput(this);
//         break;
//       case JarvisContextMode.Error:
//         prompt += formatPromptFail(this);
//         break;
//       case JarvisContextMode.Validate:
//         prompt += formatPromptValidation(this);
//         break;
//     }

//     prompt = prompt.trim();

//     console.log("_______________________________________", mode);

//     console.log(prompt);

//     return prompt;
//   }

//   // public parentCtx?: JarvisContext;

//   // public input: string;

//   // public inputEmbedding: Embedding;

//   // public prompt: string;

//   // public code: string;

//   // public codeError?: any;

//   // public codeExecutionTime?: number;

//   // public print(): void {
//   //   if (this.codeExecutionTime != null) {
//   //     console.log(
//   //       chalk.blue(`Execution time: ${this.codeExecutionTime / 1000}s`),
//   //     );
//   //   }

//   //   if (this.codeError == null) {
//   //     console.log(`\n${chalk.greenBright(this.code)}\n`);
//   //   } else {
//   //     console.log(chalk.magentaBright(`Prompt: ${this.input}`));
//   //     console.log(
//   //       `\n${chalk.redBright(
//   //         this.code,
//   //       )}\n\n-----------------------\n${chalk.red.bold(this.codeError)}`,
//   //     );
//   //   }
//   // }

//   // public async buildPrompt(): Promise<string> {
//   //   return "xd";
//   // }
// }

// export interface JarvisModelOptions {
//   modelName: string;
//   stopWord: string;
// }

// export const JARVIS_MODEL_DEFAULT_OPTIONS: Partial<JarvisModelOptions> = {
//   modelName: "text-davinci-003",
//   stopWord: "==OUTPUT_END==",
// };

// export class JarvisModel {
//   public readonly options: JarvisModelOptions;

//   constructor(
//     options: Partial<JarvisModelOptions>,
//     private readonly executionCtx: ExecutionContext,
//     private readonly openAIClient: OpenAIApi,
//     private readonly embeddingsManager: EmbeddingsManager,
//   ) {
//     this.options = {
//       ...JARVIS_MODEL_DEFAULT_OPTIONS,
//       ...options,
//     } as JarvisModelOptions;
//   }

//   public async forward(rootCtx: JarvisContext): Promise<JarvisContext> {
//     const prompt = await rootCtx.buildPrompt();
//     console.log(prompt);
//     return rootCtx;
//     // `    let prevCtx: JarvisContext | undefined = undefined;

//     //     for (let i = 0; i < 5; i++) {
//     //       const currentCtx: JarvisContext =
//     //         prevCtx == null
//     //           ? rootCtx
//     //           : await this.createContext(prevCtx.input, prevCtx);

//     //       await this.runContext(currentCtx);

//     //       if (currentCtx.codeError == null) {
//     //         console.log(chalk.yellowBright.bold("Forward finished"));
//     //         return currentCtx;
//     //       }

//     //       prevCtx = currentCtx;

//     //       console.log(
//     //         chalk.yellowBright.bold(
//     //           `Failed to run context ${prevCtx?.id}. Attempt: ${i}`,
//     //         ),
//     //       );
//     //       currentCtx?.print();
//     //       console.log("\n\n");
//     //     }

//     //     if (prevCtx == null) {
//     //       throw new Error("Failed to run context");
//     //     }

//     //     return prevCtx;`
//   }

//   public createContext(parentCtx?: JarvisContext): JarvisContext {
//     return new JarvisContext(this.embeddingsManager, parentCtx);
//     //     input = input.trim();
//     //     const inputHash = hashEmbeddingText(input);
//     //     const inputEmbedding = await this.embeddingsManager.encode(
//     //       input,
//     //       inputHash,
//     //     );

//     //     const moduleEmbeddings = this.embeddingsManager.getBest(inputEmbedding);

//     //     const apiDefinition = moduleEmbeddings
//     //       .map((embedding) => embedding.text)
//     //       .join("\n");

//     //     let prompt = `
//     // ${formatPromptBase(apiDefinition)}
//     // `;

//     //     if (parentCtx != null) {
//     //       if (parentCtx.codeError != null) {
//     //         prompt += `\n${formatPromptFail(parentCtx)}`;
//     //       }
//     //     }

//     //     prompt += `\n${formatPromptInput(input)}`;

//     //     prompt = prompt.trim();

//     //     const code = await this.executePrompt(prompt);

//     //     const ctx = new JarvisContext();
//     //     ctx.input = input;
//     //     ctx.inputEmbedding = inputEmbedding;
//     //     ctx.prompt = prompt;
//     //     ctx.code = code;
//     //     ctx.parentCtx = parentCtx;

//     //     return ctx;
//   }

//   // private async runContext(ctx: JarvisContext): Promise<void> {
//   //   const startTime = performance.now();
//   //   const errors: any[] = [];
//   //   // console.log(chalk.cyanBright(ctx.code));
//   //   try {
//   //     await this.executionCtx.run(ctx.code);
//   //   } catch (error) {
//   //     console.log(chalk.red.italic.bold("Caught an error"));
//   //     errors.push(error);
//   //   } finally {
//   //     const codeExecutionTime = performance.now() - startTime;
//   //     ctx.codeExecutionTime = codeExecutionTime;
//   //     ctx.codeError = errors.length > 0 ? errors[0] : undefined;
//   //   }
//   // }

//   // protected async runCycle(
//   //   task: string,
//   //   parentArtifact?: JarvisRunArtifact,
//   // ): Promise<JarvisRunArtifact> {
//   //   const artifact = new JarvisRunArtifact(parentArtifact);

//   //   const taskEmbedding = await this.embeddingsManager.encode(task);

//   //   const prompt =
//   //     parentArtifact != null
//   //       ? await buildPromptFromArtifact(parentArtifact)
//   //       : await buildPrompt(task);

//   //   const code = await this.executePrompt(prompt);

//   //   const startTime = performance.now();

//   //   artifact.code = code;
//   //   artifact.task = task;
//   //   artifact.prompt = prompt;
//   //   artifact.taskEmbedding = taskEmbedding;

//   //   try {
//   //     const res = await this.executionCtx.run(code, false);
//   //     artifact.res = res;
//   //   } catch (error) {
//   //     artifact.error = error;
//   //   } finally {
//   //     const codeExecutionTime = performance.now() - startTime;
//   //     artifact.codeExecutionTime = codeExecutionTime;
//   //   }

//   //   return artifact;
//   // }

//   protected async executePrompt(prompt: string): Promise<string> {
//     //     return `
//     //     let wikipediaPage;
//     // try {
//     //   wikipediaPage = await ctx.wikipedia.page("Chromium (web browser engine)");
//     // } catch (err) {
//     //   console.error(err);
//     // }

//     // if (wikipediaPage) {
//     //   const summary = await ctx.text.summarize(wikipediaPage.content, 1000);
//     //   console.log(summary);
//     // };
//     //   `;
//     // await delay(1000);
//     // return `"${getRandomInt(
//     //   0,
//     //   1000,
//     // )}";async function main() {  const wikipediaPage = await ctx.wikipedia.page("Chromium (web browser engine)");
//     // const summary = await ctx.text.summarize(wikipediaPage.content, 1000);
//     // console.log(summary);"${getRandomInt(0, 1000)}"} await main();`;

//     const completion = await this.openAIClient.createCompletion({
//       model: "text-davinci-003",
//       prompt,
//       // eslint-disable-next-line @typescript-eslint/naming-convention
//       max_tokens: 800,
//       temperature: 0.0,
//       // eslint-disable-next-line @typescript-eslint/naming-convention
//       top_p: 1,
//       // eslint-disable-next-line @typescript-eslint/naming-convention
//       frequency_penalty: 0,
//       // eslint-disable-next-line @typescript-eslint/naming-convention
//       presence_penalty: 0,
//       stop: this.options.stopWord,
//     });

//     let res = completion?.data?.choices[0]?.text ?? "";

//     res = res.replaceAll(this.options.stopWord, "");
//     res = res.trim();

//     return res;
//   }

//   // protected buildPromptForModule(
//   //   module: VirtualModule,
//   //   moduleScope: string,
//   // ): string {
//   //   const prompt = ``;

//   //   const methods = getVirtualMethodNames(module);

//   //   for (const methodName of methods) {
//   //     prompt += this.buildPromptForMethod(
//   //       module,
//   //       moduleScope,
//   //       (module as any)[methodName],
//   //       methodName,
//   //     );
//   //     prompt += `\n\n`;
//   //   }

//   //   return prompt;
//   // }

//   // protected buildPromptForMethod(
//   //   module: VirtualModule,
//   //   scope: string,
//   //   method: (...args: any[]) => any,
//   //   methodName: string,
//   // ): string {
//   //   const metadata = getVirtualMethodMetadata(module, methodName);
//   // }
//   // protected buildPromptForMethod(
//   //   module: VirtualModule,
//   //   scope: string,
//   //   method: (...args: any[]) => any,
//   //   methodName: string,
//   // ): string {
//   //   const metadata = getVirtualMethodMetadata(module, methodName);

//   //   // console.log(metadata);
//   //   // const args = Reflect.getMetadata("design:paramtypes", module, methodName);
//   //   // const returnType = Reflect.getMetadata(
//   //   //   "design:returntype",
//   //   //   module,
//   //   //   methodName,
//   //   // );
//   //   // console.log(args);

//   //   let prompt = `\``;

//   //   prompt += `${scope}.`;
//   //   prompt += `${methodName}(`;

//   //   prompt += metadata.args.map((arg) => arg.name).join(", ");

//   //   prompt += `) => \`${metadata.returnType}\``;

//   //   // // get returntype of returnType
//   //   // const returnTypeReturnType = Reflect.getMetadata(
//   //   //   "design:returntype",
//   //   //   returnType,
//   //   // );

//   //   // console.log(returnTypeReturnType);

//   //   // console.log(returnType);
//   //   // if (metadata.args != null) {
//   //   //   prompt += `${metadata.args}`;
//   //   // }
//   //   // prompt += `) => \`${metadata.returnType ?? "void"}\``;
//   //   // if (metadata.description != null) {
//   //   //   prompt += `\n${metadata.description}`;
//   //   // }
//   //   // if (metadata.examples != null) {
//   //   //   prompt += `\nExamples:\n`;
//   //   //   prompt += metadata.examples;
//   //   // }
//   //   return prompt;
//   // }
// }
