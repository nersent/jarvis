import chalk from "chalk";
import { OpenAIApi } from "openai";

import { buildPrompt, buildPromptFromArtifact } from "../prompt";

import { ExecutionContext } from "./execution_context";

export interface JarvisContextOptions {
  modelName: string;
  stopWord: string;
}

export const JARVIS_CONTEXT_DEFAULT_OPTIONS: Partial<JarvisContextOptions> = {
  modelName: "text-davinci-003",
  stopWord: "==OUTPUT_END==",
};

export class JarvisRunArtifact {
  public code: string;
  public res: any;
  public task: string;
  public prompt: string;
  public error?: any;
  public codeExecutionTime: number;

  constructor(public readonly parent?: JarvisRunArtifact) {}

  public print(): void {
    console.log(
      chalk.blackBright(`Execution time: ${this.codeExecutionTime / 1000}s`),
    );

    if (this.error == null) {
      console.log(`\n${chalk.greenBright(this.code)}\n`);
    } else {
      console.log(chalk.blackBright(this.prompt));
      console.log(
        `\n${chalk.redBright(
          this.code,
        )}\n\n-----------------------\n${chalk.red.bold(this.error)}`,
      );
    }
    if (this.res != null) {
      console.log(`\n${chalk.blueBright(this.code)}\n`);
    }
  }
}

export class JarvisContext {
  public readonly options: JarvisContextOptions;

  constructor(
    options: Partial<JarvisContextOptions>,
    private readonly executionCtx: ExecutionContext,
    private readonly openAIClient: OpenAIApi,
  ) {
    this.options = {
      ...JARVIS_CONTEXT_DEFAULT_OPTIONS,
      ...options,
    } as JarvisContextOptions;
  }

  public async run(task: string): Promise<JarvisRunArtifact> {
    let prevArtifact: JarvisRunArtifact | undefined = undefined;

    for (let i = 0; i < 5; i++) {
      if (i >= 1) {
        console.log(chalk.yellowBright.bold(`Failed task. Attempt: ${i}`));
      }

      const currentArtifact: JarvisRunArtifact = await this.runCycle(
        task,
        prevArtifact,
      );

      if (currentArtifact.error == null) {
        return currentArtifact;
      }

      currentArtifact.print();

      prevArtifact = currentArtifact;
    }

    if (prevArtifact != null) {
      prevArtifact.print();
    }

    throw new Error("Failed to run task");
  }

  protected async runCycle(
    task: string,
    parentArtifact?: JarvisRunArtifact,
  ): Promise<JarvisRunArtifact> {
    const artifact = new JarvisRunArtifact(parentArtifact);

    const prompt =
      parentArtifact != null
        ? await buildPromptFromArtifact(parentArtifact)
        : await buildPrompt(task);
    const code = await this.executePrompt(prompt);

    const startTime = performance.now();

    artifact.code = code;
    artifact.task = task;
    artifact.prompt = prompt;

    try {
      const res = await this.executionCtx.run(code, false);
      artifact.res = res;
    } catch (error) {
      artifact.error = error;
    } finally {
      const codeExecutionTime = performance.now() - startTime;
      artifact.codeExecutionTime = codeExecutionTime;
    }

    return artifact;
  }

  protected async executePrompt(prompt: string): Promise<string> {
    const completion = await this.openAIClient.createCompletion({
      model: "text-davinci-003",
      prompt,
      // eslint-disable-next-line @typescript-eslint/naming-convention
      max_tokens: 800,
      temperature: 0.0,
      // eslint-disable-next-line @typescript-eslint/naming-convention
      top_p: 1,
      // eslint-disable-next-line @typescript-eslint/naming-convention
      frequency_penalty: 0,
      // eslint-disable-next-line @typescript-eslint/naming-convention
      presence_penalty: 0,
      stop: this.options.stopWord,
    });

    let res = completion?.data?.choices[0]?.text ?? "";

    res = res.replaceAll(this.options.stopWord, "");
    res = res.trim();

    return res;
  }

  // protected buildPromptForModule(
  //   module: VirtualModule,
  //   moduleScope: string,
  // ): string {
  //   const prompt = ``;

  //   const methods = getVirtualMethodNames(module);

  //   for (const methodName of methods) {
  //     prompt += this.buildPromptForMethod(
  //       module,
  //       moduleScope,
  //       (module as any)[methodName],
  //       methodName,
  //     );
  //     prompt += `\n\n`;
  //   }

  //   return prompt;
  // }

  // protected buildPromptForMethod(
  //   module: VirtualModule,
  //   scope: string,
  //   method: (...args: any[]) => any,
  //   methodName: string,
  // ): string {
  //   const metadata = getVirtualMethodMetadata(module, methodName);
  // }
  // protected buildPromptForMethod(
  //   module: VirtualModule,
  //   scope: string,
  //   method: (...args: any[]) => any,
  //   methodName: string,
  // ): string {
  //   const metadata = getVirtualMethodMetadata(module, methodName);

  //   // console.log(metadata);
  //   // const args = Reflect.getMetadata("design:paramtypes", module, methodName);
  //   // const returnType = Reflect.getMetadata(
  //   //   "design:returntype",
  //   //   module,
  //   //   methodName,
  //   // );
  //   // console.log(args);

  //   let prompt = `\``;

  //   prompt += `${scope}.`;
  //   prompt += `${methodName}(`;

  //   prompt += metadata.args.map((arg) => arg.name).join(", ");

  //   prompt += `) => \`${metadata.returnType}\``;

  //   // // get returntype of returnType
  //   // const returnTypeReturnType = Reflect.getMetadata(
  //   //   "design:returntype",
  //   //   returnType,
  //   // );

  //   // console.log(returnTypeReturnType);

  //   // console.log(returnType);
  //   // if (metadata.args != null) {
  //   //   prompt += `${metadata.args}`;
  //   // }
  //   // prompt += `) => \`${metadata.returnType ?? "void"}\``;
  //   // if (metadata.description != null) {
  //   //   prompt += `\n${metadata.description}`;
  //   // }
  //   // if (metadata.examples != null) {
  //   //   prompt += `\nExamples:\n`;
  //   //   prompt += metadata.examples;
  //   // }
  //   return prompt;
  // }
}
