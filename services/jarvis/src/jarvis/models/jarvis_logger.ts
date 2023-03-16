import { JarvisForwardState } from "./jarvis_context";

export type JarvisLogEvent<S extends JarvisForwardState> =
  | {
      type: "forward-start";
      state: S;
    }
  | { type: "forward-end"; state: S };

export interface JarvisLogger<
  S extends JarvisForwardState = JarvisForwardState,
  T extends JarvisLogEvent<S> = JarvisLogEvent<S>,
> {
  log(e: T): Promise<void>;
}
