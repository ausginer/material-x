# A button's own colour, size and shape win over its group's — recheck

**Files were read at:** `93424cfab` (`material-x/group-own-value-1`, slot `i`, clean, equal to `origin`), the head of #868. **Repair reviewed:** `5ef2a27d6` to `93424cfab`: `0ab3bfffe` (the site's entries, `readControls`, `checkContent` and rows), `574f2531e` (the note and `checks/site-controls-mutations.txt`), `93424cfab` (`RD-195`'s status sentence). **Requested by** the coordinator, after the [feature proof](feature-proof-claude.md) at `83d374cfa` didn't accept the unit.

**Governing records:**

- #802 r3, read with `node .scripts/finding.ts 802 r3`, which accepts it as the current revision.
- `repo:RD-195`, `repo:RD-194` and `repo:RD-126` at `5ef2a27d6`. Between `5ef2a27d6` and the head, only `RD-195`'s status sentence changes: _"**Implemented** by #868 for #802's part"_.
- The [plan](../../group-own-value-1/group-own-value-plan.md)'s _The site's controls (amended 2026-12-19)_, readings 15 to 18, and the [note](../../group-own-value-1/group-own-value-note.md).

**Lens:** recheck of the feature proof's `reviewer-1`, under the ruling. The commands and outputs are in [`checks/recheck-checks.txt`](checks/recheck-checks.txt). Nothing in the tree is changed. The rest of the feature proof stands, as the coordinator says: the remediation changes no file of material-x.

**Verdict: not accepted.** At its own base, the repair implements #802 r3 property 9 and `RD-195` properties 1 to 4 and 6, and each of the plan's mutations fails its rows in the three engines. `reviewer-1` is repaired on that tree. But `verify` has no reading on the head, because #868 conflicts with `main` in the files that the repair changes (`recheck-1`). That conflict comes from `repo:RD-191`, now on `main`, which `RD-195` contradicts for an attribute whose absence an entry doesn't offer (`recheck-2`, tier B, routed to the architect).

## Scope

**Covered.**

- A reading of the four entries, `ContentEntry.defaults`, `readControls`, `checkContent`'s new checks and the playground's and variants' use of a choice's value, for `RD-195` properties 1 to 4 and 6.
- A reading of the changed rows of `components.node.test.ts` against each witness of #802 r3 property 9.
- The site file unmutated, in Chromium.
- The plan's four mutations: each alone in Chromium, and all four in one run in Firefox and in WebKit.
- `verify` on the head, and the pull request's merge state against `origin/main` at `65106b900`.

**Not covered.**

- The site's typecheck, format and lint: the note says they pass, and CI's `static` job hasn't run on the head (`recheck-1`).
- The site's other files and the whole suite in the three engines: `verify`'s, once it runs.

## Engines

- **CI:** no `verify` run exists on `0ab3bfffe`, `574f2531e` or `93424cfab`. The last one is on `a5141b300`, with the feature proof's failure. So the verdict for Firefox and WebKit, and the gate, wait for a run on a head that merges with `main` (`recheck-1`).
- **Locally, Chromium, unmutated:** `components.node.test.ts` passes all 121 rows.
- **Mutations repeated in the three engines.** Each removes the mechanism of a required property: `RD-195` properties 1, 2 and 4 (#802 property 9's rows), and each refusal of property 6.

| Mutation | Rows | Chromium | Firefox, WebKit |
| --- | --- | --- | --- |
| `readControls` ignores the entry's defaults, with the label check off (the implementer's form) | CC5's three, CC6's first, CC7's first | 5 failed of the 10 in CC5 to CC7 | the same 5 |
| No check that a default is a literal of the type | CC11's first refusal | 1 failed | the same row |
| No check of a default and an absence's label for one attribute | CC11's second refusal | 1 failed | the same row |
| No check of two choices with one label | CC11's third refusal | 1 failed | the same row |

In Firefox and WebKit, the four mutations ran together, and the 8 rows that fail are the 8 rows above: each mutation's rows are rows that no other mutation reaches. These agree with the implementer's record (`site-controls-mutations.txt`).

## Property by property

| Property | Reading |
| --- | --- |
| `RD-195` 1: one choice per literal, in the type's order, no two with one label | Holds. For an attribute that the entry's `defaults` names, `readControls` returns the literals alone, in the type's order, each labelled by its capitalized keyword. CC5 reads _Filled, Outlined, Elevated, Text, Tonal_, _Xsmall, Small, Medium, Large, Xlarge_ and _Round, Square_. `checkContent` refuses a control with two equal labels. |
| 2: the entry names the default's keyword, whose choice is the absence | Holds. The four entries name `filled`, `small` and `round`. The default's choice has the value `null`, which the page writes as `(absent)`: `playground.ts` removes the attribute for it, and `[name].astro` selects it while the subject has no attribute. CC5 reads the three choices without a value, and CC6 removes `color` by _Filled_. No entry's markup writes `filled`, `small` or `round`. |
| 3: an attribute without a keyword keeps the absence first | Holds on this branch: `icon-buttons.ts` keeps `width`'s _Default_, and the other entries are unchanged. On `main`, it contradicts `RD-191` property 1 (`recheck-2`). |
| 4: variants once per choice, the default's instance without the attribute | Holds. CC7 reads the three rows and each instance's attributes. _Filled_ has only `size=medium`, _Small_ has none, and _Round_ has only `size=medium`. |
| 6: the build's three refusals | Holds. `checkContent` throws for a default outside the type, for a default and an absence's label on one attribute, and for two choices with one label, read from `readControls`. Each message names the page's address, the attribute and the entry's file. CC11 has a row for each, with the message as the witness gives it. |
| #802 r3 property 9 | Holds: the entries and the five witnesses above. |

## Findings

### recheck-1

**`verify` has no run on the head, because #868 conflicts with `main`.**

- **Tier:** none. This is a blocker of the gate, not a defect of the code.
- **Current state:** `gh pr view 868` reports `mergeable: CONFLICTING`, with no checks. No `verify` run exists on the three commits after `a5141b300`. `git merge-tree` of the head with `origin/main` (`65106b900`) conflicts in `.plan/decisions/RD-172.md`, `packages/site/src/components/content.ts` and `packages/site/src/components/declarations.ts`. The commit on `main` that changed them is `ac951dbd1` (#861).
- **Why it is a problem:** nothing is accepted or armed until `verify` passes on the head (`repo:RD-15`), and the ruling requires `verify` to pass in the three engines. The resolution changes `readControls` and `checkContent`, which are the subject of this recheck, so a merge needs a recheck of its own.
- **Evidence:** [checks](checks/recheck-checks.txt) §1.
- **Required property:** a head of #868 that merges with `main`, with `verify` passing on it in Chromium, Firefox and WebKit.
- **Routed to** the implementer, after the architect's ruling on `recheck-2`, because the merge must combine the two decisions' code.

### recheck-2

**`RD-195` property 3 contradicts `repo:RD-191` property 1, now on `main`, for an attribute whose absence an entry doesn't offer.**

- **Tier:** B. No program changes on this branch yet. But the two decisions give the merge contradictory rules for the extended FAB's page, and either rule makes one decision's page wrong.
- **Current text:** `RD-191` property 1, implemented by #861 (`ac951dbd1`, on `main` since 2026-12-19 17:00 UTC): _"An entry may say that an attribute's absence isn't offered. The playground's control and the Variants row of that attribute then have only its values"_. `extended-fab.ts` sets `alwaysPresent: ['extended']`. `RD-195` property 3: _"An attribute whose default has no keyword yet, as #872 lists them, keeps `RD-172`'s choice for its absence: the first choice, with the label that the entry names for the absence, or Default."_ `RD-195` says that it supersedes the clauses of `RD-172` properties 7 and 8 that `RD-191` already supersedes, and doesn't name `RD-191`. `RD-195` was read at `a5141b300`, which, like the branch's base `5c8e2e5b8`, has no `RD-191.md`.
- **Why it is a problem:** `extended` has no default's keyword, so `RD-195` property 3 gives it the absence as its first choice. `RD-191` property 1 forbids that, because without `extended` the subject is another component (_Not extended_ was the defect that `RD-191` repaired). A merge that follows `RD-195` as written brings back _Not extended_. A merge that keeps `alwaysPresent` implements a case that `RD-195` doesn't allow. Also, `RD-195` property 6's checks and `RD-191`'s check of the markup don't say how an entry that names both `alwaysPresent` and `defaults` for one attribute is read.
- **Evidence:** `git show origin/main:.plan/decisions/RD-191.md`; `git diff 5c8e2e5b8 origin/main` of `content.ts`, `declarations.ts` and `RD-172.md`; [checks](checks/recheck-checks.txt) §1.
- **Required property:** the decisions that govern a component page's controls state one rule for each case: an attribute whose default has a keyword, one without a keyword whose absence is offered, and one whose absence the entry doesn't offer.
- **Routed to** the architect: amending `RD-195`, or ruling between it and `RD-191`, is a decision's text (`findings.md`, where two decisions contradict).
