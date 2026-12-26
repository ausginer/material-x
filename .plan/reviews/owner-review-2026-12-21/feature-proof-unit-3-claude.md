# #932, the repository's oxlint plugin: feature proof

**Files read at `4e22ba920`**, the head of `repo/oxlint-plugin-1` and of #932, in slot o. The delta is `cd8ac593c..4e22ba920`. Written by the reviewer on 2026-12-22.

**Governing records:** [`repo:RD-209`](../../decisions/RD-209.md) properties 1 to 6, [`repo:RD-136`](../../decisions/RD-136.md) property 11, [`repo:RD-150`](../../decisions/RD-150.md) property 4, and the [plan](../../owner-review-2026-12-21/owner-review-plan.md#unit-3-the-lint-plugin)'s unit 3. The implementer's record is [`unit-3.md`](../../owner-review-2026-12-21/unit-3.md), with [`checks/unit-3.txt`](../../owner-review-2026-12-21/checks/unit-3.txt).

**Verdict: accepted at `4e22ba920`,** with `verify` still running there. No finding blocks the unit. `reviewer-1` and `reviewer-2` are tier C. One question goes to the architect: whether the repository refuses `for…in`.

**The two claims:**

- **The moved rules report the same places as before: holds.** On my own corpus, on every tracked file's scope, and on RD-150's witness.
- **`no-restricted-syntax` could be turned off without losing a wanted check: holds against the base.** The unit loses nothing. But the ban on `for…in` was lost earlier, in #580 and #653, and no record says that anyone chose that.

## Scope

- **Read:** the whole delta, the lint configuration of every package at both commits, and the history of `no-restricted-syntax`.
- **Not run, from the record or CI:** the editor (`oxlint --lsp`) and `just oxlint-migrate` are the implementer's readings. The root `just lint`, `just typecheck` and `just fmt-check` are `verify`'s `static` job, which passed.
- **No browser and no baselines:** the unit changes no source that a browser loads, and has no proposal.
- **CI:** `verify`'s run [50996153439](https://github.com/ausginer/material-x/actions/runs/50996153439) was in progress at my last look. `static`, `docs` and `measurements` had passed. `chromium`, `firefox` and `webkit` were running. The coordinator follows it.
- **The base:** #925's branch has moved past `cd8ac593c` since. I didn't read this unit against the newer commits.

## The move

The [readings](checks/unit-3-readings.txt) hold each comparison.

- **The same reports.** My [corpus](probes/unit-3-corpus.ts.txt) has shapes that the implementer's file doesn't: optional and non-null calls, type arguments, `super`, private names, compound assignments, class expressions, abstract, static and computed members, nested classes, and ESLint's disable comments. In 33 files that both linters read, each linter gives 456 reports, at the same lines and columns and with the same messages.
- **The same files.** The overload rule was on for 1154 tracked files and is on for the same ones, without the deleted test. It gains the new package and the 15 fixtures of `vite-traits-plugin`, as the record says. The added-nodes rule is on for the same 228.
- **The same witness.** `@bind` removed from `Gesture`'s `raise`, or replaced, is reported on the same line by both.
- **Nothing else moved in ESLint.** Over 2016 files, `no-restricted-syntax` is the only rule whose configuration differs.

## The properties

| `RD-209` | Reading |
| --- | --- |
| 1, the package | **Holds.** Private, run from its TypeScript source, and loaded by the root's file in every package |
| 2, the rules, off | **Holds.** Turned on in a copy, they report 21, 7, 11 and 24 places, as the record says, and none in a story or a test |
| 3, a suppression | **Holds.** It covers the next line alone. oxlint also accepts one without a reason, which the decision leaves to a review |
| 4, the two checks move | **Holds,** as above |
| 5, on at `error` | **Holds.** The two rules that are on report nothing in the tree |
| 6, a test for each rule | **Holds.** 27 of 27 rows pass with `aube exec just test`, and they run the installed oxlint |

## Findings

### reviewer-1 — `eslint.config.ts` says that the repository doesn't take a ban that it partly has (tier C)

- **Current behavior.** The comment above `'no-restricted-syntax': 'off'` says that the rule _"bans `for…in`, labels and `with`"_ and that _"the repository doesn't take the ban"_.
- **Why it is a problem.** It is false for two of the three. `.oxlintrc.migrated.json` sets `no-labels` and `no-with` to `error`, and oxlint reports a label at the base and at the head. For `for…in`, it states a decision that no record holds (the question below). A reader who trusts it could remove the two rules or write a `for…in`.
- **Evidence.** Section 4 of the [readings](checks/unit-3-readings.txt).
- **Required property.** The comment says what the repository refuses, and where.

### reviewer-2 — Two parts of the overload rule's scope have no row (tier C)

- **Current behavior.** The package's tests still pass, 27 of 27, when the root's override loses `.mts` and `.cts`, and when it no longer excludes `.d.ts`.
- **Why it is a problem.** `unit-3.md` says that the tests run the repository's configurations _"for the scopes of the two rules that are on"_. These two parts can change unseen. Today neither has an effect: the tree has no `.mts` or `.cts` file, and its two `.d.ts` files have no such overload.
- **Evidence.** Section 7 of the readings.
- **Required property.** Each part of a scope that the configuration states has a row, or the record says which have none.

## For the architect: does the repository refuse `for…in`?

This is older than the unit and doesn't block it.

- **It was refused.** `eslint-config-vaadin`'s entry reported it. #27 repaired the one place, in `vite-traits-plugin/src/analyze.ts`, to meet the rule ([report](../../ci-verification-1/ci-verification-report.md)).
- **It stopped by a side effect.** #580's list replaced the entry for material-x's source, and #653's for every TypeScript file. RD-136 and RD-150 don't mention it.
- **Nothing refuses it now.** oxlint has `guard-for-in` off, and `no-for-in-array` covers arrays alone.
- **The tree still meets the ban.** The files that the overload rule reads have no `for…in`, label or `with`, so refusing it again needs no change of source.

The answer decides what `reviewer-1`'s comment says about `for…in`.

## The mutations

**No engine ran.** The package's rows are Node rows. I ran 18 mutations, each alone, with the package's 27 rows: 16 fail the rows that name them, and two survive (`reviewer-2`). Four repeat the implementer's: each rule off, `tokens.ts` not excluded, and `no-alias` counting a `let`. I read his fifth, a module's constant, from his record.
