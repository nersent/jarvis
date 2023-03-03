import {
  readFile,
  writeFile,
  stat,
  unlink,
  mkdir,
  readdir,
  copyFile,
} from "fs/promises";
import { basename, dirname, extname, join, resolve } from "path";

import { pathExists, rimraf } from "@common/node";

import {
  FileSystemFileEncoding,
  FileSystemModule as IFileSystemModule,
  FileSystemPathModule as IFileSystemPathModule,
  PathAlreadyExistsError,
  PathDoesNotExistError,
  PathNotDictionaryError,
  PathNotFileError,
} from "./declarations";

export interface FileSystemModuleOptions {
  envPath: string;
}

export class FileSystemModule implements IFileSystemModule {
  public readonly path: FileSystemPathModule;

  constructor(protected readonly options: FileSystemModuleOptions) {
    this.path = new FileSystemPathModule(options);
  }

  protected async assertPathExists(path: string): Promise<void> {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    const exists = await this.exists(path);
    if (!exists) {
      throw new PathDoesNotExistError(path);
    }
  }

  protected async assertPathDoesNotExist(path: string): Promise<void> {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    const exists = await this.exists(path);
    if (exists) {
      throw new PathAlreadyExistsError(path);
    }
  }

  protected async assertPathIsFile(path: string): Promise<void> {
    const stats = await stat(path);
    if (!stats.isFile()) {
      throw new PathNotFileError(path);
    }
  }

  protected async assertPathIsDir(path: string): Promise<void> {
    const stats = await stat(path);
    if (stats.isFile()) {
      throw new PathNotDictionaryError(path);
    }
  }

  public async readFile(
    path: string,
    encoding: FileSystemFileEncoding = "utf-8",
  ): Promise<string | Buffer> {
    path = this.path.escape(path);
    await this.assertPathExists(path);
    await this.assertPathIsFile(path);
    return readFile(path, encoding);
  }

  public async writeFile(
    path: string,
    data: string | Buffer,
    encoding: FileSystemFileEncoding = "utf-8",
  ): Promise<void> {
    path = this.path.escape(path);
    await this.ensureDir(path);
    await writeFile(path, data, encoding);
  }

  public async deleteFile(path: string): Promise<void> {
    path = this.path.escape(path);
    await this.assertPathExists(path);
    await this.assertPathIsFile(path);
    await unlink(path);
  }

  public async delete(path: string): Promise<void> {
    path = this.path.escape(path);
    await this.assertPathExists(path);
    await rimraf(path);
  }

  public async createDir(path: string): Promise<void> {
    path = this.path.escape(path);
    if (await this.exists(path)) {
      await this.assertPathIsDir(path);
    }
    await mkdir(path, { recursive: true });
  }

  public async deleteDir(path: string): Promise<void> {
    path = this.path.escape(path);
    if (await this.exists(path)) {
      await this.assertPathIsDir(path);
    }
    await rimraf(path);
  }

  public async readDir(path: string): Promise<string[]> {
    path = this.path.escape(path);
    await this.assertPathDoesNotExist(path);
    await this.assertPathIsDir(path);
    return await readdir(path);
  }

  public async isDirEmpty(path: string): Promise<boolean> {
    path = this.path.escape(path);
    await this.assertPathExists(path);
    await this.assertPathIsDir(path);
    const files = await this.readDir(path);
    return files.length === 0;
  }

  public async exists(path: string): Promise<boolean> {
    path = this.path.escape(path);
    return await pathExists(path);
  }

  public async isFile(path: string): Promise<boolean> {
    path = this.path.escape(path);
    await this.assertPathExists(path);
    const stats = await stat(path);
    return stats.isFile();
  }

  public async copy(srcPath: string, destPath: string): Promise<void> {
    srcPath = this.path.escape(srcPath);
    destPath = this.path.escape(destPath);

    await this.assertPathExists(srcPath);
    await this.ensureDir(destPath);

    if (await this.isFile(srcPath)) {
      await this.assertPathIsDir(destPath);
    } else {
      await this.assertPathIsDir(destPath);
    }

    await copyFile(srcPath, destPath);
  }

  public async move(srcPath: string, destPath: string): Promise<void> {
    srcPath = this.path.escape(srcPath);
    destPath = this.path.escape(destPath);

    await this.assertPathExists(srcPath);
    await this.ensureDir(destPath);

    if (await this.isFile(srcPath)) {
      await this.assertPathIsDir(destPath);
    } else {
      await this.assertPathIsDir(destPath);
    }

    await copyFile(srcPath, destPath);
    await this.deleteFile(srcPath);
  }

  public async ensureDir(path: string): Promise<void> {
    path = this.path.escape(path);

    await this.createDir(this.path.dirname(path));
  }
}

export interface FileSystemPathModuleOptions {
  envPath: string;
}

export class FileSystemPathModule implements IFileSystemPathModule {
  constructor(protected readonly options: FileSystemPathModuleOptions) {}

  public escape(path: string): string {
    return resolve(this.options.envPath, path);
  }

  public join(...paths: string[]): string {
    return this.escape(join(...paths));
  }

  public dirname(path: string): string {
    return dirname(path);
  }

  public basename(path: string): string {
    return basename(path);
  }

  public extname(path: string): string {
    return extname(path);
  }
}
