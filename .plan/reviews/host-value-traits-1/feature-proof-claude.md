# Core without `useCheckable` and `useValuable` — feature proof

**Files were read at:** `b3bfaf969` (`core/host-value-traits-1`, slot `e`, clean, equal to `origin`), the head of [#1373](https://github.com/ausginer/material-x/pull/1373). **Diff reviewed:** `55b8f56d5`, which is `origin/main` and the merge base, to `b3bfaf969`. **Records read at the same commit.**

**Governing records:** [#1364](https://github.com/ausginer/material-x/issues/1364) r1, [`repo:RD-297`](../../decisions/RD-297.md) and the [plan](../../host-value-traits-1/host-value-traits-plan.md).

**Verdict: accepted, with no finding.** `verify` passes on `b3bfaf969` ([run 53180699795](https://github.com/ausginer/material-x/actions/runs/53180699795)).

## Scope

**Covered:** every property of #1364 and `repo:RD-297`, what the plan says it read and what the change gives, the packages, the site and the documents for the two names, and the affected tests in the three engines. The readings are in [`checks/readings.txt`](checks/readings.txt).

**Not covered:** the whole suite in Firefox and WebKit, which the merge queue runs. I didn't repeat core's whole suite or the root typecheck, and read both from `verify`. The unit changes nothing that a visual row draws, so it owes no baselines proposal, and none was inspected.

## Property by property

| Property | Reading |
| --- | --- |
| `repo:RD-297` 1: neither function is exported, with no alias, shim or deprecation | Holds. The built declarations and scripts of both modules export neither. |
| `repo:RD-297` 2: every other export and both subpaths stay | Holds. I built core with the base's sources and with the head's. Of its 102 files, only the script, the declarations and the source map of the two modules differ. `Checkable`, `CheckableProps`, `Valuable` and `ValuableProps` are still exported, and `package.json` and `files.json` are unchanged. |
| #1364 1: the README gives `Checkable` only `checked: boolean` | Holds, at line 104, and the trait declares `checked` alone. The lines for `Disableable` and `Valuable` are right too. |
| The decision's status sentence | Names #1373. |

## What named the two functions

- **In the packages, the site and the documents:** nothing at the head. At the base, only the two declarations.
- **In `.plan/`:** dated records and saved outputs, which are true on their dates.
- **On other branches:** no open pull request uses either function. #1362 merges with this branch with no conflict.

## What stays is right without them

- **The imports that are left are all used,** and `transfer`, `via` and `useAttributes` still have callers.
- **Every other `use*` function of core's traits has a caller in material-x,** as the decision says.
- **The JSDoc of the two traits and their props types** is unchanged, true, and names neither function.

## Comments

The `comments` agent read `checkable.ts`, `valuable.ts` and `useAttributes.ts`, and has no finding. Its growth report: _"No JSDoc of an exported declaration or its member changed."_

Two JSDoc blocks go, each with its function. My own list of their conditions has one: `useCheckable` wires no form internals and no custom states. It was about that function alone, so no caller loses it.

## Engines and mutations

The affected files pass in Chromium, Firefox and WebKit, run one at a time. Nineteen rows of `CheckableCore-a11y.browser.test.ts` run in Chromium alone, by their own condition, which the unit doesn't change.

**No mutation was repeated, and the implementer's record has none.** The properties are about exports and have no mechanism at run time. Their witness is the comparison of the two builds, and it tells the base from the head. The plan adds no test for the absence, and I agree: the two builds already show it.
