import vm from "vm";

import { PromptBuilder } from "./prompt";

export class VirtualEnv {
  protected readonly vm: vm.Context;

  constructor(public readonly apiPrompts: PromptBuilder[]) {
    this.vm = vm.createContext({
      xd: () => "xdd",
      console: console,
    });
  }

  public async run(code: string): Promise<any> {
    const res = vm.runInNewContext(code, this.vm);
    return res;
  }

  public buildPrompt(input: string): string {
    let prompt = ``;

    prompt += `You are a virtual assistant called Jarvis.`;

    prompt += `\nYou will be given a prompt in the format:\n`;
    prompt += `==INPUT_START==`;
    prompt += `\nExample input provided to you.`;
    prompt += `\n==INPUT_END==`;

    prompt += `\n\nYou need to answer the prompt in the format:`;
    prompt += `\n==OUTPUT_START==`;
    prompt += `\nExample output provided from you.`;
    prompt += `\n==OUTPUT_END==`;

    prompt += `\n\nYour output will be executed in a virtual javascript environment with top-level await support. The input prompt may require you to perform many types of tasks. You are able to use standard javascript methods.`;

    prompt += "\n\nExample:";
    prompt += `\n==INPUT_START==`;
    prompt += `\nMultiply 6 by 9`;
    prompt += `\n==INPUT_END==`;

    prompt += `\n\n==OUTPUT_START==`;
    prompt += `\nreturn 6 * 9`;
    prompt += `\n==OUTPUT_END==`;

    prompt += `\n\nAdditionally you are able to use API defined below:\n`;

    prompt += this.apiPrompts
      .map((apiPrompt) => apiPrompt.buildPrompt())
      .join("\n");

    prompt += `\n\nNow you are given a prompt.`;
    prompt += `\n==INPUT_START==`;
    prompt += `\n${input}`;
    prompt += `\n==INPUT_END==`;

    prompt += `\n\n==OUTPUT_START==`;

    return prompt;
  }
}
