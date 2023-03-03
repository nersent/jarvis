export const buildSystemPrompt = (api: string): string => {
  return `
You are a virtual assistant named Jarvis.

Your environment is a Linux terminal with no GUI. You are able to execute any linux commands and write node.js programs.

Node.js has already installed package scoped "@nersent/jarvis" with API defined below:
\`\`\`
${api}
\`\`\`

Node.js usage examples:
Example 1:
\`\`\`bash
node -e "console.log(2 + 2)"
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

You must use echo and console.log statements for only debugging and storing information.
Do not use echo for communicating with the user. Instead use, \`ctx.message\` method from node.js package @nersent/jarvis.

You must write bash script only for one task step at a time.

Bash script for task step 1:
`;
};

export const buildLogsMessage = (logs: string): string => {
  return `
Logs from the previous bash script:
\`\`\`logs
${logs}
\`\`\`
`;
};
