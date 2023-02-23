export interface Modules {
  fs: FileSystemModule;
  network: NetworkModule;
  wikipedia: WikipediaModule;
  openAI: OpenAIModule;
  text: TextModule;
  code: CodeModule;
}

export type FileSystemFileEncoding = "utf-8" | "ascii" | "binary";

export class PathDoesNotExistError extends Error {
  constructor(path: string) {
    super(`Path does not exist: ${path}`);
  }
}

export class PathAlreadyExistsError extends Error {
  constructor(path: string) {
    super(`Path already exists: ${path}`);
  }
}

export class PathNotDictionaryError extends Error {
  constructor(path: string) {
    super(`Path is not a dictionary: ${path}`);
  }
}

export class PathNotFileError extends Error {
  constructor(path: string) {
    super(`Path is not a file: ${path}`);
  }
}

export interface FileSystemModule {
  readonly path: FileSystemPathModule;

  /**
   * Reads a file.
   * Throws `PathDoesNotExistError`
   * Throws `PathNotFileError` if path exists and is a directory.
   * @param encoding Defaults to "utf-8".
   */
  readFile: (
    path: string,
    encoding?: FileSystemFileEncoding,
  ) => Promise<string | Buffer>;

  /**
   * Writes a file.
   * @param encoding Defaults to "utf-8".
   */
  writeFile(
    path: string,
    data: string | Buffer,
    encoding?: FileSystemFileEncoding,
  ): Promise<void>;

  /**
   * Deletes a file at a given path.
   * Throws `PathDoesNotExistError`, `PathNotFileError`
   */
  deleteFile(path: string): Promise<void>;

  /**
   * Deletes a file or directory at a given path.
   * Throws `PathDoesNotExistError`
   */
  delete(path: string): Promise<void>;

  /**
   * Creates a directory and all of its parents at a given path.
   * Throws `PathAlreadyExistsError`, `PathNotDictionaryError`
   */
  createDir(path: string): Promise<void>;

  /**
   * Deletes a directory at a given path with all its contents.
   * Throws `PathDoesNotExistError`, `PathNotDictionaryError`
   */
  deleteDir(path: string): Promise<void>;

  /**
   * Returns a list of filenames in a directory at a given path.
   * Throws `PathDoesNotExistError`, `PathNotDictionaryError`
   */
  readDir(path: string): Promise<string[]>;

  /**
   * Checks if a directory at a given path is empty.
   * Throws `PathDoesNotExistError`, `PathNotDictionaryError`
   */
  isDirEmpty(path: string): Promise<boolean>;

  /**
   * Checks if a file or a directory at a given path exists.
   */
  exists(path: string): Promise<boolean>;

  /**
   * @returns true if the path is a file, false if it is a directory.
   */
  isFile(path: string): Promise<boolean>;

  /**
   * Copies a file or directory from a given source path to a given destination path.
   * Example: copy("src_dir/a.txt", "dest_dir/b.txt")
   * Throws `PathDoesNotExistError` if the `srcPath` does not exist
   * Throws `PathNotFileError` if srcPath is a file, and dest path is a dictionary
   * Throws `PathNotDictionaryError` if srcPath is a dictionary, and dest path is a file
   */
  copy(srcPath: string, destPath: string): Promise<void>;

  /**
   * Moves a file or directory from a given source path to a given destination path.
   * Example: move("src_dir/a.txt", "dest_dir/b.txt")
   * Throws `PathDoesNotExistError` if the `srcPath` does not exist
   * Throws `PathNotFileError` if srcPath is a file, and dest path is a dictionary
   * Throws `PathNotDictionaryError` if srcPath is a dictionary, and dest path is a file
   */
  move(srcPath: string, destPath: string): Promise<void>;
  /**
   * Ensures directory exists. If provided path is a file, then all parent directories of the file are ensured to exist.
   * Throws `PathNotFileError` if path is a file, and parent dir is a file
   * Throws `PathNotDictionaryError` if path is a dictionary, and parent dir is a file
   */
  ensureDir(path: string): Promise<void>;
}

export interface FileSystemPathModule {
  /**
   * Joins the given paths.
   */
  join(...paths: string[]): string;
  /**
   * Extracts the directory name from a path.
   */
  dirname(path: string): string;
  /**
   * Extracts the file name from a path.
   */
  basename(path: string): string;
  /**
   * Return the extension of the path, from the last '.' to end of string in the last portion of the path. If there is no '.' in the last portion of the path or the first character of it is '.', then it returns an empty string.
   */
  extname(path: string): string;
}

export interface NetworkFetchOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  headers?: Record<string, any>;
}

export interface NetworkFetchResponse {
  status: number;
  data: string;
}

export interface NetworkModule {
  /**
   * Sends a network request to the given URL and options and returns the response.
   * @param options Defaults to { method: "GET" }
   */
  fetch(
    url: string,
    options?: NetworkFetchOptions,
  ): Promise<NetworkFetchResponse>;
  /**
   * Downloads a file from the given URL and saves it to the given path.
   * Automatically ensures parent dir exist.
   */
  download(url: string, path: string): Promise<void>;
}

export interface WikipediaPage {
  id: number;
  title: string;
  language: string;
  url: string;
  updatedAt: Date;
  content: string;
}

export type WikipediaPageContentFormat = "html" | "markdown";

export interface WikipediaModule {
  /**
   * Returns an async generator that yields page titles.
   * @param query Must be in English.
   * @param maxItems Defaults to 1.
   * @returns List of page titles in English. Can be empty.
   */
  search(query: string, maxItems?: number): Promise<string[]>;
  /**
   * Returns a list of page titles.
   * @param category Must be in English.
   * @returns List of page titles in English.
   */
  searchByCategory(category: string): Promise<string[]>;
  /**
   * Finds a page based on the given title.
   * @param pageTitle Must be in English.
   * @param contentFormat Defaults to "markdown".
   * @returns A page in English or undefined if not found.
   */
  page(
    pageTitle: string,
    contentFormat?: WikipediaPageContentFormat,
  ): Promise<WikipediaPage | undefined>;
}

export interface OpenAIModule {
  /**
   * Calls GPT-3 with the given prompt and returns the response.
   * Useful for answering questions, generating text, etc.
   */
  gpt3(prompt: string): Promise<string>;
}

export interface TextModule {
  /**
   * Summarizes the given text.
   * Text longer than 4000 characters will be truncated.
   * @param maxTokens Defaults to 512.
   */
  summarize(text: string, maxTokens?: number): Promise<string>;
  /**
   * Translates difficult text into simpler concepts.
   * Text longer than 4000 characters will be truncated.
   * @param maxTokens Defaults to 512.
   */
  explain(text: string, maxTokens?: number): Promise<string>;
  /**
   * Summarizes the given unstructered text by creating a table.
   * Text longer than 4000 characters will be truncated.
   * @param maxTokens Defaults to 512.
   */
  summarizeToTable(text: string, maxTokens?: number): Promise<string>;
  /**
   * Extracts keywords from the given text.
   * Text longer than 4000 characters will be truncated.
   * @param maxTokens Defaults to 512.
   */
  extractKeywords(text: string, maxTokens?: number): Promise<string>;
  /**
   * Corrects sentences.
   * Text longer than 4000 characters will be truncated.
   * @param language Defaults to "english".
   * @param maxTokens Defaults to 512.
   */
  correctSentence(
    text: string,
    language?: string,
    maxTokens?: number,
  ): Promise<string>;
}

export interface CodeModule {
  /**
   * Explains the given code.
   * Code longer than 4000 characters will be truncated.
   * @param maxTokens Defaults to 512.
   */
  explain(code: string, maxTokens?: number): Promise<string>;
  /**
   * Explains code time complexity.
   * Code longer than 4000 characters will be truncated.
   * @param maxTokens Defaults to 512.
   */
  estimateTimeComplexity(code: string, maxTokens?: number): Promise<string>;
  /**
   * Generates SQL from a given text.
   * Text longer than 4000 characters will be truncated.
   * @param maxTokens Defaults to 512.
   */
  generateSQL(text: string): Promise<string>;
  /**
   * Translate text into programmatic commands.
   * Text longer than 4000 characters will be truncated.
   */
  commandFromText(text: string): Promise<string>;
}
