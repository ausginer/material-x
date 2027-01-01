# Feature proof of the three checks (#1298 unit 2, #1333)

**The [recheck at `9723f53a5`](#recheck-of-the-repair-at-9723f53a5) accepts the unit.** What comes before it is the review of `76eb9a3ed`.

**Verdict at `76eb9a3ed`: not accepted yet. One finding is to repair before the merge.** `reviewer-1` (tier B): in a `js` example, only the first name on the fence's line gets its type, so mistakes on the others pass. The example of `mx-rich-tooltip` is one of them today. `reviewer-2` to `reviewer-4` are tier C. Everything else that properties 3 to 5 ask for holds, and `verify` passes on this head.

**Read at** `76eb9a3ed`, against the merge base `62552e821`. **Contract:** [`repo:RD-286`](../../decisions/RD-286.md) properties 3 to 5, and the [plan](../../comment-checks-1/comment-checks-plan.md)'s unit 2. The implementer's [readings](../../comment-checks-1/checks/unit-2.md) were tested as claims.

**Scope.** The whole diff, the rows of the four test files, all 32 mutations, the three checks on the real sources and builds, and fixtures of the reviewer. **Not covered:** the checks on Windows, where no job runs them, the cause of the failure of `configuration.node.test.ts` in the mutator's copy, which Architect D reads, and the implementer's times.

## Findings

#### reviewer-1 (B): in a `js` example, every name after the first on the fence's line is `any`

- **Current behavior.** For `js given a: Spring, b: Spring`, a misspelled member of `a` is reported and the same mistake on `b` passes. A type that doesn't exist, or no type at all, passes too on any name but the first ([readings](checks/unit-2-readings.txt)).
- **In the sources.** `mx-rich-tooltip`'s fence gives `action`, `tooltip` and `dialog`. With `tooltip.clos()` and `dialog.showModl()` in the example, the check passes. A mistake on `action` is reported. It is the only `js` example with more than one name. `ts` examples are right for every name.
- **Evidence of the cause.** `writeScope` writes each name as `/** @type {…} */ const …`, all on one line. TypeScript attaches a JSDoc to a statement that isn't first in the file only when the comment comes after a line break. The parser gives the second statement no type tag, and the constant is `any`. With a line break between the names, every one of these mistakes is reported, and the real sources pass.
- **Requirement.** Property 3: a name that the example doesn't declare _"has its type on the fence's line"_, _"A name with no declaration and no type fails"_, and _"A `js` block is type-checked too"_. The script's own JSDoc and `documentation.md` §5.4 say the same.
- **Why the rows don't show it.** _should give a js block the default export for the fence's line alone_ gives two names, but its mistakes are on the first. _should report a js block's name without a type_ gives one name.
- **Why it is a problem.** The check passes silently on what it says that it reads. The record says that the branch gives the tooltip's three names their types, and two of them have none in effect.
- **Required property.** Each name on the fence's line of a `js` example has its type, and a wrong or missing type fails at any place in the list. A row fails without it.

#### reviewer-2 (C): a row can time out with no fault in the code

- **Current behavior.** In `jsdoc-examples.node.test.ts`, _the command should print an error with its place and exit with 1_ starts a process that type-checks, with the default limit of 5 s. It took 2.8, 3.0 and 3.6 s in three runs of the file alone.
- **Evidence.** It timed out in 2 of the 30 mutation runs, `no address` and `any constructor`, which change other files. The machine's load average was about 34 to 40. It passed in `verify`.
- **Why it is a problem.** The row is in the merge queue's gate, and a slow runner would fail it. In a mutation run, it adds a failure that isn't the mutation's.
- **Required property.** The row fails only when the command does something else than it says.

#### reviewer-3 (C): a color of digits alone in a comment is reported as an issue

- **Current behavior.** `#121212`, `#333333` and `#333` in a comment of a declaration fail the check, as _"a comment names #121212, which a reader of the package can't act on"_.
- **Requirement.** The plan's witness says that a declaration _"with a color such as `#000000`"_ passes. That witness is narrower than it reads: `#000000` passes because it starts with a zero, and the row's other color has a letter.
- **How much it reaches.** No comment of today's builds has such a color. The failure is loud. A color of three digits can't be told from an issue's number by its form.
- **Required property.** A color of six digits passes, or the check's text and the plan say which colors fail.

#### reviewer-4 (C): a correct example fails in a module that exports its default by `export { name as default }`

- **Current behavior.** For `export { Spring as default }` and `export { default } from './b.ts'`, the script writes `import { default as default }`. Each `ts` example of that module then fails at its fence with _"Identifier expected"_, and the export isn't in scope.
- **Requirement.** Property 3: _"with the exports of its own module in scope"_.
- **How much it reaches.** No source of `packages/` has either form today.
- **Required property.** An example that is right passes in such a module, too.

## The contract's properties

| Property | Reading |
| --- | --- |
| 3, `ts` and `tsx` | Holds, except `reviewer-4`. One mistake in each example of the sources is reported at its line, except in `mx-rich-tooltip`. |
| 3, the names on the fence's line | Holds for `ts`. **Fails for `js` after the first name:** `reviewer-1`. |
| 3, `js` without the strict settings, and other languages not read | Hold. An example's names don't reach another example. |
| 3, a part of the root `typecheck` | Holds. |
| 4, the three forms | Hold, also for an overloaded, a private and a declared constructor, a class expression's member and a fence inside a list. |
| 4, where the rule is on | Holds: every `.ts` and `.tsx` file but the declarations. |
| 5, no number in a built `.d.ts` | Holds on the worktree's builds and in `verify`. It reads the files of `tsconfig.declarations.json`. False reports: `reviewer-3`. |
| The repairs | All places of the plan's table are repaired. The runtime code is unchanged: without their comments, the 12 changed sources outside `packages/oxlint-plugin` are the same at the base and the head. |
| The documents and the status sentences | Right, but for what `reviewer-1` makes false. |

**Limits, and no findings.** The examples check doesn't read a block whose fence is on the JSDoc's first line, a `~~~` fence, or a JSDoc that TypeScript attaches to nothing, such as one on a member of a union. It reads no example in a file with CRLF, which `.gitattributes` keeps out of the repository. A bare number of the retired `drag2` scope, such as `D-171`, passes in a declaration. The plan names only the families of `entry.ts`.

## The JSDoc

**Conditions of the old texts.** None is lost. Those of `bind`, `ref` and `declaration-doc.ts` were read from the base before the agent's reply came, and the other two after it.

| JSDoc | What the old text told the caller | In the new text |
| --- | --- | --- |
| `bind` | the `this: void` overload directly above the implementation, on a public and on a private method | in the text, and the example is in the package's README |
| `FocusForwarding` | which element to register, and which adopter needs the trait | unchanged, only the numbers went |
| `ref` | the example's call and its result | the same block, now in the text |
| `tokenSetNames` | upstream's order | unchanged |
| `declaration-doc.ts` | where `export` moves | one sentence |

The three constructors keep their `@param` tags, start with a sentence of their own and link to the class. Each new sentence is true of the code. §§5.1 and 5.4 hold for all of them.

### The `comments` agent

**It was available,** and the launch worked with only the base and the head. It ran on `claude-opus-5-6`, as the definition says, for 62 seconds and 92,911 tokens. **It reports no findings,** and its reading of the lost conditions agrees with the table above.

- **It read whole:** `declaration-comments.ts`, `jsdoc-examples.ts` and their test files, `ActiveDescendant.ts`, `AttributeClaimer.ts`, `Typeahead.ts`, `bind.ts`, `focus-forwarding.ts`, `format.ts`, `jsdoc-form.ts`, `schema.ts`, `variable.ts` and `declaration-doc.ts`.
- **It read in part:** `spring.ts`, `select.ts`, `rich-tooltip.ts`, `Justfile`, `.oxlintrc.json`, the plugin's `index.ts` and its two test files.
- **It didn't find that the header of `jsdoc-examples.ts` is false for `js`** (`reviewer-1`). Reading the code doesn't show that.

The growth report's lines:

```text
packages/material-x/src/select/select.ts | Select | 601 -> 601 words (+0) | growths in a row on main before it: 5, from 512 words
packages/material-x/src/tooltip/rich-tooltip.ts | RichTooltip | 660 -> 660 words (+0) | growths in a row on main before it: 5, from 445 words
packages/core/src/utils/spring.ts | startTogether | 330 -> 330 words (+0) | growths in a row on main before it: 1, from 206 words
packages/macros/src/bind.ts | bind | 94 -> 93 words (-1) | growths in a row on main before it: 1, from 41 words
packages/material-x/src/core/traits/focus-forwarding.ts | FocusForwarding | 88 -> 86 words (-2) | growths in a row on main before it: 1, from 80 words
packages/core/src/utils/AttributeClaimer.ts | AttributeClaimer.constructor | 9 -> 38 words (+29) | no growth on main before it
packages/core/src/utils/Typeahead.ts | Typeahead.constructor | 25 -> 49 words (+24) | no growth on main before it
packages/core/src/utils/ActiveDescendant.ts | ActiveDescendant.constructor | 35 -> 57 words (+22) | no growth on main before it
packages/core/src/utils/spring.ts | Spring | 251 -> 251 words (+0) | no growth on main before it
packages/tproc/src/variable.ts | ref | 46 -> 45 words (-1) | no growth on main before it
packages/tproc/src/store/schema.ts | ManifestTable.tokenSetNames | 12 -> 9 words (-3) | no growth on main before it
```

## Mutations, engines and CI

- **All 32 mutations were run by the reviewer,** and none is read from the implementer's record. The 30 of `unit-2.mutations.ts` come out as predicted at `76eb9a3ed` ([output](checks/unit-2-mutations.txt)). The two of `.oxlintrc.json` were run by hand: with the rule off, its four rows fail, and with the declarations not excluded, those four and `bind-overload`'s row on a declaration file.
- **The unmutated rows pass:** 40 in `.scripts/checks/` and 42 in `packages/oxlint-plugin/tests/`.
- **No run in Chromium, Firefox or WebKit was owed or made.** The four files are Node tests, and the changed sources of the components differ only in comments. The mutator's output names Chromium because its file has to name an engine.
- **`verify` [run 52848552069](https://github.com/ausginer/material-x/actions/runs/52848552069) passes on `76eb9a3ed`.** Its `static` job runs the full `lint`, `typecheck` and `typecheck-declarations`, so the lint that the implementer ran before the merge of `main` is repeated on this head.
- **Baselines:** the unit draws nothing, so there is no proposal.

## Recheck of the repair, at `9723f53a5`

**Verdict: accepted.** `reviewer-1` to `reviewer-4` and #1334 are closed, and `verify` passes on this head. Two new findings, `reviewer-5` and `reviewer-6`, are tier C, and neither holds the merge.

**Read at** `9723f53a5`, 2026-12-30, against `e638dcc2a`. **Scope:** the whole diff of the repair, against `RD-286` properties 3 to 5 and [#1334](https://github.com/ausginer/material-x/issues/1334) r0, and the implementer's [record](../../comment-checks-1/checks/unit-2.md#the-repair-after-the-review), tested as claims. The [readings](checks/unit-2-recheck-readings.txt) and the [fixtures](probes/unit-2-recheck.mts.txt) are this review's.

| Finding | Reading |
| --- | --- |
| `reviewer-1` | Closed. In a `js` list, a misspelled member and a missing type fail at each place, and a wrong type at the first and the last. Types with commas of their own are read right. One mistake on each of `action`, `tooltip` and `dialog` in `mx-rich-tooltip`'s example gives three errors, each at its line. |
| `reviewer-2` | Closed. The limit of 60 s holds for all 30 rows of the file: with 50 ms in its place, all 30 fail. No row timed out in this recheck, with a load average of up to 43. |
| `reviewer-3` | Closed. `#121212` and `#333333` pass, and `#1298` and `#12` are still reported. The script's text on the shorter colors is `reviewer-5`. |
| `reviewer-4` | Closed, with one case left, which the review accepts. See below. |
| #1334 | Closed by its own witness: all 42 rows pass in both runs, and 19 fail in each with the helper of `e638dcc2a`. `reviewer-6` is on the issue's text. |

**The case left of `reviewer-4`.** A default export is in scope under the name of its declaration, and not under the name that the module imports it by. It is a little wider than the record says: `import Spring from './b.ts'` with `export { Spring as default }` is one too, when `b.ts` declares its default with another name or with none. The review agrees to leave it. No source of `packages/` exports a default through `as default` or `export { default }`, also after the trial merge below. An example that meets it fails with _"Cannot find name"_ at its line, so nothing wrong passes, and an import in the example is a way out. Property 3 doesn't say under which name a default is in scope, so the plan needs no change.

### New findings

#### reviewer-5 (C): the comment on `POINTER` says that `#000` is reported, and it isn't

- **Current behavior.** The JSDoc in `declaration-comments.ts` says _"A color of three or four digits alone, such as `#333`, is reported as an issue."_ `#000` and `#0123` pass, because an issue's number doesn't start with a zero.
- **Why it is a problem.** `#000` is the most usual color of that form, and the sentence is wrong for it. It misleads only a person who changes the pattern, and nothing fails because of it.
- **Required property.** The sentence is true of a color that starts with a zero.

#### reviewer-6 (C), on the text of #1334: its property is wider than its witness

- **Current behavior.** Property 1 says that a row's result doesn't depend on `PATH`. With no `node` on `PATH`, and Vitest started by `node`'s full path, 19 of the 42 rows fail with _"exit status: 127"_: `tsgolint.js` starts with `#!/usr/bin/env node`.
- **How much it reaches.** No run of the repository is known to start this way, and the failure is loud. The issue's two witness runs pass, and its evidence names the way that the repair took.
- **Required property.** The issue's property excepts `node` itself. The code needs no change for it.

### The `comments` agent

It ran on `claude-opus-5-6`, for 57 seconds and 55,569 tokens. It read whole `declaration-comments.ts`, `jsdoc-examples.ts` and `support/lint.ts`, and in part the two test files. Its growth report: `No JSDoc of an exported declaration or its member changed.` It found no lost condition, and the diff shows none: the repair removes no sentence.

**It has one finding, on the sentence of `reviewer-5`,** in two parts. The part that the sentence is false for a color with a zero first is confirmed, and is `reviewer-5`. The other part is that the sentence names nothing that the reader does. That isn't a finding of this review: `reviewer-3` asked that the text say which colors fail, and it tells a maintainer that the report on `#333` is known.

### Mutations, engines, CI and `main`

- **All 36 mutations were run by the reviewer at `9723f53a5`,** and none is read from the implementer's record. Each comes out as predicted ([output](checks/unit-2-recheck-mutations.txt)), so the 32 that he didn't repeat on his last code hold there too. The two of `.oxlintrc.json` now run in the mutator's copy, started without `tsgolint` on `PATH`. The 91 unmutated rows pass.
- **No run in Chromium, Firefox or WebKit was owed or made.** The four files are Node tests, and the repair changes no source of a package.
- **`verify` [run 52860947078](https://github.com/ausginer/material-x/actions/runs/52860947078) passes on `9723f53a5`,** with `static`, `windows` and `chromium`.
- **`main` has moved, and the unit still holds on it.** In a trial merge of `3e21ccba5`, which has no conflict, `typecheck` and `typecheck-declarations` pass with the two checks in them, and so do the 91 rows. `oxlint` passes on `material-x`, `core`, the plugin and `.scripts/`. The full `lint` on the merge is the merge queue's.
- **Baselines:** the unit draws nothing, so there is no proposal.

### Not covered

- The parts of the unit that the repair doesn't change, except through the mutations and the trial merge.
- A dispatched run of `mutations.yml`, which #1334 doesn't read either.
