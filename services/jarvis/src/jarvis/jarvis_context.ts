import { makeId } from "@common/node";

// export interface JarvisContext {
//   getPrompt(): string;
//   getResponse(): string | undefined;
//   isCompleted(): boolean;
//   run(): Promise<JarvisContext>;
// }

// export class ChatGPTJarvisContext {
//   private prompt: string;
//   private response: string | undefined;
//   private completed: boolean;

//   constructor(prompt: string) {
//     this.prompt = prompt;
//     this.response = undefined;
//     this.completed = false;
//   }

//   public getPrompt(): string {
//     return this.prompt;
//   }

//   public getResponse(): string | undefined {
//     return this.response;
//   }

//   public isCompleted(): boolean {
//     return this.completed;
//   }

//   public async run(): Promise<JarvisContext> {
//     this.response = await this.deps.chatGPTService.chat(this.prompt);
//     this.completed = true;
//     return this;
//   }
// }

export interface JarvisContext<T = any> {
  getId(): string;
  forward(target: T): Promise<JarvisForwardContext>;
}

export interface JarvisForwardContext {
  getOwner(): JarvisContext;
  getParent(): JarvisForwardContext | undefined;
  getDepth(): number;
}

export interface JarvisRunContext {
  getOwner(): JarvisRunContext;
  getOutput(): string;
}

export class JarvisTask {
  constructor(public readonly task: string) {}
}
