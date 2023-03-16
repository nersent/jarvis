export interface JarvisContext<
  T extends JarvisForwardState = JarvisForwardState<any>,
> {
  getId(): string;
  stateFromTask(task: string): Promise<JarvisTaskForwardState>;
  forward(ctx: T): Promise<T>;
}

export interface JarvisForwardState<P = any> {
  depth: number;
  parent: P | undefined;
  ctx: JarvisContext<JarvisForwardState>;
}

export interface JarvisBaseForwardStateOptions<P> {
  depth: number;
  parent?: P;
  ctx: JarvisContext;
}

export class JarvisBaseForwardState<P> implements JarvisForwardState<P> {
  public readonly depth: number;

  public readonly parent: P | undefined;

  public readonly ctx: JarvisContext;

  constructor(options: JarvisBaseForwardStateOptions<P>) {
    this.depth = options.depth;
    this.parent = options.parent;
    this.ctx = options.ctx;
  }
}

export class JarvisTaskForwardState
  extends JarvisBaseForwardState<any>
  implements JarvisForwardState
{
  constructor(
    public readonly task: string,
    options: JarvisBaseForwardStateOptions<any>,
  ) {
    super(options);
  }
}
