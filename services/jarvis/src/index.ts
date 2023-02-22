import { GoogleVirtualModule } from "./virtual_env/modules/google";
import { NetworkVirtualModule } from "./virtual_env/modules/network";
import { VirtualEnv } from "./virtual_env/virtual_env";

process.on("exit", () => {
  console.log("Process exited");
});

const main = async (): Promise<void> => {
  const googleModule = new GoogleVirtualModule();
  const networkModule = new NetworkVirtualModule();

  // console.log(googleModule.buildPrompt());

  const env = new VirtualEnv([googleModule, networkModule]);

  const prompt = env.buildPrompt(
    `jarvis, can you fetch the content of url https://pastebin.com/pAqHB264 which contains a number, then multiply that number by 2?`,
  );
  console.log(prompt);
  // const res = await env.run(`xd()`);
  // console.log(res);
};

main();
