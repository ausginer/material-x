# Rows for the types of a built package's traits and bases

The rows of #1107 r2, #1032 r4 and #1072 r2, on `main` at `3b12349b3`, with `repo:RD-26` property 5 read at the same commit. Only two test files change, and the plugin's source doesn't. The rows build components and read what the build gives, and name no function of the plugin, so #1033 can change the code behind them.

## Rows

| Finding | File in `packages/vite-traits-plugin/tests/` | Rows |
| --- | --- | --- |
| #1107, property 1 | `built-supertrait.node.test.ts` | 2, each with the package bundled and with it external, in `rolldown` |
| #1107, property 2 | `built-supertrait.node.test.ts` | 1, with the package bundled and with it external, in `rolldown` |
| #1032, property 1 | `package-types.node.test.ts` | 3, each in `rolldown`, `tsdown` and Vite's build |
| #1032, property 2 | `package-types.node.test.ts` | 2, each in the three builds |
| #1072, property 1 | `package-types.node.test.ts` | 4, each in the three builds |

The package has 959 rows, 33 more than before, and all of them pass on the unchanged source.

**The [feature proof](../reviews/built-trait-rows-1/feature-proof-claude.md) of the first 22 rows** found three more places where the same faults fail no row. The architect widened the three contracts, and the other 11 rows are for these places: a `require` entry with `types` first (`reviewer-1`), a linked package with `types` after `default` (`reviewer-2`), and a trait list alias (`reviewer-3`).

## Witnesses

Each change was made alone in the plugin's `src/`, with the whole suite of 959 rows, and undone after it. It fails the rows that the table names, and no other row.

| The change | Rows that fail |
| --- | --- |
| `addTrait`, `annotation.ts`: `importer: scope.moduleId` in place of `scope.file` | The 4 of #1107, property 1. The chain fails with `trait-list`, and the tuple builds |
| `resolveAlias`, `declarations.ts`: the same | The 2 of #1107, property 2, with `trait-list` |
| `triedPaths`, `declarations.ts`: every condition counts | The 6 of #1032, property 1, that have `types` after `default`, with `static-kind` |
| `conditionNames`, `types-resolver.ts`: `require` added | The 3 of #1032, property 1, that have `types` first, with `static-kind`, at `types/bad.d.ts` |
| `subpathsTo`, `declarations.ts`: a pattern counts for a subpath that another key names in full | The 6 of #1032, property 2. The array fails with `static-kind`, at `types/wide/index.d.ts`, and the tuple builds |
| `packageIn`, `declarations.ts`: a manifest with no name counts | The 12 of #1072. The array fails with `static-kind`, and the tuple builds |
| `declarationFile`, `declarations.ts`: a manifest with no name counts there alone | The 6 of #1072 that have `types` after `default`, in the same two ways |

## The package that `built-supertrait.node.test.ts` builds

It has one more module, `chained`, whose trait composes `Over`, and `tsdown` builds it with `unbundle`. Without that option, and with `chained` among the entries, `tsdown` puts the declarations of `Described` in a file such as `traits-BMD6T-wb.d.ts`. No JavaScript module is beside that file, and the plugin refuses such a package with `trait-unresolved`, which a row of the file already covers.
