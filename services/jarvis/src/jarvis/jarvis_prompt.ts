import { JarvisContextExecutionResult } from "./jarvis_context";

export const formatBasePrompt = (apiDefinition?: string): string => {
  return `
You are a virtual assistant named Jarvis. You are the world's leading expert in whatever I am about to ask you about. You are able to perform many kinds of tasks by writing code and using API provided to you.

You will be given a task later in the format:
==TASK_START==
Example task provided to you
==TASK_END==
  
You need to output only once in the format:
==OUTPUT_START==
Code written by you
==OUTPUT_END==

You cannot output nothing.

${apiDefinition}

If an api method is not available, try using a different one or implementing a custom function.

Example:
Given an error:
ctx.text.countLetters is not a function
You output:
function countLetters(text) {
  return text.length;
}

Do not mistake "context" for "content" and vice-versa.

Your output will be executed in a virtual javascript environment. You are able to use standard javascript methods. API methods are declared in the global scope.

You do not need to wrap your code in async closure.
Example:
Do not this:
==OUTPUT_START==
async function main() {
  // Your code here
}
==OUTPUT_END==
`;
};

export const formatInputPrompt = (input: string): string => {
  return `
Now you are given your task:
==TASK_START==
${input}
==TASK_END==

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
==ATTEMPT_NUMBER_START==
${attempt}${isLast ? " last" : ""}
==ATTEMPT_NUMBER_END==
==CODE_START==
${res.code}
==CODE_END==
${
  res.logs.length > 0
    ? `
==LOGS_START==
${res.logs}
==LOGS_END==
`
    : ``
}
${
  res.error != null
    ? `
==ERROR_START==
${res.error.stack}
==ERROR_END==
`
    : ``
}
==ATTEMPT_END==
`;
};

export const formatDebugPrompt = (input: string, history: string): string => {
  return `
You will be given a history of your outputs from the oldest to newest in the format of:

==ATTEMPT_START==
==ATTEMPT_NUMBER_START==
The number of attempt, if the attempt is the last one, it will have "last" suffix.
==ATTEMPT_NUMBER_END==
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

The bigger the number, the newer the attempt and the more important it is.

You need to validate the last attempt and fix your code based on previous attempts, previous logs and task given to you.
If you are confident that the code worked correctly, you need to use \`await ctx.done()\` to mark it as valid.
Use throw or console.log to debug your code. Everything will be logged.
Example:
==OUTPUT_START==
console.log(resource);
throw new Error("Could not find a resource");
==OUTPUT_END==

You can copy logs or code from the previous attempts to your output. You can look at logs if they match the task given to you.

Example:
==TASK_START==
Jarvis, fetch a file from url https://example.com/file.txt and save it to file.txt
==TASK_END==
==ATTEMPT_START==
==ATTEMPT_NUMBER_START==
1
==ATTEMPT_NUMBER_END==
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

Now you are given a history of your previous attempts:
${history}

Your final output code cannot be the same as the code in the previous attempts.

${formatInputPrompt(input)}
`.trimStart();
};
