# Closure of #1167, #1169 and #1171: the architect's acceptance

**Accepted 2026-12-28 by an architect who wrote neither the contracts' rulings nor the split,** on the coordinator's task, for #1189 on `material-x/focus-and-state-1`. The contracts are #1167 r1, #1169 r2 and #1171 r1, with [`repo:RD-113`](../decisions/RD-113.md) property 3 for #1167 and [`repo:RD-155`](../decisions/RD-155.md) properties 6 and 12, as amended a twenty-second time, for #1169, read at `66d030f7a`. The split is the [work list](split-work-list.md) of the owner's decision of 2026-12-28.

**Verdict: #1167, #1169 and #1171 are accepted for closure,** at the commit that adds this record. Each issue's acceptance comment names it.

## The revisions

The task pinned #1169 r1 and #1171 r0. `.scripts/finding.sh` refused both: each body was edited at 19:48 UTC on 2026-12-28, after #1157 merged, with no amendment. The edits moved the links to files of `material-x/fab-menu-1` to `main`, where the same files are now, and changed nothing else, as I compared with the version that GitHub keeps. As [findings.md](../../.agents/docs/findings.md) has the architect do, I repaired both: the bodies keep that text and have a new revision, and #1169's Amendment 2 and #1171's Amendment 1 record the edits. No property, witness or tier changed, so the revisions accepted here have the contract of the pinned ones.

## What the acceptance rests on

- **The [recheck of the split](../reviews/focus-and-state-1/recheck-3-claude.md) accepts `5832a7f1a`** without a finding on the unit. It ran #1169's rows and mutations in Chromium, Firefox and WebKit after the removal of #1170 and the merge of `main`. The [first feature proof](../reviews/focus-and-state-1/feature-proof-claude.md) proves #1167 and #1171 and #1169's select, and its [recheck](../reviews/focus-and-state-1/recheck-claude.md) closes proof-2 on #1169's tooltips. The [second feature proof](../reviews/focus-and-state-1/feature-proof-2-claude.md) finds the rows of the three passing.
- **`verify` passes on `5832a7f1a`,** in [run 52393657306](https://github.com/ausginer/material-x/actions/runs/52393657306), in Chromium. `66d030f7a` adds only the recheck's four records, and its reduced `verify` passes in [run 52397655401](https://github.com/ausginer/material-x/actions/runs/52397655401). The two commits after it add #1239's evidence and this record.
- **`main` at `2fff6f9a6`** is one commit after the `main` that the branch has. It changes the site alone, and none of the files of the three. It merges into `66d030f7a` without a conflict, read with `git merge-tree`. Nothing was run on the result.
- **No issue has a comment of the owner's.** The other comments are the coordinator's slots and the amendments.

## Each required property and its evidence

Paths are in `packages/material-x/`. The rows were read in the diff against `main`, and the mutations are the reviews' runs, none read from the implementer's record alone.

| Property | Row or text | Evidence that it discriminates |
| --- | --- | --- |
| #1167, 1: wait for the event and not for frames | _"should fire close once at the host"_ in `tests/search/search-view.browser.test.ts`, five cases, which awaits the view's `close` | First feature proof: with `close` 100 ms late the five pass, in the three engines |
| #1167, 2: fail with no `close` and with two | The same row: no `close` leaves it waiting until it fails, and a second comes before `toHaveBeenCalledOnce` | First feature proof: five failures for each, in the three engines |
| #1169, 1: the select says that it is closed | _"mx-select whose menu a dialog closes (#1169)"_ in `tests/select/select.browser.test.ts`: `showModal()` and `show()`, each at once and after a frame. It reads `aria-expanded`, `:state(open)`, the active descendant and the active option under and after the dialog, and a press then opens the list | Split recheck: without the hook in the select, 4 rows fail in WebKit, 0 in Chromium and Firefox |
| #1169, 2: `RD-155` property 6, with property 12's limit | _"… that a dialog closes (#1169)"_ in `tests/tooltip/tooltip.browser.test.ts`, for both elements: one `close`; and a removal in the task of `showModal()`, `it.fails` in WebKit alone | Split recheck: without the hook in the tooltips, 3 rows fail in WebKit, 0 elsewhere. The removal rows pass in Chromium and Firefox and are expected failures in WebKit |
| #1169, 3: the menu names the dialog | `src/menu/menu.mdx`, _Opening and placement_, and the JSDoc of `mx-menu` and of its two events | Read in the diff: beside the removal, as the property asks |
| #1169, 4: the tooltips' third exception | `src/tooltip/tooltip.mdx`, `rich-tooltip.mdx`, and the JSDoc of `close` in `tooltip.ts` and `rich-tooltip.ts` | Read in the diff |
| #1171, 1: an `<svg>` painted in an `mx-icon`'s color | _"a page's <svg> in an icon slot (#1171)"_ in `tests/forced-colors/forced-colors.spec.browser.test.ts`: `mx-fab`, `mx-icon-button`, `mx-button` and `mx-assist-chip`, with disabled ones, a checked switch button, an input chip and two rows in a transition. It reads the painted pixel | First feature proof: without the rule in the four sheets, 5 of 11 fail in Chromium and none in Firefox. 119 combinations agree in both |
| #1171, 2: nothing changes without forced colors | Each new rule is inside `@media (forced-colors: active)` in the four sheets | Read in the sheets at `66d030f7a` |

## Nothing on `main` says that the focus comes back after a dialog

- **The source and the tests** differ from `main` only in #1169's and #1171's files. No file names #1170, `RD-263`, `returns-focus` or `useFocusAfterDialog`. The split recheck read the focus on `<body>` after such a dialog, in the three engines.
- **The documentation** of the menu and the tooltips adds only #1169's sentences. The pages that say that the focus returns after a dialog are those of `mx-dialog` and `mx-fab-menu`, which are `main`'s.
- **The records** say that it is on hold: `RD-263` is in force nowhere, `RD-155` has neither the text of its twenty-first nor that of its twenty-third to twenty-fifth amendments, `RD-196` has the note, the two work lists on #1170 are marked on hold and replaced, and the [report](implementation-report.md) marks its text on #1170 as history.

## The pull request

- **The title** has no closing keyword and is true.
- **The description** has `Closes` for #1167, #1169 and #1171 alone. No closing keyword names #1170 there or in a commit message of the branch. Its sentences hold at `66d030f7a` but one: _"A recheck of the split follows."_ The recheck is done and accepts the split.

## The recheck's finding outside the split

**Registered as #1239, tier B,** and not repaired in this unit. In WebKit, fullscreen also closes an open `mx-menu` without `beforetoggle` or `toggle`, and `menu.mdx` and the JSDoc name only a removal and a dialog. I read it again with a [probe](probes/fullscreen-over-menu.browser.test.ts.txt) of my own ([readings](checks/fullscreen-over-menu.txt)): a `<div popover>` gets no event either, so the cause is WebKit's. Tier B, because a correct integrator is misled by what the package says, and the events are the browser's own. #1169 property 3 asks for the dialog alone, so this doesn't block the closure.

## Not read by this acceptance

- No run of the unit's rows of my own. The rows, the mutations and `verify` are the reviews' and CI's readings. My one run is #1239's probe, in WebKit and Chromium.
- Safari itself, a screen reader and a Windows contrast theme, which no review read either.
- #1170's links to this branch, which its architect moves after the merge.
