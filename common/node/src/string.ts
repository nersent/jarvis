import { createHash } from "crypto";

import { randomBytes } from "./crypto";

export const makeIdAsync = async (length = 12): Promise<string> => {
  const entropyLength = Math.ceil(length / 2);

  const buffer = await randomBytes(entropyLength);
  const str = buffer.toString("hex");

  return str.slice(0, length);
};

const HASH_CHARACTERS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

export const makeId = (length = 12): string => {
  let result = "";

  for (let i = 0; i < length; i++) {
    result += HASH_CHARACTERS.charAt(
      Math.floor(Math.random() * HASH_CHARACTERS.length),
    );
  }

  return result;
};

export const removeAccentFromString = (str: string): string => {
  return str
    .trim()
    .normalize("NFD")
    .replaceAll(/[\u0300-\u036f]/g, "")
    .replaceAll(/[\W_]+/g, "")
    .replaceAll("-", "hyphen")
    .replaceAll("±", "plusminus")
    .trim();
};

export const formatNumber = (value: number): string => {
  return value.toLocaleString("en-US");
};

export const md5 = (str: string): string => {
  const hash = createHash("md5");
  hash.update(str);
  return hash.digest("hex");
};
