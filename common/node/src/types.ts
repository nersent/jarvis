export type FlattenArray<T> = T extends (infer U)[]
  ? U extends (infer V)[]
    ? FlattenArray<V>
    : U
  : T;
