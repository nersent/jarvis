import { getClassMethods } from "@common/node";

export interface VirtualModuleOptions {
  description: string;
}

export interface VirtualModuleDeclaration {
  scope: string;
  description: string;
}

export interface VirtualModule {
  readonly scope: string;
  readonly description: string;
  readonly methods: VirtualMethod[];
}

export interface VirtualComponentPromptBuilder {
  toPrompt(): string;
}

export interface VirtualMethodDeclaration {
  description: string;
  returnType?: string;
}

export interface VirtualMethod {
  parent?: any;
  description: string;
  returnType: string;
  name: string;
  args: VirtualMethodArgument[];
  delegate: (...args: any[]) => any;
}

export interface VirtualMethodMetadata {
  description: string;
  returnType: string;
  name: string;
}

export interface VirtualMethodArgumentDeclaration {
  name: string;
  description?: string;
  type?: string;
  defaultValue?: string;
  isOptional?: boolean;
}

export interface VirtualMethodArgument {
  name: string;
  type: string;
  description?: string;
  defaultValue?: string;
  isOptional?: boolean;
}

export interface VirtualPropertyDeclaration {
  description?: string;
  type?: string;
  defaultValue?: string;
}

export interface VirtualPropertyMetadata {
  name: string;
  type: string;
  description?: string;
  defaultValue?: string;
}

export interface VirtualDTODeclaration {
  name: string;
  description?: string;
}

export interface VirtualDTOMetadata {
  name: string;
  description?: string;
}

export const module = (options: VirtualModuleDeclaration) => {
  return (target: any): void => {
    Reflect.defineMetadata("data", options, target.prototype);
  };
};

export const method = (data: VirtualMethodDeclaration) => {
  return (
    target: any,
    memberName: string,
    propertyDescriptor: PropertyDescriptor,
  ): void => {
    Reflect.defineMetadata(
      "data",
      {
        ...data,
        parent: target,
      },
      target,
      memberName,
    );
  };
};

export const arg = (data: VirtualMethodArgumentDeclaration) => {
  return (target: any, memberName: string, index: number): void => {
    const args = Reflect.getMetadata("args", target, memberName) ?? [];

    args[index] = data;

    Reflect.defineMetadata("args", args, target, memberName);
  };
};

export const prop = (data: VirtualPropertyDeclaration) => {
  return (target: any, memberName: string): void => {
    Reflect.defineMetadata("data", data, target, memberName);
  };
};

export const dto = (data: VirtualDTODeclaration) => {
  return (target: any): void => {
    Reflect.defineMetadata("data", data, target);
  };
};

export const getVirtualMethodNames = (target: any): string[] => {
  const classMethods = getClassMethods(target);

  return classMethods.filter((method) => {
    return Reflect.hasMetadata("data", target, method);
  });
};

export const getVirtualModule = (target: any): VirtualModule => {
  const data: VirtualModuleDeclaration = Reflect.getMetadata("data", target);

  const methods = getVirtualModuleMethods(target);

  return {
    scope: data.scope,
    description: data.description,
    methods,
  };
};

export const getVirtualModuleMethods = (target: any): VirtualMethod[] => {
  const methodNames = getVirtualMethodNames(target);
  const methods = methodNames.map((methodName) =>
    getVirtualMethod(target, methodName),
  );
  return methods;
};

export const getVirtualMethod = (
  target: any,
  methodName: string,
): VirtualMethod => {
  const data: VirtualMethodDeclaration = Reflect.getMetadata(
    "data",
    target,
    methodName,
  );
  return {
    description: data.description,
    returnType: data.returnType ?? "any",
    name: methodName,
    args: getVirtualMethodArguments(target, methodName),
    delegate: (...args: any[]) => target[methodName](...args),
    parent: target,
  };
};

export const getVirtualMethodArguments = (
  target: any,
  methodName: string,
): VirtualMethodArgument[] => {
  const args: VirtualMethodArgumentDeclaration[] =
    Reflect.getMetadata("args", target, methodName) ?? [];

  return args.map((arg, index) => {
    return {
      name: arg.name,
      type: arg.type ?? "any",
      description: arg.description,
      defaultValue: arg.defaultValue,
      isOptional: arg.isOptional,
    };
  });
};
