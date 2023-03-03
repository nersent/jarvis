import execa from "execa";

export const executePython = (
  srcPath: string,
  pythonPath?: string,
  env: Record<string, string> = {},
): execa.ExecaChildProcess<string> => {
  const python = pythonPath || "python";
  return execa(`python`, [srcPath], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      ...env,
    },
  });
};
