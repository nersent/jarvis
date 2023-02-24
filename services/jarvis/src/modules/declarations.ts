export interface Modules {
  fs: FileSystemModule;
  network: NetworkModule;
  wikipedia: WikipediaModule;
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

  readFile: (
    path: string,
    encoding?: FileSystemFileEncoding,
  ) => Promise<string | Buffer>;
  writeFile(
    path: string,
    data: string | Buffer,
    encoding?: FileSystemFileEncoding,
  ): Promise<void>;
  deleteFile(path: string): Promise<void>;
  delete(path: string): Promise<void>;
  createDir(path: string): Promise<void>;
  deleteDir(path: string): Promise<void>;
  readDir(path: string): Promise<string[]>;
  isDirEmpty(path: string): Promise<boolean>;
  exists(path: string): Promise<boolean>;
  isFile(path: string): Promise<boolean>;
  copy(srcPath: string, destPath: string): Promise<void>;
  move(srcPath: string, destPath: string): Promise<void>;
  ensureDir(path: string): Promise<void>;
}

export interface FileSystemPathModule {
  join(...paths: string[]): string;
  dirname(path: string): string;
  basename(path: string): string;
  extname(path: string): string;
}

export interface NetworkFetchOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  headers?: Record<string, any>;
  body?: Record<string, any>;
}

export interface NetworkFetchResponse {
  status: number;
  data: string;
}

export interface NetworkModule {
  fetch(
    url: string,
    options?: NetworkFetchOptions,
  ): Promise<NetworkFetchResponse>;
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
  search(query: string, limit?: number): Promise<string[]>;
  searchByCategory(category: string): Promise<string[]>;
  page(
    pageTitle: string,
    contentFormat?: WikipediaPageContentFormat,
  ): Promise<WikipediaPage | undefined>;
}

export interface TextModule {
  complete(prompt: string): Promise<string>;
  summarize(text: string, maxTokens?: number): Promise<string>;
  explain(text: string, maxTokens?: number): Promise<string>;
  table(text: string, maxTokens?: number): Promise<string>;
  keywords(text: string, maxTokens?: number): Promise<string>;
  correct(text: string, maxTokens?: number): Promise<string>;
}

export interface CodeModule {
  explain(code: string, maxTokens?: number): Promise<string>;
  complexity(code: string, maxTokens?: number): Promise<string>;
  sql(text: string, maxTokens?: number): Promise<string>;
  command(text: string, maxTokens?: number): Promise<string>;
}
