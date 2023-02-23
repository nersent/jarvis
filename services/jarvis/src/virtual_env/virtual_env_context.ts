// import vm from "vm";

// import { PromptBuilder } from "./prompt";

// export class VirtualEnv {
//   protected readonly vm: vm.Context;

//   constructor(public readonly apiPrompts: PromptBuilder[]) {
//     this.vm = vm.createContext({
//       xd: () => "xdd",
//       console: console,
//     });
//   }

//   public async run(code: string): Promise<any> {
//     const res = vm.runInNewContext(code, this.vm);
//     return res;
//   }

//   public buildPrompt(input: string): string {
//     let prompt = ``;

//     prompt += `You are a virtual assistant called Jarvis.`;

//     prompt += `\nYou will be given a prompt in the format:\n`;
//     prompt += `==INPUT_START==`;
//     prompt += `\nExample input provided to you.`;
//     prompt += `\n==INPUT_END==`;

//     prompt += `\n\nYou need to answer the prompt in the format:`;
//     prompt += `\n==OUTPUT_START==`;
//     prompt += `\nExample output provided from you.`;
//     prompt += `\n==OUTPUT_END==`;

//     prompt += `\n\nYour output will be executed in a virtual javascript environment with top-level await support. The input prompt may require you to perform many types of tasks. You are able to use standard javascript methods.`;

//     prompt += "\n\nExample:";
//     prompt += `\n==INPUT_START==`;
//     prompt += `\nMultiply 6 by 9`;
//     prompt += `\n==INPUT_END==`;

//     prompt += `\n\n==OUTPUT_START==`;
//     prompt += `\nreturn 6 * 9`;
//     prompt += `\n==OUTPUT_END==`;

//     prompt += `\n\nAdditionally you are able to use API defined below:\n`;

//     prompt += this.apiPrompts
//       .map((apiPrompt) => apiPrompt.buildPrompt())
//       .join("\n");

//     prompt += `\n\nNow you are given a prompt.`;
//     prompt += `\n==INPUT_START==`;
//     prompt += `\n${input}`;
//     prompt += `\n==INPUT_END==`;

//     prompt += `\n\n==OUTPUT_START==`;

//     return prompt;
//   }
// }

import { getClassMethods } from "@common/node";

import { getVirtualMethodNames, VirtualModule } from "./decorators";

export class VirtualEnvContext {
  constructor(private readonly modules: VirtualModule[]) {}

  public buildPrompt(input: string): string {
    let prompt = ``;
    prompt += `You are a virtual assistant called Jarvis.`;
    prompt += `\n\n`;

    for (const moduleName in this.modules) {
      const module = this.modules[moduleName];
      if ("toPrompt" in (module as any)) {
        prompt += (module as any).toPrompt();
      }
    }

    return prompt;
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
