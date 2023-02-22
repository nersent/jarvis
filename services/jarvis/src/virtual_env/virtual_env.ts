import vm from "vm";

import { VirtualModule } from "./modules/module";
import { PromptBuilder } from "./prompt";

export class VirtualEnv implements PromptBuilder {
  protected readonly vm: vm.Context;

  constructor(public readonly modules: VirtualModule[]) {
    this.vm = vm.createContext({
      xd: () => "xdd",
      console: console,
    });
  }

  public async run(code: string): Promise<any> {
    const res = vm.runInNewContext(code, this.vm);
    return res;
  }

  public buildPrompt(): string {
    let prompt = ``;

    prompt += `You are a virtual assistant called Jarvis.`;

    prompt += `\nYou will be given a prompt in the format of:\n`;
    prompt += `==INPUT_START==`;
    prompt += `\nExample input provided to you.`;
    prompt += `\n==INPUT_END==`;

    prompt += `\n\nYou need to answer the prompt in the format of:`;
    prompt += `\n==OUTPUT_START==`;
    prompt += `\nExample output provided from you.`;
    prompt += `\n==OUTPUT_END==`;

    prompt += `\n\nYour output will be executed in a virtual javascript environment. The input prompt may require you to perform many types of tasks. You are able to use standard javascript methods and API listed below:`;
    prompt += "\n\n";

    prompt += this.modules
      .map((module, index) => `${index + 1}. ${module.buildPrompt()}`)
      .join("\n");

    prompt += `\n\nNow you are given a prompt.`;
    prompt += `\n==INPUT_START==`;
    prompt += `\nxd()`;
    prompt += `\n==INPUT_END==`;

    prompt += `\n\n==OUTPUT_START==`;

    return prompt;
  }
}
