// // import { GoogleVirtualModule } from "./virtual_env/modules/google";
// // import { NetworkVirtualModule } from "./virtual_env/modules/network";
// // import { VirtualEnv } from "./virtual_env/virtual_env";
// import { writeFile } from "fs/promises";
// import { resolve } from "path";
// import { createContext as createVMContext } from "vm";

// import chalk from "chalk";
// import { Configuration, OpenAIApi } from "openai";

// import "reflect-metadata";
// import wikijs from "wikijs";

// import { ExecutionContext } from "./jarvis/execution_context";
// import { JarvisContext } from "./jarvis/jarvis_context";
// import { CodeModule } from "./modules/code_module";
// import { EMBEDDINGS } from "./modules/embeddings";
// import { EmbeddingsManager } from "./modules/embeddings_manager";
// import { FileSystemModule } from "./modules/fs_module";
// import { NetworkModule } from "./modules/network_module";
// import { TextModule } from "./modules/text_module";
// import { WikipediaModule } from "./modules/wikipedia_module";
// // import { getVirtualModule } from "./virtual_env/decorators";
// // import { FileSystemVirtualModule } from "./virtual_env/modules/fs_virtual_module";
// // import { NetworkVirtualModule } from "./virtual_env/modules/network_virtual_module";
// // import { VirtualEnvContext } from "./virtual_env/virtual_env_context";

// process.on("exit", () => {
//   console.log("Process exited");
// });

// process.on("uncaughtException", (err) => {
//   console.log("Caught exception: " + err);
//   process.exit(1);
// });

// process.on("unhandledRejection", (reason, p) => {
//   console.log("Unhandled Rejection at: Promise ", p, " reason: ", reason);
//   process.exit(1);
// });

// const main = async (): Promise<void> => {
//   const envPath = resolve(".venv");
//   const openAIClient = new OpenAIApi(
//     new Configuration({
//       apiKey: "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",
//     }),
//   );

//   const fs = new FileSystemModule({ envPath });
//   const network = new NetworkModule(fs);
//   const wikipedia = new WikipediaModule();
//   const text = new TextModule(openAIClient);
//   const code = new CodeModule(openAIClient);

//   const executionCtx = new ExecutionContext({
//     getAPIDelegate: () => ({
//       ctx: {
//         fs,
//         network,
//         wikipedia,
//         text,
//         code,
//       },
//       console,
//     }),
//   });

//   const embeddingsManager = new EmbeddingsManager(
//     { cache: resolve(".embeddings_cache.json") },
//     openAIClient,
//   );
//   await embeddingsManager.init();

//   // let wikipediaPage: any = await wikipedia.page("Chromium Web Browser Engine");
//   // if (!wikipediaPage) {
//   //   wikipediaPage = await wikipedia.search("Chromium Web Browser Engine");
//   //   if (!wikipediaPage) {
//   //     throw new Error("Wikipedia page not found");
//   //   }
//   // }
//   // const summary = await text.summarize(wikipediaPage.content, 1000);
//   // console.log(summary);

//   const rootCtx = await JarvisContext.build(
//     //`Jarvis, find an article on wikipedia about chromium web browser engine, summarize it using text.summarize api in 1000 words and save it to file called "chromium.txt"`,
//     `Jarvis, what's 2+2?`,
//     { embeddingsManager, executionCtx, openAIClient },
//   );

//   const ctx = await rootCtx.run(8, "full");

//   const nodes = ctx.getNodesToTop().reverse();

//   await writeFile(
//     resolve(".tree.json"),
//     JSON.stringify(
//       nodes.map((r) => ({
//         options: {
//           ...r.options,
//           parentCtx: undefined,
//         },
//         res: r.executionResult,
//       })),
//       null,
//       2,
//     ),
//     "utf-8",
//   );

//   ctx.print();

//   // const jarvis = new JarvisModel(
//   //   {},
//   //   executionCtx,
//   //   openAIClient,
//   //   embeddingManager,
//   // );

//   // // `Jarvis, I want you to write "hello world" into file named "cipa.txt"`,
//   // // `Jarvis, find a wikipedia article about web browser bot prevention, summarize it to a table and save it to file called botd.txt`,
//   // // `Jarvis, can estimate time complexity of code from url "https://pastebin.com/raw/247UB0yp" ?`,
//   // // `Jarvis, can you make a sql query that selects all the users from the database?`,
//   // const rootCtx = await jarvis
//   //   .createContext()
//   //   .withInput(
//   //     `Jarvis, find an article on wikipedia about chromium web browser engine and summarize it in 1000 words`,
//   //   );

//   // const lastCtx = await jarvis.forward(rootCtx);

//   // lastCtx.print();

//   // const inputEmbedding = await embeddingManager.create(`Create a new file`);

//   // console.log(await embeddingManager.selectBest(inputEmbedding));

//   //   const prompt = await buildPrompt(`
//   //   Fetch an url at https://www.google.com and save it to a file called "google.html"
//   // `);

//   //   console.log(prompt);

//   //   await writeFile(resolve(".prompt.txt"), prompt, "utf-8");

//   //   executionCtx.run(
//   //     `
//   //   const fs = ctx.fs;
//   //   const wikipedia = ctx.wikipedia;

//   //     const pageTitle = (await wikipedia.search("boty przeglądarki"))[0];
//   //     const page = await wikipedia.page(pageTitle, "markdown");
//   //     const summary = await ctx.textAnalysis.summarizationTable(page.content);
//   //     await fs.writeFile("botd.txt", summary);
//   // `,
//   //     true,
//   //   );

//   // const jarvisContext = new JarvisContext({}, executionCtx, openAIClient);

//   // const artifact = await jarvisContext.run(
//   //   // `Jarvis, I want you to write "hello world" into file named "cipa.txt"`,
//   //   // `Jarvis, find a wikipedia article about web browser bot prevention, summarize it to a table and save it to file called botd.txt`,
//   //   // `Jarvis, can estimate time complexity of code from url "https://pastebin.com/raw/247UB0yp" ?`,
//   //   // `Jarvis, can you make a sql query that selects all the users from the database?`,
//   //   `Jarvis, znajdź informacje na wikipedii o chromium. następnie przetłumacz ten artykuł używająć modułu openai z angielskiego na polski`,
//   // );

//   // artifact.print();

//   // const searchIter = wikipedia.search(
//   //   "virtual machine detection using javascript",
//   // );
//   // const pageTitle = await searchIter.next().then((r) => r.value);
//   // const page = await wikipedia.page(pageTitle);

//   // const summary = await textAnalysis.summarize(page!.content, 1000);

//   // await fs.writeFile("vm_detection.txt", summary);

//   // const prompt = await buildPrompt(
//   //   `Jarvis. I want you to find an article in wikipedia about virtual machine detection using javascript, summarize it in 1000 words and save it to a file called "vm_detection.txt".`,
//   // );

//   // console.log(prompt);

//   // await writeFile(resolve(".prompt.txt"), prompt, "utf-8");

//   // const iter = wikipedia.search("python");
//   // const res = await iter.next();
//   // console.log(res.value);

//   // const searchIterator = await wikipedia.search("python");
//   // const titles = await searchIterator.next();
//   // const page = await wikipedia.page(titles[0]);

//   // const res = await wikipediaModule.searchByCategory("Language software");
//   // const page = await wikipediaModule.page("Exercise");

//   // console.log(page);
//   // console.log(page.rawContent);
//   // const res = await wikipediaModule.search("python");
//   // console.log(res);
//   // for await (const res of wikipediaModule.searchTitles("python")) {
//   //   // console.log(res);
//   //   console.log(res);
//   //   break;
//   //   // if (i++ > 2) {
//   //   //   return;
//   //   // }
//   // }
//   // const res = await wikiClient.search("Google Search");

//   // console.log(res);

//   // await networkModule.download(
//   //   "https://nodejs.org/api/path.html#pathdirnamepath",
//   //   "aha.html",
//   // );

//   // const fsModule = new FileSystemVirtualModule();
//   // const ctx = new VirtualEnvContext([fsModule]);
//   // const prompt = ctx.buildPrompt("xd");
//   // console.log(prompt);
//   // const xd = getVirtualModule(fsModule);
//   // const ctx = new VirtualEnvContext({
//   //   fs: fsModule,
//   //   network: networkModule,
//   // });
//   // const metadata = getVirtualMethodMetadata(fsModule, "readFile");
//   // const prompt = buildPromptFromVirtualMethod(metadata);
//   // console.log(prompt);
//   // const fsModule = new FileSystemVirtualModule();
//   // const fn = fsModule.readFile;
//   // console.log(Reflect.getMetadata("options", fsModule, "readFile"));
//   // console.log(Reflect.getMetadata("design:type", fsModule, "readFile"));
//   // console.log(Reflect.getMetadata("design:paramtypes", fsModule, "readFile"));
//   // console.log(Reflect.getMetadata("design:returntype", fsModule, "readFile"));
//   // const googleModule = new GoogleVirtualModule();
//   // const networkModule = new NetworkVirtualModule();
//   // // console.log(googleModule.buildPrompt());
//   // const env = new VirtualEnv([googleModule, networkModule]);
//   // const prompt = env.buildPrompt(
//   //   `jarvis, can you fetch the content of url https://pastebin.com/pAqHB264 which contains a number, then multiply that number by 2?`,
//   // );
//   // console.log(prompt);
//   // const res = await env.run(`xd()`);
//   // console.log(res);
// };

// main();
