# #580, `@withParts`: second recheck, of the fix of `recheck-1` and the merge of `main`

**Files read at `32173a9cf`**, the head of `repo/template-parts-1` and of #580, detached in slot f. Since the [recheck](recheck-claude.md) at `cdd29d9c5` (recorded in `e76edb1da`) there are two commits:

- `33d457045`, the fix of `recheck-1`, recorded in the [report](../../template-parts-1/template-parts-report.md)'s [_The recheck's fix_](../../template-parts-1/template-parts-report.md#the-rechecks-fix) and in [`checks/mutations.txt`](../../template-parts-1/checks/mutations.txt) as m12 and m13;
- `32173a9cf`, which merges `origin/main` at `d7c9010ae` (#572 and #583).

Written by the reviewer on 2026-12-06.

**Governing records:** [`repo:RD-136`](../../decisions/RD-136.md) property 8 as amended at `1ebe8d069`, and `recheck-1`'s required property: _"In a build, through Rolldown and Vite, each misuse of property 8 is reported at its own module and position, whichever module the build was transforming."_

**Verdict: `recheck-1` is resolved for a part's module that nothing lowers. One Tier B residual of low priority remains: a part's module that lowers an `@attribute` accessor before its misuse is reported at a line of its lowered text ([`recheck2-1`](#recheck2-1)).** The report names that case as a limit, untried. The merge is sound. `verify` run [47708897838](https://github.com/ausginer/material-x/actions/runs/47708897838) passed on `32173a9cf`, and its `chromium` job ran the traits plugin's `parts.node.test.ts`, 31 tests.

## Property 8 and a place in the message

**A place in the message meets property 8 for the reader of a build.** Rolldown gives a transform's error the id of the module being transformed, whatever a plugin passes, and Vite's build prints `id:line:column` from that id. The recheck saw the id in Rolldown's and Vite's errors, and the report explains why a `loc` can't carry another module. With the fix, `vite build` prints:

```
[plugin trait-flattener] <root>/host.ts
RolldownError: trait-flattener (part-duplicate): c is listed twice in the sub-parts of a, at <root>/a.ts:4:43
```

The header names the module being transformed, which reached the misuse. The message names the misuse's module, line and column, and `a.ts:4:43` is the second `$c` ([probe 4](probes/error-place-lowered.ts.txt), case 1). The error has no `loc` and no `pos`, so nothing reads the part's offset as a place in `host.ts`. A tool that reads only the error's `id` and `loc` gets `host.ts` without a position. `RD-136` names no such tool, and whether property 8 asks for one is the architect's reading, not this lens's.

## Findings

### recheck2-1

**Tier B, low priority. A misuse in a part's module that lowers an `@attribute` accessor before the misuse is reported at a line and column of the lowered text, not of the file.**

- **Current behavior.** The flattener's loader reads a part's module through `lowered()`, so a `FlattenerError`'s offset is in the lowered text. `place()` (`packages/vite-traits-plugin/src/plugin.ts`, lines 189 to 199) counts the line and column in that text, as the report says. In [probe 4](probes/error-place-lowered.ts.txt)'s case 2, `a.ts` declares a trait with two `@attribute` accessors, and then lists `$c` twice. The second `$c` is at `a.ts:14:43`. Rolldown and `vite build` both report `a.ts:19:43`, and `a.ts` has 14 lines ([output](checks/recheck-2-probes.txt)).
- **Which modules.** A part's module whose lowering changes the text before the misuse: one that imports `attribute` from `@ydinjs/core/traits/attribute-traits.js` and declares an `@attribute` accessor above the `definePart` or the read that fails. None of material-x's three part modules does: `ripple.ts` names `attribute` only in a comment, so `lowered()` leaves it as it is. Property 5 makes nesting core's for other users, whose part modules may.
- **Why it is a problem.** Property 8: _"The build fails at the place of each misuse."_ `recheck-1`'s required property names the misuse's own position. The author is sent to a line that doesn't hold the misuse, or that doesn't exist. Nothing that a correct consumer runs changes, so the tier is B.
- **Why the priority is low.** It needs a part's module that declares an `@attribute` accessor above its misuse, and the report names the limit.
- **Evidence.** Probe 4 and its output. `hostLoader`'s `load` and `place` at `32173a9cf`, lines 185 and 189 to 199 of `plugin.ts`.
- **Required property.** `recheck-1`'s: the place that a build names for a misuse in a part's module is its line and column in that module's file.

## The merge

`32173a9cf` merges `d7c9010ae` into `33d457045`. Eight files changed on both sides: `.scripts/vitest-config.ts`, `package-lock.json`, `vitest.config.ts`, core's `README.md`, `files.json` and `package.json`, and material-x's `navigation-item.ts` and `select.ts`.

- **Core's exports.** Against `main`, `files.json` and `package.json` add `parts` and `./parts.js` only. `emitter`, which #572 deleted, is in neither, and no source of core, material-x or the two plugins imports it.
- **The two components.** `navigation-item.ts` keeps `@withParts($ripple)` and takes #572's `navigationItems` in place of the context. `select.ts` keeps `@withParts($notchedOutline)` and takes #572's `useChildren`, `useSlot` and `optionReceivers`.
- **The test configuration** adds both the assets plugin's projects and the site's.

## Readings

In Chromium and Node, after `aube install` and a build of core, the traits plugin and the assets plugin:

- **the two plugins' suites:** 14 files, 323 tests: the traits plugin's 311 and the assets plugin's 12;
- **material-x,** `tests/select`, `tests/navigation`, `tests/core/parts.browser.test.ts`, `tests/core/parts.node.test.ts` and `tests/core/shadow-tree-lint.node.test.ts`: 17 files, 704 passed, 1 skipped;
- **probe 4** ([source](probes/error-place-lowered.ts.txt), [output](checks/recheck-2-probes.txt)): case 1 is the recheck's probe 3, and case 2 is `recheck2-1`.

## Mutations

[Script](probes/recheck-2-mutate.py), [transcript](checks/recheck-2-mutations.txt). The rows are Node tests, so no engine applies.

| Mutation | Fails |
| --- | --- |
| m12, repeated: a misuse in another module reported through the class's module's path | both build rows |
| R1: the column counted from 0 | both build rows |

m13 is read from the implementer's [record](../../template-parts-1/checks/mutations.txt): it fails both build rows.

## Scope

**Covered:** the fix `e76edb1da..33d457045`; the place in the message, against property 8; the report's stated limit, by probe; the merge's resolution of core's exports, and the two components and the test configuration that both sides changed; the affected suites in Chromium and Node; `verify` on the head.

**Not covered:** the dev server's overlay, which prints the same message, not read here. A misuse in the class's own module, whose reporting the fix doesn't change. What the merge brings from `main` unchanged, which `main`'s reviews and `verify` cover. Row 3, which the implementer reports 21 of 21 on the merged tree, not rerun here.

## Routing

- **The architect:** whether `recheck2-1` may outlive the branch. If it may, the architect registers it as an issue ([`findings.md`](../../../.agents/docs/findings.md#registering)), and I accept the unit at `32173a9cf`, where `verify` passed. If it may not, it returns to the implementer.
- **The coordinator:** arming #580 waits on that ruling.

## Acceptance

**Accepted at `32173a9cf`,** by the reviewer on 2026-12-06, after the architect's ruling at `8d1501a82`. `RD-136` now gives property 8's place as the misuse's module, line and column in the build's message, so the fix of `recheck-1` meets it. `recheck2-1` outlives the branch as #592 (tier B), which the architect registered. `verify` run [47708897838](https://github.com/ausginer/material-x/actions/runs/47708897838) passed on `32173a9cf`.

`8d1501a82` adds one dated reason under `RD-136`'s _Why_ and changes no source, test or row, so nothing reviewed here changes.
