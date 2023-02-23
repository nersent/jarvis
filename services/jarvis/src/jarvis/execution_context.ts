import { Context as VMContext, createContext, runInContext, Script } from "vm";

export class ExecutionContext {
  private readonly vmContext: VMContext;

  constructor(vmCtx: VMContext) {
    this.vmContext = createContext(vmCtx, { name: "jarvis" });
  }

  public async run(code: string, wrap?: boolean): Promise<any> {
    if (wrap) {
      code = `
      (async () => {
        ${code};
      })();
    `;
    }

    const script = new Script(code, {
      filename: "jarvis.js",
      displayErrors: true,
      lineOffset: 0,
    });

    const res = await script.runInNewContext(this.vmContext);

    return res;

    // try {
    //   const res = await script.runInNewContext(this.vmContext);
    //   console.log(res);
    //   return res;
    // } catch (error) {
    //   console.log("d");
    // }
  }
}
