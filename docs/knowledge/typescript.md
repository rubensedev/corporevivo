---
id: typescript
answers: naming | types | imports | exports | errors | generics | immutability | jsdoc | any
sources: src/**/*.ts, src/**/*.astro, tsconfig.json
check: verify
---

# TypeScript conventions

The only owner of TypeScript style for this repository.

`tsconfig.json` extends `astro/tsconfigs/strict`, and `nub run check` (`astro check`) is the command that reads it. `@astrojs/check` with `typescript@^6` is the toolchain: `astro check` does not support TypeScript 7.

## Naming

- **Files:** `kebab-case` — `inline-module.ts`, `language.ts`. Astro components and layouts are `PascalCase` (`SiteHeader.astro`, `BaseLayout.astro`), which is what the compiler resolves them by.
- **Variables and functions:** `camelCase` — `myVariable`, `myFunction()`.
- **Classes, types, interfaces:** `PascalCase` — `MyClass`, `MyInterface`.
- **Constants and enum-like values:** `SCREAMING_SNAKE_CASE` — `MAX_COUNT`, `LANGUAGE_PATHS`.
- **Generic parameters:** prefix with `T` — `TKey`, `TValue`, `TItem`.

```ts
type RecordOfArrays<TItem> = Record<string, TItem[]>;
```

## Type modelling

- **Discriminated unions for multi-variant state.** A literal discriminant (`status: 'success'`), never a bag of optionals where states are mutually exclusive.

```ts
// BAD: permits status "loading" with data present
type FetchingState<T> = {
  status: 'idle' | 'loading' | 'success' | 'error';
  data?: T;
  error?: Error;
};

// GOOD: impossible states are unrepresentable
type FetchingState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: Error };
```

- **Exhaustive `switch` on the discriminant**, and let narrowing work inside each branch instead of casting.
- **`interface extends` over `type C = A & B`** for object composition. Intersections only where `extends` is not syntactically allowed.
- **`readonly` by default** on object type properties: domain models, aliases and interfaces. Omit it only where the property is designed to mutate during its lifecycle.
- **Explicit `| undefined` over `?`** for fields critical to the execution path, so the call site is forced to acknowledge absence.

```ts
// INCORRECT — silently optional at every call site
type AuthOptions = { userId?: string };
// CORRECT — the call site must decide
type AuthOptions = { userId: string | undefined };
```

- **No new `enum`.** Keep existing enums without expanding them; model enum-like sets with `as const`.

```ts
const backendToFrontendEnum = { xs: 'EXTRA_SMALL', sm: 'SMALL', md: 'MEDIUM' } as const;
type LowerCaseEnum = keyof typeof backendToFrontendEnum;
```

## Indexed access

`noUncheckedIndexedAccess` is not enabled; still treat every index lookup as possibly `undefined`.

- Narrow or guard the result before touching its members or passing it to a typed function.
- Never use `!` on an index lookup without a proven prior bounds check.
- Prefer `obj[key]?.property`, a guard clause (`if (arr[0])`) or `?? 'default'`.
- Lookups keyed by the language code take `Language` (`src/i18n/language.ts`), the keys of the site's language table, never a bare `string`.

## Imports and exports

- **Named exports everywhere.** No `export default` except where a tool's file convention demands it — Astro components and pages are imported through the default export the compiler gives them. Endpoints keep their named exports (`export const GET`).
- Import named exports by name: `import { Language } from './language'`, never a default alias.
- **Top-level `import type`** for type-only imports. No inline `type` specifier: `import type { User } from './user'`, not `import { type User }`. `verbatimModuleSyntax` is on in `astro/tsconfigs/base`, so an inline specifier does not compile.

## Errors

- Do not throw for recoverable or expected failures.
- Throw only for unrecoverable failures. A build-time failure counts: a page or component that cannot render the content it was given fails the build with a message naming what is missing, instead of shipping a broken page.

## Return types

- Declare explicit return types on all top-level module functions and exported helpers, type guards included (`function isLanguage(value: string | undefined): value is Language`).
- Inline callbacks passed to array methods or framework APIs may rely on inference.

## `any`

- `any` is forbidden in application code.
- It is permitted only inside a generic function body where TypeScript cannot narrow a conditional return type, and only at the `return` statement or the boundary expression — never on parameter types or outer bindings.
- If a public signature becomes unreadable because of the assertion, use function overloads first.
- Never silence a diagnostic with `@ts-ignore`; fix the type.

## JSDoc

- Omit JSDoc when the signature, parameter types and return value are self-evident.
- Write it only for non-obvious business logic, side effects or edge cases.
- Cross-reference identifiers with `{@link Identifier}`.
