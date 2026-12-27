# #932, the repository's oxlint plugin: recheck of reviewer-1 and reviewer-2

**Files read at `6bf932588`**, the head of `repo/oxlint-plugin-1` and of #932, in slot o. The delta is `792d2d536..6bf932588`. Written by the reviewer on 2026-12-22.

**Governing records:** my [feature proof](feature-proof-unit-3-claude.md) at `4e22ba920`, the architect's ruling [`repo:RD-216`](../../decisions/RD-216.md), and the ruling's paragraph in the [plan](../../owner-review-2026-12-21/owner-review-plan.md#unit-3-the-lint-plugin).

**Verdict: accepted at `6bf932588`,** with `verify` still running there. `reviewer-1` and `reviewer-2` are closed, the comment agrees with the ruling, and there is no new finding.

## Scope

- **Read:** the whole delta. Outside the records it changes a comment in `eslint.config.ts` and adds three rows to the plugin's tests. No rule and no configuration changes, so the rest of the feature proof stands.
- **Not read:** `RD-216`'s speed readings, which I didn't repeat. The choice is the architect's.
- **CI:** `verify`'s run [51001707302](https://github.com/ausginer/material-x/actions/runs/51001707302) had just started at my last look. The coordinator follows it. Run 50996153439, which the feature proof names as in progress, was cancelled: my push of the proof, `792d2d536`, started a newer run for the same pull request. So no full run has passed on this branch yet.

## reviewer-1, the comment: closed

The comment now says that the repository allows `for…in`, naming `RD-216`, and that oxlint's `no-labels` and `no-with` refuse the other two. That is what the plan's ruling asks for. A scratch file in drag's `src`, with drag's own configurations, agrees with `RD-216`:

| Statement | `RD-216` | oxlint | ESLint |
| --- | --- | --- | --- |
| `for…in` over a record | 1, allowed | passes | passes |
| `for…in` over an array | 2, refused | `typescript/no-for-in-array` | `@typescript-eslint/no-for-in-array` |
| a label | 4, refused | `no-labels` | passes |
| `with`, in a `.cts` file | 4, refused | a parse error | not run |

oxlint's parser refuses `with` in a TypeScript file before `no-with` runs. The result is the same.

## reviewer-2, the rows: closed

The package has 30 rows, and all pass. Each part of the scope now has a row that fails alone when it is lost:

| Mutation of the root's override | Row that fails                          |
| ------------------------------- | --------------------------------------- |
| `.mts` lost                     | _"should be on in src/fixture.mts"_     |
| `.cts` lost                     | _"should be on in src/fixture.cts"_     |
| `.d.ts` no longer excluded      | _"should be off in a declaration file"_ |

The third row also lints the same code as a `.ts` file, where the rule reports it, so it can't pass on code that the rule accepts anyway.

## Other checks

The plugin's lint and typecheck pass, and so does the lint of `eslint.config.ts`. The changed files are formatted. The register test, `.scripts/entry.node.test.ts`, passes with `RD-216`. No browser ran, and there is no baselines proposal.
