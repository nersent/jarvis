// import { filterNullable } from "@common/node";

// import { PromptBuilder } from "../prompt";

// export class GoogleVirtualModule implements PromptBuilder {
//   public buildPrompt(): string {
//     return [
//       {
//         namespace: "google",
//         name: "search",
//         args: "query: string",
//         resType: "Promise<string>",
//         description:
//           "Searches Google for the given query and returns the first result.",
//         example: "google.search('highest mountain') -> 'Mount Everest'",
//       } as VirtualMethodPromptBuilderOptions,
//     ]
//       .map(buildVirtualMethodPrompt)
//       .join("\n");
//   }
// }

// export interface VirtualMethodPromptBuilderOptions {
//   namespace?: string;
//   name: string;
//   args: string;
//   resType: string;
//   description: string;
//   example?: string | string[];
// }

// export const buildVirtualMethodPrompt = (
//   options: VirtualMethodPromptBuilderOptions,
// ): string => {
//   const { namespace, name, args, resType, description, example } = options;

//   let prompt = ``;

//   prompt += `Definition: `;

//   if (namespace) {
//     prompt += `${namespace}.`;
//   }

//   prompt += `${name}(${args}) => ${resType}`;
//   prompt += `\n${description}`;

//   const examples = filterNullable(Array.isArray(example) ? example : [example]);

//   if (examples.length > 0) {
//     prompt += `\nExamples:\n`;
//     prompt += examples.map((example) => `${example}\n`).join("");
//   }

//   return prompt;
// };
