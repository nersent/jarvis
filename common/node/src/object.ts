export const getClassMethods = (target: any): string[] => {
  const methods = new Set<string>();
  let current = target;
  do {
    Object.getOwnPropertyNames(current).map((m) => methods.add(m));
  } while ((current = Object.getPrototypeOf(current)));
  return Array.from(methods);
};
