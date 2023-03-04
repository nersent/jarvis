// import assert from "assert";

// import { makeId } from "@common/node";

// import { DockerContainer } from "../docker/docker_client";
// import { ChatGPTClient, ChatGPTMessage } from "../openai/chatgpt_client";
// import { CodeBlock, extractCodeBlocks } from "../utils/code";

// import {
//   buildInitialMessage,
//   buildSystemPrompt,
// } from "./chatgpt_jarvis_prompts";
// import {
//   JarvisContext,
//   JarvisForwardContext,
//   JarvisRunContext,
// } from "./jarvis_context";

// export interface ChatGPTJarvisContextOptions {
//   depth?: number;
// }

// export interface ChatGPTJarvisContextDeps {
//   chatGPTClient: ChatGPTClient;
//   dockerContainer: DockerContainer;
// }

// export interface ChatGPTJarvisTask {
//   content: string;
//   steps: string;
// }

// export interface ChatGPTJarvisContextData {
//   task: string;
//   taskSteps: string;
//   messages: ChatGPTMessage[];
// }

// export class ChatGPTJarvisContext implements JarvisContext {
//   private readonly id: string;

//   private readonly depth: number;

//   private readonly data: string | ChatGPTJarvisContextData;

//   constructor(
//     data: string | ChatGPTJarvisContextData,
//     private readonly deps: ChatGPTJarvisContextDeps,
//     { depth }: ChatGPTJarvisContextOptions = {},
//   ) {
//     this.id = makeId();
//     this.data = data;
//     this.depth = depth ?? 0;
//   }

//   public getId(): string {
//     return this.id;
//   }

//   public getDepth(): number {
//     return this.depth;
//   }

//   public async forward(): Promise<ChatGPTJarvisForwardContext> {
//     const apiDefinition = `
// Method: network.fetch(url: string): Promise<string>
// Description: Fetches an URL
// Returns: Returns contents of the URL

// Method: wikipedia.search(query: string): Promise<string | undefined>
// Description: Searches wikipedia for a given query. The query must be in English language.
// Returns: If the query is found, it returns an URL to the wikipedia page. If the query is not found, it returns undefined. If query is not found, you can try using different query.

// Method: text.summary(text: string, max: number): Promise<string>
// Description: Returns a summarized text.

// Method: text.translate(text: string, originLanguage: string, targetLanguage: string): Promise<string>
// Description: Translates a text from origin language to target language.

// Method: pdf.fromText(text: string): Promise<Buffer>
// Description: Creates a PDF file out of the text.

// Method: messenger.send(user: string, message: string, attachments?: string[]): Promise<void>
// Description: Sends a message to the user on messenger. Can send files, by providing their path.

// Method: messenger.me(): Promise<string>
// Description: Returns current username.

// Method: ctx.message(message: string): Promise<void>
// Description: Sends a message to the user. You must use it for direct communication.

// Method: ctx.done(message: string): Promise<void>
// Description: Acknowledges that you successfully finished your task.
// `;

//     const messages: ChatGPTMessage[] = [
//       {
//         role: "system",
//         content: buildSystemPrompt(apiDefinition),
//       },
//     ];

//     if (typeof this.data === "string") {
//       messages.push({
//         role: "user",
//         content: this.data,
//       });
//     } else {
//       messages.push(...this.data.messages);
//     }

//     const res = await this.deps.chatGPTClient.complete(messages, {
//       temperature: 0,
//     });
//     //     const res = {
//     //       choices: [
//     //         {
//     //           message: {
//     //             role: "xd",
//     //             content: `
//     // \`\`\`bash
//     // GOWNO="xd"
//     // echo "aha"
//     // \`\`\`

//     // \`\`\`bash
//     // echo "xd"
//     // echo $GOWNO
//     // \`\`\`
//     // `,
//     //           } as ChatGPTMessage,
//     //         },
//     //       ],
//     //     };
//     const choice = res.choices[0];

//     const forwardCtx = new ChatGPTJarvisForwardContext(
//       {
//         message: choice.message.content,
//         parent: this,
//       },
//       this.deps.dockerContainer,
//     );

//     return forwardCtx;
//   }
// }

// export interface ChatGPTJarvisForwardContextOptions {
//   message: string;
//   parent: ChatGPTJarvisContext;
// }

// export class ChatGPTJarvisForwardContext implements JarvisForwardContext {
//   private readonly parent: ChatGPTJarvisContext;

//   public readonly codeBlocks: CodeBlock[] = [];

//   constructor(
//     options: ChatGPTJarvisForwardContextOptions,
//     private readonly dockerContainer: DockerContainer,
//   ) {
//     this.parent = options.parent;

//     this.codeBlocks = extractCodeBlocks(options.message);
//   }

//   public getParent(): ChatGPTJarvisContext {
//     return this.parent;
//   }

//   public async run(): Promise<ChatGPTJarvisRunContext> {
//     let ctxLogs: string | undefined = undefined;
//     let ctxEnv: Record<string, any> = {};

//     for (const block of this.codeBlocks) {
//       if (block.lang === "bash") {
//         const bashScript = block.content;

//         const { logs, env } = await this.dockerContainer.runBashWithLogs(
//           bashScript,
//           ctxEnv,
//         );

//         ctxLogs = ctxLogs == null ? `${logs}` : `${ctxLogs}\n${logs}`;
//         ctxEnv = { ...ctxEnv, ...env };
//       }
//     }

//     const runCtx = new ChatGPTJarvisRunContext({
//       logs: ctxLogs,
//       env: ctxEnv,
//       parent: this,
//     });

//     return runCtx;
//   }
// }

// export interface ChatGPTJarvisRunContextOptions {
//   logs: string | undefined;
//   env: Record<string, any>;
//   parent: ChatGPTJarvisForwardContext;
// }

// export class ChatGPTJarvisRunContext implements JarvisRunContext {
//   private readonly logs: string | undefined;

//   private readonly env: Record<string, any>;

//   private readonly parent: ChatGPTJarvisForwardContext;

//   constructor(options: ChatGPTJarvisRunContextOptions) {
//     this.logs = options.logs;
//     this.env = options.env;
//     this.parent = options.parent;
//   }

//   public getParent(): JarvisForwardContext {
//     return this.parent;
//   }

//   public getOutput(): string {
//     return this.logs ?? "";
//   }

//   public getEnv(): Record<string, any> {
//     return this.env;
//   }
// }
