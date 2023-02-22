// // import { ALPHABET } from "@common/node";

// // import { PromptBuilder } from "../prompt";

// // export interface VirtualModuleOptions {
// //   name: string;
// //   description: string;
// //   methods: VirtualMethod[];
// // }

// // export class VirtualModule implements PromptBuilder {
// //   public readonly name: string;

// //   public readonly description: string;

// //   public readonly methods: VirtualMethod[];

// //   constructor({ name, description, methods }: VirtualModuleOptions) {
// //     this.name = name;
// //     this.description = description;
// //     this.methods = methods;
// //   }

// //   public buildPrompt(): string {
// //     let prompt = ``;

// //     prompt += `Module Name: ${this.name}`;
// //     prompt += `\nDescription: ${this.description}`;

// //     prompt += `\n\nMethods:`;
// //     prompt += "\n";
// //     prompt += this.methods
// //       .map(
// //         (method, i) => `${ALPHABET[i].toLowerCase()}): ${method.buildPrompt()}`,
// //       )
// //       .join("\n");

// //     return prompt;
// //   }
// // }

// // export interface VirtualMethodOptions {
// //   name: string;
// //   description: string;
// //   delegate: (...args: any[]) => any;
// // }

// // export class VirtualMethod implements PromptBuilder {
// //   public readonly name: string;

// //   public readonly description: string;

// //   public readonly delegate: (...args: any[]) => any;

// //   constructor({ name, description, delegate }: VirtualMethodOptions) {
// //     this.name = name;
// //     this.description = description;
// //     this.delegate = delegate;
// //   }

// //   public buildPrompt(): string {
// //     let prompt = ``;

// //     prompt += `Method Name: ${this.name}`;
// //     prompt += `\nDescription: ${this.description}`;

// //     prompt += `\n\nArguments: query (string)`;
// //     prompt += `\nReturns: string`;

// //     prompt += `\n\nExample:`;
// //     prompt += `\n==INPUT_START==`;
// //     prompt += `\n${this.name}("what is the color of an apple")`;
// //     prompt += `\n==INPUT_END==`;

// //     prompt += `\n\n==OUTPUT_START==`;
// //     prompt += `\n"red"`;
// //     prompt += `\n==OUTPUT_END==`;

// //     return prompt;
// //   }
// // }

// export interface VirtualApiProvider {
//   getMethods(): Record<string, any>;
// }
