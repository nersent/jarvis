export const EMBEDDINGS: string[] = [
  // FILESYSTEM
  `
ctx.fs.readFile(path: string, encoding?: "utf-8" | "binary" = "utf-8") => Promise<string | Buffer>;
`,
  `
ctx.fs.writeFile(path: string, data: string | Buffer, encoding?: "utf-8" | "binary" = "utf-8") => Promise<void>;
`,
  `
ctx.fs.deleteFile(path: string) => Promise<void>;
`,
  `
ctx.fs.deleteDir(path: string) => Promise<void>;
`,
  `
ctx.fs.delete(path: string) => Promise<void>;
Description: Deletes a file or directory at a given path.
`,
  `
ctx.fs.createDir(path: string) => Promise<void>;
Description: Creates a directory and all of its parents.
`,
  `
ctx.fs.readDir(path: string) => Promise<string[]>
Description: Returns a list of file names
`,
  `
ctx.fs.isDirEmpty(path: string) => Promise<boolean>
`,
  `
ctx.fs.exists(path: string) => Promise<boolean>
Description: Checks if path exists.
`,
  `
ctx.fs.isFile(path: string) => Promise<boolean>
Description: Checks if path is a file.
`,
  `
ctx.fs.copy(src: string, dest: string) => Promise<void>
Description: Copies a file or directory to a new location.
`,
  `
ctx.fs.move(src: string, dest: string) => Promise<void>
Description: Moves a file or directory to a new location.
`,
  `
ctx.fs.rename(src: string, dest: string) => Promise<void>
Description: Renames a file or directory.
`,
  // FILESYSTEM PATH
  `
ctx.fs.path.join(...paths: string[]) => string
Description: Joins all given path segments together.
`,
  `
ctx.fs.path.basename(path: string) => string
Description: Extracts the file name from a path.
`,
  `
ctx.fs.path.extname(path: string) => string
Description: Return the extension of the path, from the last '.' to end of string in the last portion of the path. If there is no '.' in the last portion of the path or the first character of it is '.', then it returns an empty string.
`,
  `
ctx.fs.path.dirname(path: string) => string
Description: Returns the directory name of a path.
`,
  // NETWORK
  `
interface NetworkFetchOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  headers?: Record<string, any>;
  body?: Record<string, any>;
}

interface NetworkFetchResponse {
  status: number;
  data: string;
}

ctx.network.fetch(url: string, options?: FetchOptions) => Promise<FetchResponse>
Description: Makes a request to the specified url. The default method is GET.

Examples:
1. Make a GET request to "https://example.com"
await ctx.network.fetch("https://example.com"); // { status: 200, data: "..." }
2. Make a POST request to "https://example.com" with headers
await ctx.network.fetch("https://example.com", {
  method: "POST",
});
3. Get the content of url "https://example.com"
const { res } = await ctx.network.fetch("https://example.com");
4. Send a POST request with body { "hello": "world" } and headers { "Content-Type": "application/json" } to "https://example.com"
await ctx.network.fetch("https://example.com", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: { hello: "world" }),
});
`,
  `
ctx.network.download(url: string, path: string) => Promise<void>
description: Downloads a file at the given URL and saves it to the given path.
`,
  // WIKIPEDIA
  `
ctx.wikipedia.search(query: string, limit?: number = 1) => Promise<string[]>
Description: Searches Wikipedia for pages titles in English that match the given query in English.
`,
  `
ctx.wikipedia.searchByCategory(category: string) => Promise<string[]>
Description: Searches Wikipedia for pages titles in English that match the given category name in English.
`,
  `
interface WikipediaPage {
  id: number;
  title: string;
  language: string;
  url: string;
  updatedAt: Date;
  content: string;
}

ctx.wikipedia.page(title: string, contentFormat?: "markdown" | "html" = "markdown") => Promise<WikipediaPage | undefined>
Description: Returns a Wikipedia page based on title in English. If the page doesn't exist, it returns undefined. The content is in markdown format by default. The content is written in English.
`,
  // TEXT
  `
ctx.text.complete(prompt: string, maxTokens?: number = 512) => Promise<string>
Description: Returns the completion of the given prompt using GPT-3, a Language Model from OpenAI.Useful for generating text, answering questions, difficult tasks ect. The prompt may be in any language. The returned text length is the given number of tokens.
Warning: If prompt length is greater than 4000 tokens, it will be truncated.
`,
  `
ctx.text.summarize(text: string, maxTokens?: number = 512) => Promise<string>
Description: Summarizes the given text, that length is the given number of tokens.
Warning: If text length is greater than 4000 tokens, it will be truncated.
`,
  `
ctx.text.table(text: string, maxTokens?: number = 512) => Promise<string>
Description: Parses an unstructured text and converts it into a table format.
Warning: If text length is greater than 4000 tokens, it will be truncated.
`,
  `
ctx.text.explain(text: string, maxTokens?: number = 512) => Promise<string>
Description: Given a difficult text, returns a simplified version of it, that length is the given number of tokens.
Warning: If text length is greater than 4000 tokens, it will be truncated.
`,
  `
ctx.text.keywords(text: string, maxTokens?: number = 512) => Promise<string>
Description: Extracts keywords from the given text. The format is a string of keywords separated by commas, where the total max length is the given number of tokens.
Warning: If text length is greater than 4000 tokens, it will be truncated.
`,
  `
ctx.text.correct(text: string, maxTokens?: number = 512) => Promise<string>
Description: Corrects the given text, where the output text length is the given number of tokens. The input text may be in any language.
Warning: If text length is greater than 4000 tokens, it will be truncated.
`,
  // CODE
  `
ctx.code.explain(code: string, maxTokens?: number = 512) => Promise<string>
Description: Given a code, returns an explanation of it. The result length is the given number of tokens.
Warning: If code length is greater than 4000 tokens, it will be truncated.
`,
  `
ctx.code.complexity(code: string, maxTokens?: number = 64) => Promise<string>
Description: Given a code, returns an estimate of its time complexity. The result length is the given number of tokens.
Warning: If code length is greater than 4000 tokens, it will be truncated.
`,
  `
ctx.code.sql(prompt: string, maxTokens?: number = 64) => Promise<string>
Description: Given a prompt, returns an SQL query. The result length is the given number of tokens.
Warning: If prompt length is greater than 4000 tokens, it will be truncated.
`,
  `
ctx.code.command(prompt: string, maxTokens?: number = 64) => Promise<string>
Description: Given a prompt, returns a command. The result length is the given number of tokens.
Warning: If prompt length is greater than 4000 tokens, it will be truncated.
`,
];
