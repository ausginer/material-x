# Feature proof recheck: a closed menu, select, tooltip or search view doesn't hold back WebKit's first frame

- **Reviewed:** `6b80905572dd25f8f051e62c6629ae94e16728a7`, on `material-x/webkit-first-frame-1` (#866), from `0372eddc7`. The remediation is `4647a9b14..6b8090557`. It changes `tests/first-paint.browser.test.ts`, its command in `tests/support/paint-commands.node.ts`, and the plan with its readings. It changes no source.
- **Contract:** #858 r0. Its body names no decision.
- **Earlier review:** [`feature-proof-claude.md`](feature-proof-claude.md), at `c939bb0f0`, which returned `reviewer-1` (tier B).
- **Plan and record:** [`webkit-first-frame-plan.md`](../../webkit-first-frame-1/webkit-first-frame-plan.md), reading 2 and _The rows_, with [after-script.txt](../../webkit-first-frame-1/checks/after-script.txt), [defined-during-parse.txt](../../webkit-first-frame-1/checks/defined-during-parse.txt) and their probes.
- **Verdict: accepted at this head.** `reviewer-1` is closed. This recheck found nothing new. `verify` passed on the head: run [50499341752](https://github.com/ausginer/material-x/actions/runs/50499341752).

## `reviewer-1`: closed

The finding required two things:

- a row of property 1 after the element's script that fails in WebKit with the six sheets of `origin/main` and passes at the head;
- a plan reading 2, and a description of #866, that state no case of the hold narrower than the readings show.

| Required | Reading at `6b8090557` |
| --- | --- |
| A row after the script fails on the old sheets in WebKit and passes at the head | Met. With the six sheets of `0372eddc7` (M1), the rows after the script of the menu, the select, the plain tooltip and the rich tooltip fail in WebKit (`expected Infinity to be less than 1000`), and all 12 rows pass at the head. This agrees with the implementer's [after-script.txt](../../webkit-first-frame-1/checks/after-script.txt). |
| Plan reading 2 | Met. It now says that an element defined while the document parses holds the frame with its shadow root's adopted sheets. It cites the implementer's readings and this review's [during-parse.txt](checks/during-parse.txt). The sentence _"material-x's script always runs after the parse"_ is gone. |
| The description of #866 | Met. It says that WebKit holds the frame for an element and styles that are there while the document parses, and not for those that a module adds after the parse. That agrees with [parsed-styles.txt](../../webkit-first-frame-1/checks/parsed-styles.txt) and with both sets of readings during the parse. It also states the docked search view's limit. |

### The limit that the implementer states

The docked search view's row after the script passes on the old sheets. This recheck confirmed the reason, and the reason leaves no gap in property 1:

- **The read:** `useAttributes`' `layout` handler calls `place()`, which runs `readPlace()` at once. For a docked view, that calls `dialog.checkVisibility()` (`search-view.ts`, `readPlace`). So a view that the parser creates defined with `layout="docked"` reads a style while the document parses.
- **M9:** with the old sheets, and with that read removed, the docked view's row after the script fails in WebKit as well. So the read alone makes the row pass on the old sheets, as the implementer's [style-read probe](../../webkit-first-frame-1/probes/style-read.ts.txt) says.
- **The docked view after its script never held the frame at `0372eddc7`,** so in that case the old code has no defect for a row to witness. The view's anchored rules, which the repair changes, have a witness in its row before the script, which fails on the old sheets (M1). Property 1's witness asks that a row fail at `16b3ec282` for the docked search view, the menu and the select, and the rows before the script do. Without the read, the row after the script fails on the old sheets too (M9).

This is not a finding, and nothing goes to the architect.

## The rows after the script, as an instrument

- **They define the element while the document parses.** A classic script in the head imports the element's modules and then requests `resume`. The parse waits at `hold.js`, which `readFirstContentfulPaint` answers only after `resume`. The parser then creates the element defined.
- **An undefined element can't pass:** the page marks its content only when no element of it is `:not(:defined)`. With M8, where the pages after the script import no module, the six rows after the script fail by `waitForFunction`'s 10 s timeout in Chromium, Firefox and WebKit. The six rows before the script pass.
- **`polling: 100`** makes the wait for the mark independent of animation frames, which a held page doesn't run. The rows that pass take 1.7 to 2.1 s in WebKit and Chromium, which is the 1.5 s wait plus the page.

## Engines

- **Chromium, locally:** `first-paint.browser.test.ts`, the only affected file of the remediation, gave 12 passed.
- **Firefox and WebKit, from CI:** `verify`'s run [50499341752](https://github.com/ausginer/material-x/actions/runs/50499341752) on `6b8090557` passed. Its `firefox` and `webkit` jobs pass `tests/first-paint.browser.test.ts` (12 tests each). As a control for the mutations, the same file also gave 12 passed locally in each.
- **Unchanged since the earlier review:** the remediation changes no source and no other test file. So the earlier review's readings of property 2, of `closing-place` and of the existing placement and motion rows stand, and so do M2 to M7.

## Mutations

Each was applied to the head's files and restored with `git checkout HEAD` after its run ([readings](checks/recheck-first-paint.txt)). Repeated in the three engines: M1, which removes property 1's mechanism, and M8, which concerns custom element timing during the parse. M9 ran in WebKit alone, because its question is about WebKit's hold. Read from the record: M2 to M7, as the earlier review gives them. They concern `closing-place` and the source, and the remediation changes neither.

| Mutation | Rows | Chromium | Firefox | WebKit |
| --- | --- | --- | --- | --- |
| M1, the six sheets of `0372eddc7` | `first-paint` | Survives | Survives | 9 fail: 5 before the script, and 4 after it (menu, select, tooltip, rich tooltip) |
| M8, the pages after the script import no module | `first-paint` | 6 fail, after the script | 6 fail, after the script | 6 fail, after the script |
| M9, M1 and `readPlace` reading nothing | `first-paint` | — | — | 10 fail: M1's 9, and the docked view's row after the script |

- **M1 survives in Chromium and Firefox** because they draw the page at once with the old sheets, as the finding says. The full-screen search view's two rows pass in WebKit too, as the finding says.

## Baselines

There is no proposal. The `baselines` workflow runs when the pull request is labeled `record-baselines`. Its run [50493198802](https://github.com/ausginer/material-x/actions/runs/50493198802) at `c939bb0f0` recorded no added or changed image. The remediation changes no source and no visual row. The `baselines` pass wasn't launched.

## Findings

None. The recheck covered `reviewer-1` and what the remediation changed: the rows after the script, their command, plan reading 2, the rows section and the description of #866.

## Not covered

- Safari itself, as in the earlier review.
- Visual, which is CI's.
