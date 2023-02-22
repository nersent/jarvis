// import { filterNullable } from "@common/node";
// import axios from "axios";

// import { PromptBuilder } from "../prompt";

// export class NetworkVirtualModule implements PromptBuilder {
//   public buildPrompt(): string {
//     return [
//       {
//         namespace: "network",
//         name: "fetch",
//         args: `options: NetworkFetchOptions`,
//         resType: "Promise<NetworkFetchResponse>",
//         description: `
// Sends a request to the given URL and options and returns the response.

// NetworkFetchOptions { // object
//   url: string;
//   method?: 'GET' | 'POST' | 'PUT' | 'DELETE'; // Default: 'GET'
//   headers?: Record<string, string>;
// }

// NetworkFetchResponse { // object
//   status: number;
//   data: string;
// }

// `,
//         example: `network.fetch({ url: 'https://pastebin.com', method: 'GET' }) -> { status: ..., data: '...' }`,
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
//     prompt += examples.map((example) => `${example}`).join("\n");
//   }

//   return prompt;
// };
