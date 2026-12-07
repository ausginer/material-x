# PR #580 — feature proof of `@withParts`, a hook's part composed into the component's template (`repo:RD-136`, #565)

**Files read at:** `2cada6ca1`, the head of PR #580 (`repo/template-parts-1`), from `origin`, checked out detached in slot g. The branch is `e0f35b722` with the implementation `07b2b829a` and the status commit `2cada6ca1`. `origin/main` was `78e43f05b` until `e6274724c` (#569) merged during the review, and the branch hasn't merged it. Neither #555's nor #562's pull request has merged, so the plan's merge obligation hasn't arisen. The head didn't change during the review.

**Subject:**

- [`repo:RD-136`](../../decisions/RD-136.md), properties 1 to 12, whose status reads _"**Implemented** by #580"_;
- [the plan](../../template-parts-1/template-parts-plan.md): rows 1 to 11, its mutations, its What changes and its Documentation;
- [the implementer's report](../../template-parts-1/template-parts-report.md), its `checks/` for rows 3, 4 and 11, the size figures and the mutations;
- the change from `e0f35b722` to `2cada6ca1`: 91 files;
- the two choices that the plan left open, which the coordinator asked this review to judge.

**Not in scope:** the documentation unit after this proof (`CONTRIBUTING.md`'s _Shadow tree structure_ and `trait-flattener-plugin.md`), and the visual baselines, which stay CI's. The browsers are Playwright's Chromium, Firefox and WebKit, headless, on Linux.

**Verdict: accepted on the evidence, with no blocking finding. `verify` hasn't passed on the head,** and the only failure is #552's flake. Each of the 21 composed templates is byte for byte the inline one, and nothing of a part reaches an application's bundle or the library's output. A class without `@withParts` gets no part's element in the three engines. Each misuse that the plan's row 5 lists fails with its code at its place. Each mutation that this review repeated fails at the row that the plan names, in each engine that runs it. Both of the implementer's open choices are within the record. Four findings, none of tier A:

- reviewer-1 (B, for the architect): `@ydinjs/core`'s published README and `parts.ts`'s JSDoc name `@ydinjs/vite-custom-element-assets` as a required build step, and that package is private;
- reviewer-2 (B): two reads of a descriptor escape property 8's check: through an `export *` barrel, and through a namespace object read whole;
- reviewer-3 (C, a question for the architect): a sub-part that two listed parts share fails as `part-duplicate`;
- reviewer-4 (C): row 8's witness drives a fixture with `transformRequest`, not a page with `mx-button`, and the report doesn't say so.

## `verify`

Run [47700706373](https://github.com/ausginer/material-x/actions/runs/47700706373) on `2cada6ca1` (`pull_request`). The run on `07b2b829a` was cancelled, and `2cada6ca1` changes only `RD-136.md`, so the run on `2cada6ca1` is the one that reads the implementation.

- passed: `scope`, `static`, `system-deps` (3), `measurements` and `docs`. Skipped: `records` and `deploy`;
- **`chromium` failed:** 1 failed, 10054 passed, 25 skipped. The failure is `tests/button/split-button.visual.browser.test.ts` _mx-split-button visual regression > should match the sizes, closed and open_, 4 pixels (ratio 0.01). That is #552, which is open. The same row fails the same way, by 5 pixels, in `main`'s `verify` run [47687226457](https://github.com/ausginer/material-x/actions/runs/47687226457) on `78e43f05b`, the base whose templates this unit composes. `mx-split-button` renders `mx-button` and `mx-icon-button`, whose templates the unit changes, so the file counts as affected. Row 3 shows those templates are byte for byte what `78e43f05b` compiles, and this review has no finding on it;
- **`firefox` passed:** 206 files passed, 1 skipped, and 7858 tests passed, 1 expected fail, 347 skipped. Among them are `core/parts.browser`, `core/animations/ripple-wiring.browser`, `text-field.browser`, `select.browser` and `sortable-list.browser`;
- **`webkit` passed:** 205 files passed, 2 skipped, and 7622 tests passed, 7 expected fail, 577 skipped, with the same five files.

The gate stands: the unit is not proposed for merging until `verify` passes on its head. #552 makes that a re-run of the failed `chromium` job, which this review didn't trigger.

## Readings

1. **The affected files unmutated, in Chromium** ([transcript](checks/unmutated.txt)). Through the root `test` recipe, which builds the plugins first, with nothing else running:
   - the two plugins' Node suites, core's declaration and browser suites: 53 files, 905 tests. The implementer's 302 + 10 + 593 add up to that;
   - material-x's `browser`, `spec` and `node` projects, whole: 116 files, 6793 passed and 13 skipped, the implementer's figures. The whole suite was run because the 21 components, the core tests and the lint test reach most of it.

   A first run broke off at 56 files, when the browser connection closed in `split-button.browser.test.ts`. During that run this review had rebuilt `@ydinjs/vite-traits-plugin`, which the Vite configuration imports, for the Q-a probe below. The run above repeats it with nothing else running.

2. **Mutations, repeated** ([transcript](checks/mutations.txt)). The unit's mechanisms are build steps, so most of its rows are Node tests, which no engine changes. A row that runs in a browser was repeated in the three engines:

   | Mutation | Property | Chromium | Firefox | WebKit | Node |
   | --- | --- | --- | --- | --- | --- |
   | R1: the assets plugin's resolveId drops `parts`, so every importer shares the plain template (the implementer's m01, in its effect) | 1, 3, 7 | row 6: 1 of 2 | 1 of 2 | 1 of 2 | row 2: 8 of 10, as m01 |
   | m10: text-field's `@withParts` and its imports removed | 9 | row 7: the outline row | the outline row | the outline row | row 9: the text-field row |
   | m05: the descriptors kept | 7 | — | — | — | row 4's removal test and row 5's 6 `definePart` rows, as m05 |
   | m07: the marker check skipped | 8 | — | — | — | row 5: the missing-marker row |
   | m08: the cycle check skipped | 8 | — | — | — | row 5: both cycle rows, by timeout |
   | m09: the watch of a part's template dropped | 10 | — | — | — | row 8: the changed-markup row |

   **Read from the implementer's record** ([`checks/mutations.txt`](../../template-parts-1/checks/mutations.txt)), in Node: m02, the variant's identity from an absolute path (row 2, 10 of 10); m03, markers left by a minifier that keeps comments (row 2, 2 rows); m04, sub-parts filled anywhere (row 2 and row 8's sub-part row); m06, a part's template left imported by its hook's module (row 4). m05's application-build half is also read from it. No mutation survived or was called equivalent. No row catches a mutation in one engine and misses it in another.

3. **Rows 3 and 4, read again** after `just build-lib` at `2cada6ca1`, with the implementer's probes run as their headers say:
   - [`variant-equality`](../../template-parts-1/probes/variant-equality.ts.txt): _"21 of 21 byte for byte"_. It compares each built variant's markup with the same template at `78e43f05b`, compiled by the same `compileHTML`, which the unit doesn't change;
   - [`application-build`](../../template-parts-1/probes/application-build.ts.txt): `definePart`, `withParts`, `$ripple`, `$notchedOutline`, `@withParts` and the two part-template modules are absent, and the `.ripple` and `.notched-outline` markup is present;
   - the library output has one `*.tpl.html.js` per template, none numbered, and its three hooks' modules hold none of `definePart`, `withParts` or the three descriptors. Slot g also held `notched-outline.tpl.html.js` and `aria-notify.tpl.html.js`, written on 2026-12-05 by an earlier checkout. This build didn't write them, `build-lib` doesn't remove them, and no module imports them.

   **Read from the record, not repeated:** the size figures ([`size.txt`](../../template-parts-1/checks/size.txt), all 22 rows equal, which row 3's equality implies) and row 11 ([`declarations.txt`](../../template-parts-1/checks/declarations.txt)). CI's `measurements` and `static` jobs pass on the head.

4. **The implementer's two open choices.** Each was replaced by the alternative that it rejected ([transcript](checks/mutations.txt), Q-a and Q-b):
   - **Q-a, each path in `?parts=name@path` percent-encoded whole.** With each segment encoded alone, so that `/` and `..` stay bare, the three dev-server rows of the assets plugin's tests fail, as the report says. **Within the record:** `RD-136` Q2 gives `?parts=…` only as an example, and the plan leaves the format to the implementer. Property 7 asks that the variant's identity depend on _"the names and the template paths of its parts, as paths relative to the template"_, and an encoded relative path still does. Property 6's name characters are carried unescaped, as the answer to Q1 intends. No ruling is needed;
   - **Q-b, `parts` before `raw` in the resolved id.** With `raw` first, the application-build row fails with `MISSING_EXPORT` for `default`, as the report says. **Within the record:** the resolved id is internal to the assets plugin. The interface that property 10 names is the import specifier that the traits plugin writes, `./x.tpl.html?parts=…`, and it is unchanged. C1's naming still holds: the library emits `button/button.tpl.html.js`, with no twin. Rolldown's comment above each library module names its id, so `button/button.tpl.html.js` begins `// src/button/button.tpl.html?parts=ripple@..%2Fcore%2F…&raw`. That comment names the part's path and holds none of its code. Property 7 lists what is removed (the decorators, the declarations, the imports that only they read, the part templates' modules), and an id comment isn't among them. Rolldown writes one above every module, `// src/icon/icon.tpl.html?raw` included. No ruling is needed.

5. **Property 8, beyond row 5** ([probe](probes/parts-misuse.ts.txt), [output](checks/parts-misuse.txt)). A Rolldown build through the two plugins, of fixtures that row 5 doesn't have:
   - a named re-export barrel fails as `part-reference` at the barrel, as row 5's re-export row does through `@withParts`;
   - one part in two `@withParts` of one class fails as `part-duplicate`, _"listed twice"_;
   - an `export *` barrel and a namespace read whole: reviewer-2;
   - a sub-part shared by two parts: reviewer-3.

6. **Rows 1, 2, 5 to 10, read against the plan.** Each witness exists at the path that the report names, and asserts what its row states, except row 8's wording (reviewer-4). Row 9's Node test finds the 21 marked templates, and the class of each one's importer lists the part. Row 10's lint block is material-x's only `no-restricted-syntax` configuration, so it overrides no inherited option, and its scope is property 11's.

## Findings

### reviewer-1 (B, for the architect): core's published documentation requires a private plugin

- **Current behavior.** `@ydinjs/core` publishes `./parts.js` (`package.json` `exports`, `files.json`). Its README, in _Parts_, says _"`@ydinjs/vite-traits-plugin` and `@ydinjs/vite-custom-element-assets` are required build steps"_, and `src/parts.ts`'s module JSDoc names both. `packages/vite-custom-element-assets/package.json` has `"private": true`, the description _"Private Vite plugins for custom-element CSS and HTML assets"_, and no `publishConfig`. `@ydinjs/vite-traits-plugin` is also `"private": true`, but its `publishConfig` has `"access": "public"`, and core's README already required it before this unit.
- **Why it is a problem.** A consumer of the published `@ydinjs/core` is told to use a package that can't be installed, and nothing else composes a part. Without both plugins, `definePart` and `withParts` throw. `RD-136` property 5 gives the owner's reason for core: _"not only I will use it"_. Property 12 limits a part to the package that lists it, and says nothing about where that package's build comes from.
- **Evidence.** `packages/core/README.md` lines 146 to 150 at `2cada6ca1`, `packages/core/src/parts.ts` lines 1 to 8, and `packages/vite-custom-element-assets/package.json` lines 1 to 5. The npm registry has neither plugin, nor core yet (read on 2026-12-06).
- **Required property.** What core publishes about parts holds for its consumer: either the build steps that it names can be installed, or its documentation says that parts are composed only by this repository's builds.
- **The question for the architect:** _Does `RD-136` intend `@ydinjs/vite-custom-element-assets` to be published, as `@ydinjs/vite-traits-plugin`'s `publishConfig` suggests for that plugin, before `@ydinjs/core/parts.js` is published? Or does core's documentation of parts limit them to the repository's own packages until it is?_

### reviewer-2 (B): two reads of a descriptor escape property 8's check

- **Current behavior.** `checkDescriptorReads` (`packages/vite-traits-plugin/src/parts/parts.ts`, lines 384 to 472) reads a module's named imports, its named re-exports and its namespaces' static members. Two reads pass it:
  - `index.ts`: `export * from './ripple.ts'`, and `use.ts`: `import { $ripple } from './index.ts'; console.log($ripple)`. The barrel exports no descriptor of its own, so neither module is refused. A Rolldown build fails at `use.ts` with Rolldown's own `MISSING_EXPORT`, because `ripple.ts`'s declaration was removed;
  - `use.ts`: `import * as r from './ripple.ts'; console.log(r)`. This builds, and `r` is a namespace without `$ripple`.
- **Why it is a problem.** Property 8 asks that the build fail _"at the place of each misuse … with a code of its own"_, and names _"a descriptor read as a value anywhere else, because property 7 removes it"_ and _"a re-export"_. `definePart`'s JSDoc and core's README say the same. The first case fails with no part code, at the reader and not at the barrel. The second doesn't fail. The check is the instrument that makes property 7's removal safe. No module of material-x has an `export *` or reads a hooks' module through a namespace, so no shipped behavior changes.
- **Evidence.** [Probe](probes/parts-misuse.ts.txt), cases A and C, and its [output](checks/parts-misuse.txt). Case A2, the named re-export, fails as `part-reference` at the barrel.
- **Required property.** Every read of a descriptor outside a `@withParts` list or a `definePart` list fails the build with a part code at that read, a re-export through `export *` and a namespace object read whole included. If the implementer reads property 8 as not covering these two forms, the architect decides.

### reviewer-3 (C, a question for the architect): a sub-part shared by two listed parts fails as `part-duplicate`

- **Current behavior.** A class lists `$a` and `$b`, and each one's `definePart` lists the same `$c` among its sub-parts, with `<!--#c-->` in each one's markup. The build fails: _"`part-duplicate`: two parts of the composition are named c"_. `checkComposition` counts a name each time the tree reaches it. The specifier states a sub-part as `parent/name`, and `parsePartsParameter` keys parents by name, so its format assumes a name is unique in a composition (`specifier.ts`'s doc says so).
- **Why it matters.** Property 8 refuses _"two parts of one composition, with their sub-parts, that have one name"_. Whether one part reached through two parents is _two parts_ isn't stated. Property 5 makes nesting core's feature for other users, and two parts that each hold a ripple is the shape this case refuses. No part of material-x nests, so nothing changes now.
- **Evidence.** [Probe](probes/parts-misuse.ts.txt) case B.
- **The question for the architect:** _Under `RD-136` property 8, is one descriptor that is a sub-part of two listed parts two parts with one name, and so refused, or one part that both parents' markup gets?_

### reviewer-4 (C): row 8's witness differs from the row's wording, and the report doesn't record it

- **Current behavior.** Row 8 reads: _"after `ripple.tpl.html` changes, a page with `mx-button` that the dev server serves gets the new markup without a restart"_, and the same after `ripple.ts`'s descriptor gains a sub-part. The witness, the assets plugin's _"a composed template on the dev server"_ block, writes a fixture tree with its own `ripple` part. It drives a dev server with `hmr: false` through `environments.client.transformRequest`, and doesn't serve material-x's `ripple.tpl.html` or `mx-button`. The report's row 8 says the dev server serves the change, without naming the difference.
- **Why it matters.** The mechanism is shown: m09 fails the row. material-x's own dev-server configuration composes the 21 templates in every browser run, rows 6 and 7 among them. What isn't shown is material-x's `mx-button` taking an edit without a restart. Nothing a consumer observes changes, but the record says the row was witnessed as written.
- **Evidence.** `packages/vite-custom-element-assets/tests/parts.node.test.ts`, lines 241 to 320 at `2cada6ca1`; the report's verification table, row 8.
- **Required property.** The report states each witness that departs from its row's wording, and how it departs.

## Limits

- The visual rows and the whole suite in Firefox and WebKit are read from CI's run, as the rule says.
- The size figures and row 11 are read from the implementer's record, not measured again.
- The coordinator relayed that slot d holds untracked `packages/macros/` build output that isn't the unit's. This review didn't read slot d.
- The probes are a `.txt` copy, run from `packages/vite-custom-element-assets` as their header says. Their fixtures go to the system's temporary directory and are removed.
