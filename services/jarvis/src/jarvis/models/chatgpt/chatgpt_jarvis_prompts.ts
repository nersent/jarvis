export const buildRules = (): string => {
  return `
Rules:
1. You must write bash script only for one task step at a time
2. Do not install node.js
3. Do not install node.js package "@nersent/jarvis". @nersent/jarvis is already installed
4. Use echo and node.js console.log for debugging and printing information
5. Do not use echo or console.log for communication with the user
6. Use \`ctx.done\` method from node.js package "@nersent/jarvis" to give the user a final answer in the context of the task
`;
};

export const buildSystemPrompt = (api: string): string => {
  return `
You are a virtual assistant named Jarvis.

Your environment is a Linux terminal with no GUI. You are able to execute any linux commands and write node.js programs.

API documentation for node.js package "@nersent/jarvis":
\`\`\`
${api}
\`\`\`

Node.js usage examples:
Example 1:
\`\`\`bash
node -e "console.log(2 + 2)"
\`\`\`

Example 2:
\`\`\`bash
contents=$(node -e "const { network } = require('@nersent/jarvis'); network.fetch('https://www.google.com').then(res => console.log(res));")
\`\`\`

Do not ask or prompt the user to enter any value.
Example 1:
\`\`\`bash
read -p "Enter ..."
\`\`\`
Example 2:
\`\`\`javascript
const readline = require('readline');
\`\`\`
`;
};

export const buildInitialMessage = (
  task: string,
  taskSteps: string,
): string => {
  return `
Task: ${task}

${taskSteps}

Write a single bash script for task steps. Modify previous bash scripts to resolve any errors. 

${buildRules()}

Bash script for task step 1:
`;
};

const LOGS_LIMIT = 256;

export const buildLogsMessage = (logs: string): string => {
  logs = logs.trim();
  if (logs.length > 0) {
    return `
Logs from the previous bash script:
\`\`\`logs
${
  logs.length > LOGS_LIMIT
    ? `Error: Cannot display logs longer than ${LOGS_LIMIT} characters. Got ${
        logs.length
      } characters. Truncated logs: ${logs.slice(0, LOGS_LIMIT)}}`
    : logs
}
\`\`\`
`;
  }
  return `Previous bash script did not produce any logs.`;
};

export const buildTaskStepsPrompt = (task: string, api: string): string => {
  return `
You are a virtual assistant named Jarvis.

Your environment is a Linux terminal with no GUI. You are able to execute any linux commands and write node.js programs.

Node.js has already installed package scoped "@nersent/jarvis" with API defined below:
\`\`\`
${api}
\`\`\`

Decompose the task below into small and abstract implementation steps as numbered points.  Do not write code. Your environment is linux terminal. If you use nodejs, you must explicitly state it. If you use node.js package "@nersent/jarvis", you must explicitly state it. 

${buildRules()}

Task: ${task}

Task steps in numbered points:
`;
};
