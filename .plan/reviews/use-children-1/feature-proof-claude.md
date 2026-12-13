# PR #740, useChildren on core's connection hook and the array copy in useSortable: feature proof

**Files were read at:** `1c74edfaf`, the head of `material-x/use-children-1` and of PR #740, in slot d, clean and equal to `origin`. **Change reviewed:** `ec2af672e`, against the merge base `3a8f000fd`. Each mutation was reverted after its run, and `git status` was clean before this record was written.

**Governing records:** #738, a queue issue, whose contract is the [plan](../../use-children-1/use-children-plan.md): rulings 1 to 3 at `c6ad06a51`, and ruling 4 with W-3's amended row at `90c3b67de`. The ruling's evidence is [`checks/w3-rebased.txt`](../../use-children-1/checks/w3-rebased.txt). The implementer's [report](../../use-children-1/report.md) at `1c74edfaf`.

**Lens:** feature proof. Every claim comes from my own reading or from a run I made.

**Verdict: #740 is accepted at `1c74edfaf`.**

- **The change is the plan's _The work_, and nothing else.**
- **Every witness discriminates in the three engines.** W-3 fails under both of its mutations in Chromium, Firefox and WebKit, 4 runs of 4 each. W-1's `r1` and `upgrade` fail their rows in each engine.
- **W-1 and W-2 pass,** with no existing row changed. They pass in Chromium locally, and in Firefox and WebKit in `verify` run `49051059549`, which passed on the head.
- **The size reading reproduces** byte for byte.
- **No findings.**

## Scope

- **Read:**
  - `git show ec2af672e`;
  - `useChildren.ts` and `useSortable.ts` at the head;
  - the callers in the plan's audit table, spot-checked at `select/select.ts`'s `update`, and `useSortable`'s every use of `items`;
  - the report and its `checks/`;
  - `3a8f000fd..origin/main` in `packages/material-x/src`, `packages/core/src` and `packages/drag/src`, for a new caller.
- **Ran, in slot d at `1c74edfaf`, after the root's `just _package-builds`, one engine at a time.** Two other slots' `node`-project vitest runs were alive and idle.
  - **The affected files, unmutated, in Chromium:** W-1's three files and W-2's suites, 42 browser files. All pass: 1412 rows and 1 skip, the implementer's count ([`checks/unmutated-chromium.txt`](checks/unmutated-chromium.txt)).
  - **The mutations,** in Chromium, Firefox and WebKit ([runner](probes/run.sh.txt), [output](checks/mutations.txt)). There are four, and all were repeated in the three engines, so none is read from the implementer's record alone:
    - W-3 at the head, `useSortable` storing `current` without a copy;
    - W-3 at the base sources (`useChildren.ts` and `useSortable.ts` at `3a8f000fd`), under the recheck's `nocopy`;
    - W-1's `r1` and `upgrade`, which are custom element and slot timing.

    W-3 also ran unmutated, at the head and at the base sources, 4 runs each.

  - **W-4:** `aube exec just size --json` at the head and with the two files at `3a8f000fd`, in one session ([`checks/size.txt`](checks/size.txt)).
- **CI:** `verify` run `49051059549` on `1c74edfaf`, a `pull_request` run with every job green ([`checks/ci.txt`](checks/ci.txt)). It is a full run of 265 files in each engine. The 42 browser files of W-1 and W-2, W-3's file among them, pass in its `firefox` and `webkit` jobs.
- **Not covered:**
  - Safari, as the plan says;
  - the time of an in-order insertion, which is the plan's _Not read_;
  - the cause the report gives for `tabs/tabs` (+9) and `tabs/link-tabs` (+30), Brotli's context. I reproduced the figures, not their cause;
  - the tree merged with `origin/main` at `2488572dd`. `git merge-tree` merges it without a conflict, and GitHub reports the pull request as clean. No caller of `useChildren` is new on `main`: `main`'s change to `button-group/button-group.ts` moves the squeeze springs to the native element and keeps no children array.
- **Baselines:** the unit changes nothing that a visual row draws, has no `record-baselines` label, and records no proposal. No baselines inspection is owed.

## The change against the plan

| _The work_ | At the head |
| --- | --- |
| 1. `useConnected(host, read)` in place of `use(host, { connected: read })`, and `use`'s import goes | Done. The import path is the one that the other eight material-x call sites use, and `ControlledElement` stays a type import |
| 1. `shared` goes, with its four assignments and the copy before the append | Done: the release's and the read's assignments, the getter's, and the copy in the join by announcement. A join appends in place. A read (`children = next`) and a release (`children.filter(...)`) still replace the array |
| 1. The array's contract in `ChildrenCallbacks.update`'s JSDoc and in `useChildren`'s return value | Done, in ruling 2's words. `@returns` refers to `update`'s contract |
| 1. The `slotchange` listener and the capture listener don't change | Unchanged (ruling 1) |
| 2. `useSortable`'s `update` stores a copy when its comparison finds a change, with the reason | `items = [...current]` inside the changed branch only, with a comment naming drag's hold until the drop. `items` is assigned nowhere else, and starts as `[]` |
| 3. No other caller changes. A caller new since `3a8f000fd` is audited | No other source file changes. `origin/main` has no new caller (the report read `ee813207c`; I read `2488572dd`) |

The unit changes no decision, no README and no `custom-elements.json` entry, as the plan's end condition says.

## The witnesses

| # | Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- | --- |
| W-3 | none, at the head | 4 of 4 pass | 4 of 4 pass | 4 of 4 pass |
| W-3 | `useSortable` stores `current` without a copy, at the head | 4 of 4 fail | 4 of 4 fail | 4 of 4 fail |
| W-3 | none, at the base sources | 4 of 4 pass | 4 of 4 pass | 4 of 4 pass |
| W-3 | `nocopy`, at the base sources | 4 of 4 fail | 4 of 4 fail | 4 of 4 fail |
| W-1 | none, at the head | 40 pass | 40 pass | 40 pass |
| W-1 | `r1` (`useChildren.ts` as at `33341b195`) | 4 fail | 4 fail | 4 fail |
| W-1 | `upgrade` (the read's `customElements.upgrade()` loop put back) | 1 fails | 1 fails | 1 fails |

- **W-3's row is ruling 4's amended row:**
  - it lifts A of A, B and C, removes C, and nudges the pointer within A's row;
  - it appends D after B, moves the pointer below D, and reads D's row and the committed order;
  - it expects `MOVING` and `["B","D","A"]`.

  Each failing run, under either mutation and in each engine, reads D's row as `{animations: 0, off: 0}`, not one animation. The drop isn't what fails, as ruling 4 says. So the row reads the displacement that `SortableConfig.items`'s contract protects, and it now does so in Firefox and WebKit too, which the plan's _Not read_ left open.

- **W-1's mutations fail the rows that the plan names.**
  - `r1` fails _"should read the slot of %s as often for 200 children as for 50"_ for `mx-connected-button-group`, `mx-navigation-rail`, `mx-select` and `mx-sortable-list`.
  - `upgrade` fails _"should construct and connect no page element nested in slotted content while it reads its slot (#611)"_. That row looks for `useChildren` on the stack, so `read` is still a frame of `useChildren.ts` when `useConnected` calls it, in each engine.
- **These agree with the report's Chromium readings,** row for row.

## W-4: the size

My reading equals the report's table in every row: `complete` is 54453 B at the base and 54421 B at the head, −32 B in Brotli. The other 45 of the 56 rows don't change. The table lists ten entries that reach `useChildren`, and `complete`, as the plan asks, and gives a reason for each delta. No row has a ceiling here (`CONTRIBUTING.md` §15).

## Findings

None. The feature proof found no defect at `1c74edfaf`.

## Next

#740 is accepted at `1c74edfaf`, and `verify` passed there. A head that merges `main` or changes more than records owes a recheck of what it changes.
