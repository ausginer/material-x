# #734's feature proof: the assist chip's menu anchored on its part `impl`

The reviewer's feature proof of pull request #734, for #733 r0, against [`repo:RD-171`](../../decisions/RD-171.md) with the owner's answer (a) to its Q1, decisions at `97602a4fe`, and [`repo:RD-125`](../../decisions/RD-125.md) as `RD-171` amends it. It reads branch `material-x/chip-menu-anchor-1` at **`7ce807e1d`**, with the architect's [readings](../../chip-menu-anchor-1/checks/menu-anchor.txt) and the implementer's [readings](../../chip-menu-anchor-1/checks/menu-row.txt). The implementation is `4ebb46b0d`, on `origin/main` at `315654595`, and `7ce807e1d` adds `RD-171`'s status. `mx-button` and `mx-icon-button` are #428's and aren't read.

**Verdict: accepted at `7ce807e1d`.** The page, its story and #733's witness meet `RD-171` properties 1 and 2 for the assist chip, in the three engines, and `verify` passes. One tier-C finding, reviewer-1, is a record finding for the architect: `RD-125` doesn't name its supersession by `RD-171`. It changes no behaviour, and it doesn't block the unit.

- **`verify` run [49044183034](https://github.com/ausginer/material-x/actions/runs/49044183034) on `7ce807e1d` passes.** `chip.browser`, `chip-set.browser` and `chip.spec.browser` pass in the `chromium`, `firefox` and `webkit` jobs, and `chip.visual` passes in `chromium`. `static`, `docs` and `measurements` pass too ([`checks/ci.txt`](checks/ci.txt)). In Firefox and WebKit, `chip.browser`'s 6 skipped rows are its Chromium-only accessibility-tree block, so the menu row runs in each engine.
- **The witness catches the removal of the page's rule in each engine.** It also catches an `anchor-name` on the host instead of the part, and a missing `position-anchor`. See [Mutations](#mutations).
- **Findings:** reviewer-1, tier C. See [Findings](#findings).
- **Baselines: no proposal exists at the head, and none is owed.** The unit changes a documentation page, a story and a behaviour row, and no visual row reads any of them. The pull request has no `record-baselines` label. `chip.visual` passes against the committed images in `verify`'s `chromium` job. No `baselines` pass was launched.

## Scope

- **Read:** the diff of `assist-chip.mdx`, `assist-chip.stories.tsx` and `chip.browser.test.ts`; `RD-171`; `RD-125` at the head; #733 r0 (`node .scripts/finding.ts 733 r0`); `RD-20`, for the witness's floor; the architect's probe readings and the implementer's readings.
- **Runs, in slot f at `7ce807e1d`, one engine at a time with nothing else running:**
  - **`tests/chip` unmutated, in Chromium:** 3 files, 381 passing rows ([`checks/unmutated-chromium.txt`](checks/unmutated-chromium.txt)).
  - **Mutations N1 to N4 of the row, in Chromium, Firefox and WebKit** ([`checks/mutations.txt`](checks/mutations.txt)). Anchor positioning and the top layer are mechanisms that the engines implement differently, so each mutation ran in the three engines.
  - **A probe of the story's DOM, in the three engines:** the markup that `WithMenu` renders, with its icon, its class-scoped rule and its listener, which passes `event.currentTarget` as `source`. The set is placed away from the menu's place in the flow, as in the row. In each engine the menu opens at the bottom edge of the chip's part `impl`, at the part's inline start ([`probes/story-dom.browser.test.ts.txt`](probes/story-dom.browser.test.ts.txt), [`checks/story-dom.txt`](checks/story-dom.txt)).
- **Not covered:** the Storybook page itself, as #733 says, and Safari. Lint and typecheck: I didn't run them locally, and `verify`'s `static` job passes.

## Mutations

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| N1: the page's rule removed, with the listener kept (#733's witness clause) | fails: menu at 0 0 | fails: 24 24 | fails: 24 24 |
| N2: `anchor-name` on the chip's host instead of `::part(impl)` | fails: 0 0 | fails: 24 24 | fails: 24 24 |
| N3: no `position-anchor` on the menu | fails: 0 0 | fails: 24 24 | fails: 24 24 |
| N4: `showPopover()` with no `source` | passes | passes | passes |

- The row expects the menu at 132 200, the bottom edge and inline start of the chip's part `impl`.
- **N1 is the mutation that removes the property's mechanism.** My counts match the implementer's readings in each engine.
- **N4 isn't a defect.** `RD-171` says that the page's rule places the menu with `source` set to the host and with no `source`. `source` returns focus and doesn't place the menu, so a row of placement can't tell N4 apart. The page and the story still pass the chip as `source`, as property 1 asks.

## Findings

### `RD-125` doesn't name its supersession by `RD-171`: reviewer-1, tier C

- **Finding:** `RD-171` supersedes `RD-125` property 4's sentence that pairs a popover with _"a `click` listener on the package's button that calls `showPopover({ source })`"_, for an anchor whose host has no box, from the merge of this pull request. At `7ce807e1d`, `.plan/decisions/RD-125.md` doesn't mention `RD-171`. The diff from `origin/main` changes only `RD-171.md` among the decisions.
- **Current behaviour or contract:** [`documentation.md` §6](../../../.agents/docs/documentation.md#6-what-the-record-is-for) says that _"a superseded entry is amended in place with its supersession named rather than rewritten"_. The record does this elsewhere, with a _"**Superseded in part** … by …, from the merge of the pull request that implements it"_ paragraph, for example in `RD-164` (by `RD-167`), `RD-137` (by `RD-157` and `RD-163`) and `RD-156` (by `RD-168`, on #730's branch).
- **Why it is a problem:** after the merge, a reader of `RD-125` property 4 finds the listener without the page's rule, and nothing points to `RD-171`. #733's _Why it is a problem_ says the chip's plan copied that sentence, which is how #733 arose. Nothing in the program changes.
- **Evidence:** `rg -n "RD-171|Superseded" .plan/decisions/RD-125.md` at `7ce807e1d` finds nothing. `git diff --stat origin/main...7ce807e1d`.
- **Required property:** `RD-125` names, in its own text, the part of property 4 that `RD-171` supersedes and from when. Only the architect amends a decision, so this finding is routed to the architect.

## Other checks

- **The page meets #733 property 1.** In _Opening a menu_, the CSS snippet gives `#remind-me::part(impl)` the `anchor-name` `--remind-me`, and gives `#remind-me-menu` the same name as its `position-anchor`. The JS snippet calls `menu.showPopover({ source: chip })` from the chip's `click`. The text says that the host has no box, so `source` alone doesn't place the menu, which opens at the window's corner. It also says that each chip with a menu has its own anchor name, or the page puts `anchor-scope` on an element that contains the chip and its menu (`RD-171` property 2).
- **The story opens its menu with the same rule and listener.** Its selectors are scoped by the class of its wrapper, `.assist-chip-menu-story`, and the declarations are the snippet's. The docs page renders `WithMenu` once, so its one anchor name has one chip.
- **The witness has #733's form.** The row mounts an `mx-assist-chip` in an `mx-chip-set` and an `mx-menu`, with the snippet's rule and listener, clicks the part `impl` with real input, and compares the menu's top and left with the part's bottom and left. The set is placed at 200 100. The implementer's readings explain why: Firefox opens an unanchored menu at its static position, which was the chip's lower edge when the set was in the flow, so the clause _"Without the page's rule, the row fails in each engine"_ held only with the set moved.
- **No package element changes** (`RD-171` property 3). The diff has no source outside the page and the story.
- **`RD-171`'s status sentences** name #734, for the assist chip's page and story, and leave `mx-button` and `mx-icon-button` to #428, as [`documentation.md` §6](../../../.agents/docs/documentation.md#a-decisions-status) says.

## Next

The architect amends `RD-125` for reviewer-1 on this branch, so that the note reaches `main` with `RD-171`. The coordinator may then arm #734.
