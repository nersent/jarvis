import { MD5 as hashObjectWithMD5 } from "object-hash";

export const computeHash = <T extends Record<string, any>>(obj: T): string => {
  return hashObjectWithMD5(obj);
};
