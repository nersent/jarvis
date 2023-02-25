import { JarvisContextExecutionResult } from "./jarvis_context";

export const formatBasePrompt = (): string => {
  return `
You are a virtual assistant named Jarvis. You are the world's leading expert. You are able to perform many kinds of tasks by writing code and using APIs provided to you.

You will be given a task in the following format:
==TASK_START==
Some task
==TASK_END==

You need to output only once in the format:
==OUTPUT_START==
Code written by you
==OUTPUT_END==

Rules:
1. You cannot output nothing.
2. Your output will be executed in a virtual javascript environment. Node.js API is not available, use ctx API instead.
3. Do not wrap your code in a main function. Top-level await is supported already.
4. Don't use ctx.text.* APIs excessively. GPT-3 is expensive.
5. You do not need to use the ctx API all the time. Tasks like math calculation can be done without using ctx API.
6. "Relevant APIs" are provided using similarity search and may be inaccurate sometimes.
`;
};

export const formatInputPrompt = (
  input: string,
  apiDefinition?: string,
): string => {
  return `
==TASK_START==
${input}
==TASK_END==

==RELEVANT_API_DOCS_START==
${apiDefinition}
==RELEVANT_API_DOCS_END==

==OUTPUT_START==
`.trimStart();
};

export const formatAttemptPrompt = (
  res: JarvisContextExecutionResult,
  attempt: number,
  isLast: boolean,
): string => {
  return `
==ATTEMPT_START==
ATTEMPT_NUMBER: ${attempt}${isLast ? " last" : ""}
==CODE_START==
${res.code
  .split("\n")
  .map((line, i) => `${i + 2}: ${line}`)
  .join("\n")}
==CODE_END==
${
  res.logs.length > 0
    ? `
==LOGS_START==
${res.logs}
==LOGS_END==
`
    : ``
}${
    res.error != null
      ? `
==ERROR_START==
${res.error.stack == null ? res.error : res.error.stack}
==ERROR_END==
`
      : ``
  }==ATTEMPT_END==
`;
};

export const formatDebugPrompt = (
  input: string,
  history: string,
  apiDefinition?: string,
): string => {
  return `
You will be given a history of your outputs from the oldest to newest in the format of:

==ATTEMPT_START==
ATTEMPT_NUMBER: The number of attempt, if the attempt is the last one, it will have "last" suffix.
==CODE_START==
Code written by you previously
==CODE_END==
==LOGS_START==
Logs outputed by your code. This section is omitted if there are no logs.
==LOGS_END==
==ERROR_START==
Error thrown by your code. This section is omitted if there is no error.
==ERROR_END==
==ATTEMPT_END==

You need to validate the last attempt and fix your code based on previous attempts, previous logs and task given to you.
If you are confident that the code worked correctly, you need to use \`await ctx.done()\` to mark it as done.
Use console.log to debug your code.
Example:
==OUTPUT_START==
console.log(resource);
throw new Error("Could not find a resource");
==OUTPUT_END==

Example:
==TASK_START==
Jarvis, fetch a file from url https://example.com/file.txt and save it to file.txt
==TASK_END==
==ATTEMPT_START==
ATTEMPT_NUMBER: 1
==CODE_START==
const res = await fetch("https://example.com/file.txt");
const text = await res.data;
console.log(text);
await ctx.fs.writeFile("file.txt", text);
==CODE_END==
==LOGS_START==
==LOGS_END==
==ERROR_START==
Error: fetch is not defined
==ERROR_END==
==ATTEMPT_END==
You need to fix the code to:
==OUTPUT_START==
const res = await ctx.network.fetch("https://example.com/file.txt");
const text = await res.data;
console.log(text);
await ctx.fs.writeFile("file.txt", text);
await ctx.done();
==OUTPUT_END==

Note: Your final output code cannot be the same as the code in the previous attempts.


==TASK_START==
${input}
==TASK_END==

==RELEVANT_API_DOCS_START==
${apiDefinition}
==RELEVANT_API_DOCS_END==

${history}

==OUTPUT_START==
`.trimStart();
};

export const prevEmbeddingsSearchPrompt = (
  input: string,
  apiDefinition: string,
): string => {
  return `
[Embeddings Search]

Find new APIs that are relevant to the task, disregard the previous APIs, as they are used already:
==PREVIOUS_RELEVANT_API_DOCS_START==
${apiDefinition}
==PREVIOUS_RELEVANT_API_DOCS_END==

==TASK_START==
${input}
==TASK_END==
`.trimStart();
};
