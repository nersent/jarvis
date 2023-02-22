import { existsSync, mkdirSync, read, readSync, unlinkSync } from "fs";
import {
  copyFile,
  mkdir,
  readdir,
  readFile,
  stat,
  unlink,
  utimes,
  writeFile,
} from "fs/promises";
import {
  basename,
  dirname,
  extname,
  isAbsolute,
  normalize,
  relative,
  resolve,
} from "path";

import rf from "rimraf";

import { makeId } from "./string";

export type Offset = any;

export const pathExists = async (path: string): Promise<boolean> => {
  try {
    await stat(path);
  } catch (err) {
    return false;
  }

  return true;
};

export const removeFile = async (path: string): Promise<void> => {
  try {
    await unlink(path);
  } catch (err) {
    if ((err as any)?.code !== "ENOENT") {
      throw err;
    }
  }
};

export const ensureDir = async (...paths: string[]): Promise<void> => {
  await Promise.all(
    paths.map(async (path) => {
      if (!(await pathExists(path))) {
        await mkdir(path, { recursive: true });
      }
    }),
  );
};

export const ensureDirSync = (...paths: string[]): void => {
  for (const path of paths) {
    if (!existsSync(path)) {
      mkdirSync(path, { recursive: true });
    }
  }
};

export const getFileMtime = async (filePath: string): Promise<Date> => {
  const { mtime } = await stat(filePath);
  return mtime;
};

export const setFileMtime = (
  path: string,
  mtime: Date | number,
): Promise<void> => {
  return utimes(path, mtime, mtime);
};

export const removeIfExistsSync = (path: string): void => {
  try {
    unlinkSync(path);
  } catch (e) {
    /* empty */
  }
};

export const prettyPath = (path: string): string => {
  return normalize(path).startsWith(process.cwd())
    ? relative(process.cwd(), path)
    : path;
};

export const ensureFile = async (dst: string, src: string): Promise<void> => {
  if (!(await pathExists(dst))) {
    await copyFile(src, dst);
  }
};

export const getUniqueFilename = (filename: string): string => {
  return makeId(16) + extname(filename);
};

export const removeExtension = (filename: string): string => {
  return filename.split(".").slice(0, -1).join(".");
};

export const replaceExtension = (path: string, newExt: string): string => {
  return dirname(path) + removeExtension(basename(path)) + newExt;
};

export const getFileSize = (path: string): Promise<number> => {
  return stat(path).then((r) => r.size);
};

export const clearDirectory = async (path: string): Promise<void> => {
  const files = await readdir(path);

  await Promise.all(
    files.map(async (file) => await unlink(resolve(path, file))),
  );
};

export const readJson = async <T>(path: string): Promise<T> => {
  return await readFile(path, "utf8").then((r) => JSON.parse(r));
};

export const writeJson = async <T>(
  path: string,
  data: T,
  formatted = false,
): Promise<void> => {
  await writeFile(
    path,
    formatted ? JSON.stringify(data, null, 2) : JSON.stringify(data),
    "utf8",
  );
};

export const rimraf = (path: string): Promise<void> => {
  return new Promise<void>((resolve, reject) => {
    rf(path, (e: any) => {
      if (e) {
        reject(e);
        return;
      }
      resolve();
    });
  });
};

export const rimrafIfExists = async (path: string): Promise<void> => {
  if (await pathExists(path)) {
    await rimraf(path);
  }
};

export const isPathValid = (path: string): boolean => {
  const split = path.split("/");

  for (let i = isAbsolute(path) ? 1 : 0; i < split.length; i++) {
    if (split[i].match(/[:<>"|?*]/g)) {
      return false;
    }
  }

  return true;
};

export const ensureWriteFile = async (
  path: string,
  content: string | Buffer,
): Promise<void> => {
  await ensureDir(dirname(path));
  return await writeFile(path, content);
};

export const resolveCheck = async (...paths: string[]): Promise<string> => {
  const path = resolve(...paths);
  if (!(await pathExists(path))) {
    throw new Error(`Path ${path} does not exist`);
  }
  return path;
};

export const readChunk = async (
  fd: number,
  offset: number | Offset,
  length: number,
): Promise<{ buffer: Buffer; bytesRead: number }> => {
  const o = typeof offset === "number" ? { value: offset } : offset;
  return new Promise((resolve, reject) => {
    const buffer = Buffer.alloc(length);
    read(fd, buffer, 0, length, o.value, (err, bytesRead, buffer) => {
      o.value += bytesRead;
      if (err) {
        reject(err);
        return;
      }
      resolve({ buffer, bytesRead });
    });
  });
};

export const readChunkSync = (
  fd: number,
  offset: number,
  length: number,
): Buffer => {
  const buffer = Buffer.alloc(length);
  readSync(fd, buffer, 0, length, offset);
  return buffer;
};

export const readChunkCb = (
  fd: number,
  offset: number | Offset,
  length: number,
  callback: (buffer: Buffer) => void,
): void => {
  const o = typeof offset === "number" ? { value: offset } : offset;
  const buffer = Buffer.alloc(length);
  read(fd, buffer, 0, length, o.value, (err, bytesRead, buffer) => {
    o.value += bytesRead;
    if (err) {
      throw err;
    }
    callback(buffer);
  });
};

// Reads through the file until it finds a null byte
export const readUntilNull = async (
  fd: number,
  offset: number | Offset,
): Promise<Buffer> => {
  const o = typeof offset === "number" ? { value: offset } : offset;
  let readOffset = o.value;
  // eslint-disable-next-line no-async-promise-executor
  return new Promise(async (resolve, reject) => {
    const bufLength = 128;
    let buffer = Buffer.alloc(0);

    // eslint-disable-next-line no-constant-condition
    while (true) {
      const chunk = await readChunk(fd, readOffset, bufLength);
      buffer = Buffer.concat([buffer, chunk.buffer]);

      const nullIndex = buffer.indexOf(0);
      if (nullIndex !== -1) {
        const sub = buffer.subarray(0, nullIndex);
        o.value += sub.length + 1;
        resolve(sub);
        return;
      }

      readOffset += chunk.bytesRead;
    }
  });
};
