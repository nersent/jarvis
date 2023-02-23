import { VirtualMethod, VirtualMethodArgument } from "./decorators";

export const virtualMethodToPrompt = (data: VirtualMethod): string => {
  let prompt = `\``;

  if (data.parent?.scope != null) {
    prompt += `${data.parent?.scope}.`;
  }

  prompt += `${data.name}(`;

  prompt += data.args.map((r) => virtualMethodArgumentToPrompt(r)).join(", ");

  prompt += `) => ${data.returnType ?? "void"}\``;

  if (data.description != null) {
    prompt += `\n${data.description}`;
  }

  for (const arg of data.args) {
    if (arg.description != null) {
      prompt += `\nArgument \`${arg.name}\`: ${arg.description}`;
    }
  }
  // if (data.examples != null) {
  //   prompt += `\nExamples:\n`;
  //   prompt += data.examples;
  // }
  return prompt;
};

export const virtualMethodArgumentToPrompt = (
  data: VirtualMethodArgument,
): string => {
  let prompt = ``;
  if (data.name != null) {
    prompt += `${data.name}: ${data.type}`;
  }
  if (data.defaultValue != null) {
    prompt += ` = ${data.defaultValue}`;
  }
  return prompt;
};

export const virtualMethodsPrompt = (methods: VirtualMethod[]): string => {
  return methods.map((r) => virtualMethodToPrompt(r)).join("\n\n");
};
