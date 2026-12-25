# Rows for the types of a built package's traits and bases

The rows of #1107 r1, #1032 r3 and #1072 r1, on `main` at `3b12349b3`, with `repo:RD-26` property 5 read at the same commit. Only two test files change, and the plugin's source doesn't. The rows build components and read what the build gives, and name no function of the plugin, so #1033 can change the code behind them.

## Rows

| Finding | File in `packages/vite-traits-plugin/tests/` | Rows |
| --- | --- | --- |
| #1107, property 1 | `built-supertrait.node.test.ts` | 2, each with the package bundled and with it external, in `rolldown` |
| #1032, property 1 | `package-types.node.test.ts` | 2, each in `rolldown`, `tsdown` and Vite's build |
| #1032, property 2 | `package-types.node.test.ts` | 2, each in the three builds |
| #1072, property 1 | `package-types.node.test.ts` | 2, each in the three builds |

The package has 948 rows, 22 more than before, and all of them pass on the unchanged source.

## Witnesses

Each change was made alone in `src/composition/`, with the whole suite, and undone after it. It fails the rows of its property, and no other row.

| The change | Rows that fail |
| --- | --- |
| `addTrait`, `annotation.ts`: `importer: scope.moduleId` in place of `scope.file` | The 4 of #1107. The chain fails with `trait-list`, and the tuple builds |
| `triedPaths`, `declarations.ts`: every condition counts | The 6 of #1032, property 1, with `static-kind` |
| `subpathsTo`, `declarations.ts`: a pattern counts for a subpath that another key names in full | The 6 of #1032, property 2. The array fails with `static-kind`, at `types/wide/index.d.ts`, and the tuple builds |
| `packageIn`, `declarations.ts`: a manifest with no name counts | The 6 of #1072. The array fails with `static-kind`, and the tuple builds |

## The package that `built-supertrait.node.test.ts` builds

It has one more module, `chained`, whose trait composes `Over`, and `tsdown` builds it with `unbundle`. Without that option, `tsdown` puts the declarations of `Described`, which two modules then use, in a file such as `traits-BMD6T-wb.d.ts`. No JavaScript module is beside that file, and the plugin refuses such a package with `trait-unresolved`, which a row of the file already covers.
