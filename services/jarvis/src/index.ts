// import { GoogleVirtualModule } from "./virtual_env/modules/google";
// import { NetworkVirtualModule } from "./virtual_env/modules/network";
// import { VirtualEnv } from "./virtual_env/virtual_env";
import "reflect-metadata";
import { getVirtualModule } from "./virtual_env/decorators";
import { FileSystemVirtualModule } from "./virtual_env/modules/fs_virtual_module";
import { NetworkVirtualModule } from "./virtual_env/modules/network_virtual_module";
import { VirtualEnvContext } from "./virtual_env/virtual_env_context";

process.on("exit", () => {
  console.log("Process exited");
});

const main = async (): Promise<void> => {
  const fsModule = new FileSystemVirtualModule();

  const ctx = new VirtualEnvContext([fsModule]);

  const prompt = ctx.buildPrompt("xd");

  console.log(prompt);

  // const xd = getVirtualModule(fsModule);

  // const ctx = new VirtualEnvContext({
  //   fs: fsModule,
  //   network: networkModule,
  // });

  // const metadata = getVirtualMethodMetadata(fsModule, "readFile");
  // const prompt = buildPromptFromVirtualMethod(metadata);

  // console.log(prompt);

  // const fsModule = new FileSystemVirtualModule();
  // const fn = fsModule.readFile;
  // console.log(Reflect.getMetadata("options", fsModule, "readFile"));
  // console.log(Reflect.getMetadata("design:type", fsModule, "readFile"));
  // console.log(Reflect.getMetadata("design:paramtypes", fsModule, "readFile"));
  // console.log(Reflect.getMetadata("design:returntype", fsModule, "readFile"));
  // const googleModule = new GoogleVirtualModule();
  // const networkModule = new NetworkVirtualModule();
  // // console.log(googleModule.buildPrompt());
  // const env = new VirtualEnv([googleModule, networkModule]);
  // const prompt = env.buildPrompt(
  //   `jarvis, can you fetch the content of url https://pastebin.com/pAqHB264 which contains a number, then multiply that number by 2?`,
  // );
  // console.log(prompt);
  // const res = await env.run(`xd()`);
  // console.log(res);
};

main();
