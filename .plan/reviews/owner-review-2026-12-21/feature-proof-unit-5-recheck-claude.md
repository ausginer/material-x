# Unit 5 of the owner's review, the rules in `CONTRIBUTING.md`: recheck

**Files read at `9e291c90d`,** the head of `contributing/owner-review-rules-1` (#970), in slot p. The diff that I rechecked is `90aaf275d..9e291c90d`. Written by the reviewer on 2026-12-22, on the coordinator's task. It follows the [review](feature-proof-unit-5-claude.md) of `711bbc7b8`.

**Verdict: accepted at `9e291c90d`,** with `verify` still running there, and nothing merges before it passes. All eight findings are repaired, and the split of the Change record is true. Two new findings of tier C go to the architect, and neither blocks the merge.

## The eight findings

| Finding | State | Reading |
| --- | --- | --- |
| `reviewer-1`: the observers | **Repaired** | The list has each observer that `RD-207` property 5 keeps, and no other. The bullet on known attributes points to it. The sortable item's handle and the search view's nested results are named |
| `reviewer-2`: the example of an alias | **Repaired** | `host.shadowRoot` is no longer the example, and the shadow root and an event's fields have rules of their own |
| `reviewer-3`: ordinary variables | **Repaired** | The rule limits a second name. A computed number, a new object and an arrow function are outside it, in the text and in `RD-206` property 1. The decision's title isn't changed (`recheck-2`) |
| `reviewer-4`: `@ydinjs/drag` | **Repaired for drag** | Its variables stay, by `RD-206` property 6. Other packages have the same gap (`recheck-1`) |
| `reviewer-5`: the place of a hook | **Repaired** | The text agrees with _Shadow tree structure_, with _Naming_ and with the places on `main`: the shared cores, `core/animations/`, `core/polyfills/`, `core/elements/` and the two traits' hooks. The plan's unit 7 says what stays |
| `reviewer-6`: every parameter | **Repaired** | The rule is on an event's fields, as the owner ruled. The five functions that I named stay as they are |
| `reviewer-7`: the exception for `internals` | **Repaired** | The text has `RD-204` property 1's exception, and cites `RD-209` for the name `host` |
| `reviewer-8`: `use` and `ChildContext` | **Repaired** | The text says that `use` and `internals` are `@ydinjs/core`'s, and names `useChildContext` and `useChildren` with their folder. `ChildContext` is the protocol and the type of its token, as in the code |

`RD-204` itself didn't change after `711bbc7b8`. The text moved to it, and it needed no change.

## New findings

### Other packages destructure a parameter in a statement: `recheck-1`, tier C

- **Current text.** Each name in a statement that destructures a parameter is an alias, for every package and every kind of parameter. Only the variables that `@ydinjs/drag` has already are said to stay.
- **Current behavior.** Five other packages have 16 such `const` statements on `main`: `vite-traits-plugin` 7, `macros` 4, `mutator` 2, `vite-custom-element-assets` 2 and `tproc` 1. Examples are `const { expression } = decorator` in `macros/src/expand.ts:301` and `const { ctx, cls, name } = ref` in `vite-traits-plugin/src/composition/trait-class.ts:595`. No unit covers them: units 6 and 7 change `core` and `material-x`.
- **Evidence.** The repository's own `ydin/no-alias`, run over a copy of the source of nine packages. I read each reported place in these five.
- **Whose.** I missed them in the review, where `reviewer-4` named drag alone. The text at `711bbc7b8` covered them too.
- **Required property.** The text is true of every package that it covers: it says what happens to the older statements outside drag, or which packages the rule is for.

### The title of `RD-206` still limits every new variable: `recheck-2`, tier C

- **Current text.** The title says _"A new local variable holds a call's or a getter's result or the earlier state of something that changes"_. Property 1, as amended, limits only a variable for a value that already has a name.
- **Why it is a problem.** `CONTRIBUTING.md` tells a reader to list a scope's decisions by title, and this title still says what `reviewer-3` found.
- **Required property.** The title and property 1 say the same.

## The split of the Change record

**It is true.** Each point that a row gives to the owner is one that the records give him, and each point of the review's list is now on the side of the decisions, or its sentence is gone.

- **Shape:** the straight assignment of a found element to its field isn't in `RD-206`'s sentence on what is the owner's. His own edit of `snackbar.ts` does it, so the row is right.
- **Component encapsulation:** _"with the exceptions that he named"_ is `RD-207`'s attribution, and the text has all of them now.
- **Two rules are on neither side.** The rows don't mention that a size measurement isn't a reason for an alias (`RD-206` property 5), or that a hook returns only what its caller uses and a shared value stays in the constructor (`RD-205` property 3). The records don't say whose these are. The rows make no false claim, so this isn't a finding.

## The other new sentences

- **Q1 of `RD-206` doesn't hold the merge.** Property 6 settles drag's old variables until the answer, and a new one follows the two cases. Its facts are right: `{ x, y }` in `drop-targets.ts` has no comment and comes before a loop, and `values` in `rect-index.ts` and `operation` in `session.ts` are read in no loop.
- **_"The rules below apply instead"_** is slightly wider than `RD-206` property 1. The decision replaces the case of a getter, and the text can be read as replacing the case of a later write too. I found no place on `main` where the difference matters.
- **`contributing-text.md`** and `CONTRIBUTING.md` agree word for word, by a script. The table of rulings describes the changes as they are.

## For unit 7

These follow from the rules, and the plan's lists don't name them:

- `useTextFieldARIA` in `text-field/TextFieldCore.ts:146` is a hook declared above the class, and isn't one of a shared core's two functions.
- `const chip = event.target as ControlledElement` in `chip/chip-set.ts:95` and `const child = event.target as C` in `core/utils/useChildren.ts:143` are second names for an event's field. No lint rule reports them.
- `ydin/no-alias`'s message for a parameter offers reading in place only when the function also uses the parameter whole. `RD-206` property 4 now allows it for any parameter that isn't an event.

## What ran, and what didn't

- **`oxfmt --check`** on the unit's files and **`git diff --check`** pass.
- **`ydin/no-alias`** over a copy of nine packages' source, outside the repository.
- **No test, no mutation and no engine ran:** the unit changes no code. It has no baselines proposal and owes none.
- **`verify` was still running on `9e291c90d`** when I wrote this.

## The last change, at `719b0d144`

**Read on 2026-12-22:** the delta `9e291c90d..719b0d144` alone, on the coordinator's task.

**Verdict: accepted at `719b0d144`,** with `verify` still running there, and nothing merges before it passes. Both findings are repaired, and I found nothing new.

| Finding | State | Reading |
| --- | --- | --- |
| `recheck-1`: other packages | **Repaired** | Outside `core` and `material-x`, the older variables stay, in the text, in `RD-206` property 6 and in the plan. That covers the 16 statements and drag. A new variable follows the rule in every package |
| `recheck-2`: the title of `RD-206` | **Repaired** | The title limits a second name for a value, as property 1 does. No other document repeats the old one |

- **The second sentence in _Shape_** now says _"in place of the first case"_, as `RD-206` property 1 does.
- **The Change record is true.** The second part of the four rows says that the decision doesn't call these points the owner's, which is all that the records show. The two rules that the rows left out are there: a size measurement, and what a hook returns and what stays in the constructor.
- **The plan's unit 7** has the three places that this report named. The two for `event.target` are at the lines that it gives.
- **`contributing-text.md` and `CONTRIBUTING.md`** agree word for word, by the script. `oxfmt --check` and `git diff --check` pass. No test, mutation or engine ran.
