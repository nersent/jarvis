import { NodeVM } from "vm2";

export interface ExecutionContextOptions {
  getAPIDelegate: () => Record<string, any>;
}

export class ExecutionContext {
  constructor(public readonly options: ExecutionContextOptions) {}

  public async run(
    code: string,
    apiOverrides?: Record<string, any>,
  ): Promise<any> {
    const normalizedCode = `
module.exports = async () => {
    ${code};
 }
    `.trim();

    const api = this.options.getAPIDelegate();

    const vm = new NodeVM({
      sandbox: {
        ...api,
        ...({
          ...apiOverrides,
          ...{
            ctx: {
              ...api["ctx"],
              ...apiOverrides?.["ctx"],
            },
          },
        } ?? {}),
      },
    });

    const fn = vm.run(normalizedCode, { filename: "jarvis.js" });
    const res = await fn();

    return res;
  }
}
