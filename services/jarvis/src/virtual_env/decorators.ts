import { getClassMethods } from "@common/node";
import { reflect } from "typescript-rtti";
export interface VirtualModuleOptions {
  description: string;
}

export const virtualModule = (options: VirtualModuleOptions) => {
  return (target: any): void => {
    Reflect.defineMetadata("options", options, target);
  };
};

export interface VirtualMethodOptions {
  description: string;
  args?: VirtualMethodArgumentMetadata[];
  returnType?: string;
}

export interface VirtualMethodMetadata {
  description: string;
  args: VirtualMethodArgumentMetadata[];
  returnType: string;
}

export interface VirtualMethodArgumentMetadata {
  name: string;
  type: string;
}

export const virtualMethod = (options: VirtualMethodOptions) => {
  return (
    target: any,
    memberName: string,
    propertyDescriptor: PropertyDescriptor,
  ): void => {
    Reflect.defineMetadata("data", options, target, memberName);
  };
};

export const getVirtualMethodNames = (target: any): string[] => {
  const classMethods = getClassMethods(target);

  return classMethods.filter((method) => {
    return Reflect.hasMetadata("data", target, method);
  });
};

export const getVirtualMethodMetadata = (
  target: any,
  methodName: string,
): VirtualMethodMetadata => {
  const data: VirtualMethodOptions = Reflect.getMetadata(
    "data",
    target,
    methodName,
  );

  const returnType =
    data.returnType ??
    Reflect.getMetadata("design:returntype", target, methodName);

  let args = data.args;

  if (args == null) {
    const argTypes = Reflect.getMetadata(
      "design:paramtypes",
      target,
      methodName,
    );

    // get arg names
    const argNames = Reflect.getMetadata(
      "design:paramtypes",
      target,
      methodName,
    );

    // console.log(argNames[0].name);

    args = [];
  }

  reflect(getVirtualMethodMetadata);

  return { description: data.description, args, returnType };
};
