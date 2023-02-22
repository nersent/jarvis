// export interface PromptBuilder {
//   buildPrompt(): string;
// }

// export interface VirtualMethodMetadata {
//   name: string;
//   scope?: string;
//   description?: string;
//   returnType?: string;
//   args?: string;
//   examples?: string;
// }

// export const getVirtualMethodMetadata = (
//   target: any,
//   methodName: string,
// ): VirtualMethodMetadata => {
//   return { name: "methodName" };
// };

// export const buildPromptFromVirtualMethod = (
//   metadata: VirtualMethodMetadata,
// ): string => {
//   let prompt = `\``;
//   if (metadata.scope != null) {
//     prompt += `${metadata.scope}.`;
//   }
//   prompt += `${metadata.name}(`;
//   if (metadata.args != null) {
//     prompt += `${metadata.args}`;
//   }
//   prompt += `) => \`${metadata.returnType ?? "void"}\``;
//   if (metadata.description != null) {
//     prompt += `\n${metadata.description}`;
//   }
//   if (metadata.examples != null) {
//     prompt += `\nExamples:\n`;
//     prompt += metadata.examples;
//   }
//   return prompt;
// };
