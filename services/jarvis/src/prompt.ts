import { readFile } from "fs/promises";
import { resolve } from "path";

import { JarvisRunArtifact } from "./jarvis/jarvis_context";

export const buildBasePrompt = async (): Promise<string> => {
  const declarationsPath = resolve(__dirname, "metadata/declarations.ts");
  const declarations = await readFile(declarationsPath, "utf-8");
  return `
You are a virtual assistant named Jarvis. You are the world's leading expert in whatever I am about to ask you about. You are able to perform multiple types of tasks by writing code.

You will be given a prompt later in the format:
==INPUT_START==
Example input provided to you
==INPUT_END==
  
You need to output only once in the format:
==OUTPUT_START==
Code provided by you
==OUTPUT_END==


${declarations}

Do not mistake "context" for "content" and vice-versa.

Modules are already provided in the global scope are read-only.

Example API usage:

\`\`\`js
async function main() {
  ctx.fs.readDir(...);
  ctx.network.fetch(...);
}

main();
\`\`\`

Your output will be executed in a virtual javascript environment. You do not need to wrap your code in async closure. You are able to use standard javascript methods. Remember to wrap your code in async closure that you call.`;
};

export const buildPrompt = async (input: string): Promise<string> => {
  const basePrompt = await buildBasePrompt();
  return `
${basePrompt}

Your input:

==INPUT_START==
${input}
==INPUT_END==

==OUTPUT_START==
`.trimStart();
};

export const buildPromptFromArtifact = async (
  artifact: JarvisRunArtifact,
): Promise<string> => {
  const basePrompt = await buildBasePrompt();
  return `
${basePrompt}

You were already given this input:
${artifact.task}

You outputed this code:
${artifact.code}

You need to output correct code for the input provided previously.
${artifact.error}

Stack trace:
${artifact.error?.stack}

==OUTPUT_START==
`.trimStart();
};
