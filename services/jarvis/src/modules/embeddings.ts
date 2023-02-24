export const EMBEDDINGS: string[] = [
  // FILESYSTEM
  `
ctx.fs.readFile(path: string, encoding?: "utf-8" | "binary" = "utf-8") => Promise<string | Buffer>;
Examples:
1. Read file at path "yo.txt"
await ctx.fs.readFile("yo.txt", "utf-8"); // string
2. Get contents of file "dir1/dir2/file.css"
await ctx.fs.readFile("dir1/dir2/file.css", "utf-8"); // string
3. Load file "dir1/dir2/file.css"
await ctx.fs.readFile("dir1/dir2/file.css", "binary"); // Buffer
`,
  `
ctx.fs.writeFile(path: string, data: string | Buffer, encoding?: "utf-8" | "binary" = "utf-8") => Promise<void>;
Examples:
1. Write "xd" to path "yo.txt"
await ctx.fs.writeFile("yo.txt", "xd", "utf-8")
2. Save "lorem ipsum" to file "dir1/dir2/file.css"
await ctx.fs.writeFile("dir1/dir2/file.css", "lorem ipsum", "utf-8");
`,
  `
ctx.fs.deleteFile(path: string) => Promise<void>;
Examples:
1. Delete file at path "yo.txt"
await ctx.fs.deleteFile("yo.txt");
2. Delete file "dir1/dir2/file.css"
await ctx.fs.deleteFile("dir1/dir2/file.css");
`,
  `
ctx.fs.deleteDir(path: string) => Promise<void>;
Examples:
1. Delete directory at path "yo.txt"
await ctx.fs.deleteDir("yo.txt");
2. Delete folder "dir1/dir2/file.css"
await ctx.fs.deleteDir("dir1/dir2/file.css");
`,
  `
ctx.fs.delete(path: string) => Promise<void>;
Description: Deletes a file or directory at a given path.
Examples:
1. Delete file at path "yo.txt"
await ctx.fs.delete("yo.txt");
2. Delete folder "dir1/dir2/file.css"
await ctx.fs.delete("dir1/dir2/file.css");
3. Delete path "yo.txt"
await ctx.fs.delete("yo.txt");
4. Delete "dir1/dir2/file.css"
await ctx.fs.delete("dir1/dir2/file.css");
5. Delete dir at path "root/txt.yo"
await ctx.fs.delete("root/txt.yo");
`,
  `
ctx.fs.createDir(path: string) => Promise<void>;
Description: Creates a directory and all of its parents.
Examples:
1. Create directory called "x"
await ctx.fs.createDir("x");
2. Create a new folder at "dir1/dir2/dir3"
await ctx.fs.createDir("dir1/dir2/dir3");
`,
  `
ctx.fs.readDir(path: string) => Promise<string[]>
Description: Returns a list of file names
Examples:
1. Get list of files in directory "dir1/dir2"
await ctx.fs.readDir("dir1/dir2"); // ["file1.txt", "file2.txt"]
`,
  `
ctx.fs.isDirEmpty(path: string) => Promise<boolean>
Examples:
1. Check if directory "dir1/dir2" is empty
await ctx.fs.isDirEmpty("dir1/dir2"); // true or false
`,
  `
ctx.fs.exists(path: string) => Promise<boolean>
Description: Checks if path exists.
Examples:
1. Check if file "dir1/dir2/file.txt" exists
await ctx.fs.exists("dir1/dir2/file.txt"); // true or false
2. Check if directory "dir1/dir2" exists
await ctx.fs.exists("dir1/dir2"); // true or false
3. Check if path "dir1/dir2/file.txt" exists
await ctx.fs.exists("dir1/dir2/file.txt"); // true or false
`,
  `
ctx.fs.isFile(path: string) => Promise<boolean>
Description: Checks if path is a file.
Examples:
1. Check if file "dir1/dir2/file.txt" is a file
await ctx.fs.isFile("dir1/dir2/file.txt"); // true
2. Check if directory "dir1/dir2" is a file
await ctx.fs.isFile("dir1/dir2"); // false
3. Check if path "dir1/dir2/file.txt" is a file
await ctx.fs.isFile("dir1/dir2/file.txt"); // true
`,
  `
ctx.fs.copy(src: string, dest: string) => Promise<void>
Description: Copies a file or directory to a new location.
Examples:
1. Copy file "dir1/dir2/file.txt" to "dir1/dir2/file2.txt"
await ctx.fs.copy("dir1/dir2/file.txt", "dir1/dir2/file2.txt");
2. Copy directory "dir1/dir2" to "dir1/dir2/dir3"
await ctx.fs.copy("dir1/dir2", "dir1/dir2/dir3");
`,
  `
ctx.fs.move(src: string, dest: string) => Promise<void>
Description: Moves a file or directory to a new location.
Examples:
1. Move file "dir1/dir2/file.txt" to "dir1/dir2/file2.txt"
await ctx.fs.move("dir1/dir2/file.txt", "dir1/dir2/file2.txt");
2. Move directory "dir1/dir2" to "dir1/dir2/dir3"
await ctx.fs.move("dir1/dir2", "dir1/dir2/dir3");
`,
  `
ctx.fs.rename(src: string, dest: string) => Promise<void>
Description: Renames a file or directory.
Examples:
1. Rename file at path "dir1/dir2/file.txt" to "file2.txt"
await ctx.fs.rename("dir1/dir2/file.txt", "file2.txt");
2. Rename directory at path "dir1/dir2" to "dir3"
await ctx.fs.rename("dir1/dir2", "dir3");
`,
  // FILESYSTEM PATH
  `
ctx.fs.path.join(...paths: string[]) => string
Description: Joins all given path segments together.
Examples:
1. Join "dir1", "dir2", and "file.txt"
ctx.fs.path.join("dir1", "dir2", "file.txt"); // "dir1/dir2/file.txt"
2. Join "dir1", "dir2", "../", dir3, and "file.txt"
ctx.fs.path.join("dir1", "dir2", "../", "dir3", "file.txt"); // "dir1/dir3/file.txt"
`,
  `
ctx.fs.path.basename(path: string) => string
Description: Extracts the file name from a path.
Examples:
1. Get file name from path "dir1/dir2/file.txt"
ctx.fs.path.basename("dir1/dir2/file.txt"); // "file.txt"
2. Get file name from path "dir1/dir2/../xd.rar"
ctx.fs.path.basename("dir1/dir2/../xd.rar"); // "xd.rar"
3. Get basename from path "a/../b/c/../d/aha.exe"
ctx.fs.path.basename("a/../b/c/../d/aha.exe"); // "aha.exe"
`,
  `
ctx.fs.path.extname(path: string) => string
Description: Return the extension of the path, from the last '.' to end of string in the last portion of the path. If there is no '.' in the last portion of the path or the first character of it is '.', then it returns an empty string.
Examples:
1. Get extension from path "dir1/dir2/file.txt"
ctx.fs.path.extname("dir1/dir2/file.txt"); // ".txt"
2. Get extension from path "dir1/dir2/../xd.rar"
ctx.fs.path.extname("dir1/dir2/../xd.rar"); // ".rar"
`,
  `
ctx.fs.path.dirname(path: string) => string
Description: Returns the directory name of a path.
Examples:
1. Get directory name from path "dir1/dir2/file.txt"
ctx.fs.path.dirname("dir1/dir2/file.txt"); // "dir1/dir2"
2. Get directory name from path "dir1/dir2/../xd.rar"
ctx.fs.path.dirname("dir1/dir2/../xd.rar"); // "dir1"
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
Examples:
1. Download file from "https://example.com/file.txt" and save it to "dir1/dir2/file.txt"
await ctx.network.download("https://example.com/file.txt", "dir1/dir2/file.txt");
`,
  // WIKIPEDIA
  `
ctx.wikipedia.search(query: string, limit?: number = 1) => Promise<string[]>
Description: Searches Wikipedia for pages titles in English that match the given query in English.
Examples:
1. Search wikipedia for "hello world" and get the first result
await ctx.wikipedia.search("hello world"); // ["Hello world"]
`,
  `
ctx.wikipedia.searchByCategory(category: string) => Promise<string[]>
Description: Searches Wikipedia for pages titles in English that match the given category name in English.
Examples:
1. Search wikipedia for category "language"
await ctx.wikipedia.searchByCategory("language"); // ["English language", "Spanish language", ...]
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
Examples:
1. Get wikipedia page for "world"
const page = await ctx.wikipedia.page("world"); // { id: 123, title: "World", language: "en", url: "https://en.wikipedia.org/wiki/World", updatedAt: Date, content: "..." }
// page may be undefined, so if it doesn't exists you can search for a different title
`,
  // TEXT
  `
ctx.text.complete(prompt: string, maxTokens?: number = 512) => Promise<string>
Description: Returns the completion of the given prompt using GPT-3, a Language Model from OpenAI.Useful for generating text, answering questions, difficult tasks ect. The prompt may be in any language. The returned text length is the given number of tokens.
Warning: If prompt length is greater than 4000 chars, it will be truncated.
Examples:
1. Answer the question "Highest mountain in the world: "
await ctx.text.complete("Highest mountain in the world: "); // "Mount Everest"
2. Generate a poem starting with "The sun is "
await ctx.text.complete("The sun is "); // "The sun is a star ...
`,
  `
ctx.text.summarize(text: string, maxTokens?: number = 512) => Promise<string>
Description: Summarizes the given text, that length is the given number of tokens.
Warning: If text length is greater than 4000 chars, it will be truncated.
Examples:
1. Summarize the text "lorem ipsum dolor sit amet" to 2 tokens
await ctx.text.summarize("lorem ipsum dolor sit amet", 2); // string
`,
  `
ctx.text.table(text: string, maxTokens?: number = 512) => Promise<string>
Description: Parses an unstructured text and converts it into a table format.
Warning: If text length is greater than 4000 chars, it will be truncated.
Examples:
1. Parse text "lorem ipsum dolor sit amet" to a table
await ctx.text.table("lorem ipsum dolor sit amet"); // string
2. Format text "lorem ipsum dolor sit amet" as a table
await ctx.text.table("lorem ipsum dolor sit amet"); // string
`,
  `
ctx.text.explain(text: string, maxTokens?: number = 512) => Promise<string>
Description: Given a difficult text, returns a simplified version of it, that length is the given number of tokens.
Warning: If text length is greater than 4000 chars, it will be truncated.
Examples:
1. Explain what Long Short Term Memory is
await ctx.text.explain("Long Short Term Memory"); // string
`,
  `
ctx.text.keywords(text: string, maxTokens?: number = 512) => Promise<string>
Description: Extracts keywords from the given text. The format is a string of keywords separated by commas, where the total max length is the given number of tokens.
Warning: If text length is greater than 4000 chars, it will be truncated.
Examples:
1. Extract keywords from "LSTM is really cool"
await ctx.text.keywords("LSTM is really cool"); // string
`,
  `
ctx.text.correct(text: string, maxTokens?: number = 512) => Promise<string>
Description: Corrects the given text, where the output text length is the given number of tokens. The input text may be in any language.
Warning: If text length is greater than 4000 chars, it will be truncated.
Examples:
1. Correct the text "really cool LSTM is"
await ctx.text.keywords("really cool LSTM is"); // "LSTM is really cool"
2. Correct the text "jest zupa dobra"
await ctx.text.keywords("jest zupa dobra"); // "zupa jest dobra"
`,
  // CODE
  `
ctx.code.explain(code: string, maxTokens?: number = 512) => Promise<string>
Description: Given a code, returns an explanation of it. The result length is the given number of tokens.
Warning: If code length is greater than 4000 chars, it will be truncated.
Examples:
1. Explain the code "console.log"
await ctx.code.explain("console.log"); // string
2. What code "const xd = 1" does?
await ctx.code.explain("const xd = 1"); // string
`,
  `
ctx.code.complexity(code: string, maxTokens?: number = 64) => Promise<string>
Description: Given a code, returns an estimate of its time complexity. The result length is the given number of tokens.
Warning: If code length is greater than 4000 chars, it will be truncated.
Examples:
1. What's the time complexity of code "console.log"
await ctx.code.complexity("console.log"); // string, e.g. "O(1)"
`,
  `
ctx.code.sql(prompt: string, maxTokens?: number = 64) => Promise<string>
Description: Given a prompt, returns an SQL query. The result length is the given number of tokens.
Warning: If prompt length is greater than 4000 chars, it will be truncated.
Examples:
1. Generate an sql query, where you select all users from the database
await ctx.code.sql("select all users from database"); // string, e.g. "SELECT * FROM users"
`,
  `
ctx.code.command(prompt: string, maxTokens?: number = 64) => Promise<string>
Description: Given a prompt, returns a command. The result length is the given number of tokens.
Warning: If prompt length is greater than 4000 chars, it will be truncated.
Examples:
1. Generate a command to view all files with size
await ctx.code.command("view all files with size"); // string, e.g. "ls -lh"
2. Generate a windows command to view environment variables
await ctx.code.command("view environment variables on windows in powershell"); // string, e.g. "$env:PATH"
`,
];
