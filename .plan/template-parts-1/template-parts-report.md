# `@withParts` — implementation report

**Written by the implementer on 2026-12-06,** on the coordinator's task for #565, on `repo/template-parts-1` from `e0f35b722`. It implements the [plan](template-parts-plan.md) and `repo:RD-136` properties 1 to 12. Every row holds as written, so the stopping boundary wasn't reached. The CONTRIBUTING.md and `trait-flattener-plugin.md` changes aren't here: they are the documentation unit after the feature proof, as the task says.

## Outcome

- **`@ydinjs/core`:** `src/parts.ts` declares `Part<N>`, `definePart` and `withParts`, and both functions throw when they run. `files.json` gained the entry, and the build writes `./parts.js` into `exports`. The README has a section on parts.
- **`@ydinjs/vite-traits-plugin`:** `src/parts/parts.ts` resolves descriptors, checks property 8, rewrites template imports to their variants and removes the declarations, decorators and imports that property 7 removes. `src/parts/specifier.ts` is the specifier, which the package publishes as `./parts.js`. `src/diagnostics.ts` has seven codes: `part-marker`, `part-duplicate`, `part-cycle`, `part-definition`, `parts-decorator`, `part-unresolved` and `part-reference`. A `FlattenerError` can now name a module other than the one being transformed, so the error is reported at the misuse in that module.
- **`@ydinjs/vite-custom-element-assets`:** `constructHTMLTemplate()` resolves a variant, composes it in `composeParts` (`src/html.ts`) before minifying, and watches every file that it read. The package depends on `@ydinjs/vite-traits-plugin` for the specifier, and has a test project for the first time: `vitest.config.ts`, a `test` recipe, and an entry in `.scripts/vitest-config.ts` and the root `vitest.config.ts`.
- **`@ydinjs/material-x`:** `ripple.tpl.html`, `notched-outline.tpl.html` and `aria-notify.tpl.html` hold the three parts, and `$ripple`, `$notchedOutline` and `$ariaNotify` are declared beside their hooks. The 21 templates that #560 gave the markup hold a marker instead, and their 21 classes list the part. `eslint.config.ts` has property 11's lint.
- **Tests:** `packages/core/tests/parts.*`, `packages/vite-traits-plugin/tests/parts.node.test.ts`, `packages/vite-custom-element-assets/tests/parts.node.test.ts`, and in material-x `tests/core/parts.browser.test.ts` with its fixtures in `tests/core/parts/`, `tests/core/parts.node.test.ts`, `tests/core/shadow-tree-lint.node.test.ts`, and a describe block each in the text-field, select and sortable-list tests.

## What the plan doesn't state

**The specifier is `?parts=name@path,parent/name@path`, and each path is percent-encoded whole.** The plan leaves the format to the implementer. Two of Vite's behaviors decided it, and a test guards each one:

- Vite's dev server refuses to load an id that holds `:`, with "Denied ID", so no `:` separates a name from its path.
- Vite's dev server normalizes an import's URL as a path, query included. A bare `..` segment in the query removed the segment before it, so the server read `tests/core/src/core/animations/ripple/ripple.tpl.html&raw`. The path's `/` is encoded too, and row 8's fixture puts the parts two directories away. Under a per-segment encoding, row 8's three dev-server tests fail.

**In the resolved id, the `parts` parameter goes before `raw`:** `/abs/button.tpl.html?parts=…&raw`. With `raw` first, the id ends in `.html` when a part's path does, and Vite's application build treats the module as an HTML entry: the import fails with `MISSING_EXPORT` for `default`. The library build, which runs Rolldown through tsdown, and the assets plugin's Rolldown tests didn't show it, so a test now builds through Vite's `build()`. It fails with `raw` first. `C1`'s reading still holds: tsdown names the output `button.tpl.html.js`, with no query.

**The library output keeps the specifier in a comment.** Rolldown writes each module's id above its code, so `button/button.tpl.html.js` begins with `// src/button/button.tpl.html?parts=ripple@..%2Fcore%2Fanimations%2Fripple%2Fripple.tpl.html&raw`. It is a comment, and it names the part's path, not its code. Rolldown writes one above every module of the library output, as `// src/icon/icon.tpl.html?raw` in `icon/icon.tpl.html.js`, so this unit doesn't change it.

**Property 12 is checked by package root.** A descriptor whose declaring module is under a different `package.json` from the class's module fails as `part-unresolved`. The plugin finds a module's package by the nearest `package.json` above it.

**A descriptor read anywhere else is found by reading the relative imports of every transformed module.** The plugin caches each module's exported descriptors and clears a module's entry in `watchChange`. A module that imports nothing relative isn't read.

**The traits plugin composes before it removes.** In one module, `composeParts` runs before the declarations are removed, so a descriptor that the same module declares and lists fails as `parts-decorator` at the list, as property 8 says. The removal leaves blank lines where the declaration and its imports were. The tests expect them, and the minifier and the formatter don't see them.

**Row 10 runs only the rule's block.** It runs ESLint's `Linter` with that block and a TypeScript parser. A disable comment in the sources that names another rule then reports that rule as unknown. Those messages, two in `src/core/traits/focus-forwarding.ts` and `src/button-group/ButtonGroupCore.ts`, aren't counted. The rule's own messages and parse errors are.

**Row 3's comparison is unchanged by the merges:** neither #555 nor #562 has merged, so every template is compared with its own text at `78e43f05b`.

## Verification

Chromium only, as the [rule](../../.agents/docs/test-architecture.md#engines-in-development-and-in-review) says. CI runs Firefox and WebKit.

| Row | Result | Evidence |
| --- | --- | --- |
| 1 | `Part<'name'>` typing, `@ts-expect-error` for a non-descriptor, and the two throws: 8 tests pass. `just typecheck-declarations` passes. | `packages/core/tests/parts.*` |
| 2 | 10 tests pass, through Rolldown, through Vite's `build()` and on the dev server. | `packages/vite-custom-element-assets/tests/parts.node.test.ts` |
| 3 | 21 of 21 variants are byte for byte the compiled template at `78e43f05b`. | [`checks/variant-equality.txt`](checks/variant-equality.txt), probe [`probes/variant-equality.ts.txt`](probes/variant-equality.ts.txt) |
| 4 | The plugin's removal tests pass. An application build of `mx-button` and `mx-text-field` has no `definePart`, `withParts`, descriptor or part template module, and holds the ripple's and the outline's markup. The library build has one template module per template and nothing of a part in the hooks' modules. | [`checks/application-build.txt`](checks/application-build.txt), probe [`probes/application-build.ts.txt`](probes/application-build.ts.txt) |
| 5 | Every misuse of property 8 fails with its code, at its module and position: 22 tests pass in `tests/parts.node.test.ts`, and the plugin's suite passes, 302 tests. | `packages/vite-traits-plugin/tests/parts.node.test.ts` |
| 6 | One template, two classes: only the class that lists `$ripple` has the `.ripple`. 2 tests pass. | `packages/material-x/tests/core/parts.browser.test.ts` |
| 7 | The text-field, select and sortable-list blocks and `ripple-wiring.browser.test.ts` pass: 450 tests, 1 skipped, in 5 files. | the files named |
| 8 | The dev server serves a part's changed markup and a new sub-part without a restart. | the assets plugin's dev-server block |
| 9 | Each of the 21 marked templates' classes lists its parts, and no other template holds a part's markup: 62 tests pass. | `packages/material-x/tests/core/parts.node.test.ts` |
| 10 | The lint refuses each of the 14 methods and both assignments under `src`, allows them in a story and a `styles/**/tokens.ts`, and passes over the sources: 4 tests pass. | `packages/material-x/tests/core/shadow-tree-lint.node.test.ts` |
| 11 | `custom-elements.json` is byte for byte the one before, and the 50 built `.d.ts` files of the 11 component directories are unchanged, JSDoc included. | [`checks/declarations.txt`](checks/declarations.txt) |

**Whole suite:** material-x's `browser`, `spec` and `node` projects pass in Chromium: 116 files, 6793 tests, 13 skipped. `@ydinjs/core`'s suite passes: 39 files, 593 tests. The two plugins' suites pass: 302 and 10 tests.

**Mutations:** [`checks/mutations.txt`](checks/mutations.txt) holds each run, with its command and the tests that failed. Every mutation fails at the row that the plan names:

| Mutation | Fails |
| --- | --- |
| the variant composed into the template's file, shared by all its importers | row 6: the class that lists the part doesn't get it, because both classes share one module; row 2: 8 of 10 |
| the variant's identity from an absolute path | row 2: 10 of 10, including the two copies at two paths |
| markers left by a minifier that keeps comments | row 2: the sub-part and the unlisted-marker tests |
| sub-parts filled anywhere in the composition | row 2: the sub-part test, and the dev server's new sub-part |
| the descriptors kept in the output | row 4: the plugin's removal test and the declaration checks, and the application build has `definePart`, `withParts` and both part templates as modules |
| a part's template left imported by its hook's module | row 4: the plugin's removal test, and the application build has both part templates as modules |
| the marker check skipped | row 5: the missing-marker test |
| the cycle check skipped | row 5: both cycle tests, by timeout, because the resolution doesn't end |
| the watch of a part's template dropped | row 8: the changed-markup test |
| text-field's `@withParts` removed, with its descriptor import | row 9: the text-field test; row 7: the notched-outline test |

The text-field mutation first left the descriptor import in place. Then the module imports an export that the plugin removed, and the test file fails to load, so the mutation was repeated with the import removed, as an author removing the decorator would do.

**Lint and format:** every changed file went through `fmt`, `lint-fix`, `fmt` and `lint`. Four lint errors in this unit's new code were fixed in the source: an unsorted array, an unneeded type assertion, an unused constant and a missing destructuring. In `src/radio/radio.ts`, a side-effect import blocks `import-x/order`'s autofix, so its two new imports were moved by hand. `just typecheck` at the root passes.

**Markdown:** the core README's section has no links. This report's links were checked by a script that resolves each relative path and heading anchor. `git diff --check` is clean.

## Size

`size-limit` over material-x's build, before (the tree at `e0f35b722`, whose templates are `78e43f05b`'s) and after: all 22 rows of the 21 components and `complete` are equal, and no other row changed. [`checks/size.txt`](checks/size.txt).

## Owed

- The documentation unit after the feature proof: CONTRIBUTING.md's Shadow tree structure rule and `trait-flattener-plugin.md`'s section on parts.
- Firefox and WebKit, and the visual rows, from CI's `verify` run. Row 3 makes the drawn output equal, so the pull request has no `record-baselines` label.
- #562 and #572 change the same templates and constructors. Whichever merges first, `origin/main` is merged into this branch, and the other unit's templates get markers.
