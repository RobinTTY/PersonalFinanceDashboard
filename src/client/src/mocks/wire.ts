/**
 * A GraphQL result as the server sends it: dates are strings, which Apollo's type policies turn into `Date`s, and
 * enums are their string values. Typing fixtures with it checks them against the generated types without casts.
 */
export type Wire<T> = T extends Date
  ? string
  : T extends string
    ? `${T}`
    : T extends readonly (infer Item)[]
      ? Wire<Item>[]
      : T extends object
        ? { [Key in keyof T]: Wire<T[Key]> }
        : T;
