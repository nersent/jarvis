import { googleModule } from "./virtual_env/modules/google";
import { VirtualEnv } from "./virtual_env/virtual_env";

process.on("exit", () => {
  console.log("Process exited");
});

const main = async (): Promise<void> => {
  const env = new VirtualEnv([googleModule]);

  const prompt = env.buildPrompt();

  console.log(prompt);

  // const res = await env.run(`xd()`);
  // console.log(res);
};

main();
