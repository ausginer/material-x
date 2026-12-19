# #794, the site's Home and Get started (S4): recheck of the recolour bar at 320px and of two merges

**Files read at `a2556b841`**, the head of `repo/site-home-1` and of #794, in slot h. Written by the reviewer on 2026-12-17, on the coordinator's task. The [last recheck](recheck-2-claude.md) accepted the pages at `95aaec64e`.

**Governing records:** the plan's [ruling on the recolour bar at 320px](../../site-home-1/site-home-plan.md#ruling-on-the-recolour-bar-at-320px-2026-12-17), [`repo:RD-173`](../../decisions/RD-173.md) property 1, [`repo:RD-170`](../../decisions/RD-170.md) properties 8 and 9, and the implementer's [report](../../site-home-1/site-home-report.md#the-recolour-bar-at-320px).

**Verdict: accepted at `a2556b841`.** The rule does what the ruling asks in the three engines, both merges keep both sides, and `verify` passed in full on the head. One finding is about the pull request's description, and its repair needs no commit.

| Finding | Tier | State, and whose it is |
| --- | --- | --- |
| `reviewer-8`: the description of #794 gives a size that isn't the head's, and leaves out the rule | C | new. The description's, for the implementer or the coordinator |

## What was read

- **HM10 and its witness: right.** HM10 passes in the three engines. With the rule removed, it fails in each engine at 320px on Home, and its other 21 rows pass.
- **At 320px, in the bar and in the popover: right.** With Google's fonts, the three buttons are 233px together, on one line each, 40px high, 2px apart, and the narrowest is 62px. They end 15px inside the bar's padding and 39px inside the popover's. With the fallback fonts they are 231px together. This holds in the three engines, with each variant selected and with each one held down. The page doesn't scroll sideways.
- **From 360px: unchanged.** At 360, 375, 599, 600 and 1280px, every box of the bar and of the popover is the same with the rule and without it. So is every image of the bar. The popover's images are the same in Firefox and WebKit, and in Chromium at 360, 375 and 1280px on fresh pages.
- **The merges: sound.** Git makes the tree of `c2910eb4a` and of `d588fa952` again from their parents, with no conflict and no edit by hand. The unit and `main` changed two files in common, the rows of the picker and of the components, and both sides' rows pass.
- **#805's placement: nothing of it is drawn on Home or Get started,** which have no menu and no select, also not in a tile's preview. On `/components/menus/`, the three selects of the page open their menus below the field, as wide as it and inside the window, at 320px and 1280px in the three engines.

## Finding

### The description of #794 gives a size that isn't the head's, and leaves out the rule: `reviewer-8`, tier C

- **Current state.** The description says that every element takes 55.0 kB in Brotli, and that Home's JavaScript goes to 57.2 kB. In the head's build, Home shows 54.9 kB (54,912 bytes), and its JavaScript is 57.3 kB (57,252 bytes). The description names the merge of `main` at `86a880f47` alone, and doesn't say that the recolour controls have narrower spaces below 360px.
- **Why it is a problem.** The task asks that the description is true. The page itself is right, because the build reads the size.
- **Evidence.** The [readings](checks/recheck-3.txt), section 5. The description's other sizes for this branch, 54.8, 33.4 and 35.5 kB, agree with the head's build. The sizes from before the unit weren't read again.
- **Required property.** The description's figures are those of the head that merges, and it names the change below 360px.

## Read, and no finding

- **With the fallback fonts at 320px, the bar is 36px higher with the rule than without it.** Without it, the buttons that overflowed also made the row wide enough for _Dark_ and the selection's text side by side. With Google's fonts the bar has the same height in both.
- **The probe's first images of the popover in Chromium differed from 360px,** with the same boxes, after a chain of resizes. On fresh pages no pixel differs, also after one resize from 359px or from 1280px. What the chain changes wasn't looked for.

## `verify`

**Passed in full on `a2556b841`:** run [50064814975](https://github.com/ausginer/material-x/actions/runs/50064814975). Firefox's and WebKit's unmutated pass is read from it: `picker` with 58 rows, `home` with 60, `components` with 110 and `code-card` with 14, the same counts in each engine.

## Mutations

- **Repeated in the three engines:** the ruling's one witness, the rule removed.
- **Read from the implementer's record:** none. The changes touch no other witness's file.

## Scope

- **Read:** the rule, the report's section, the ruling, both merges, the changes of #805, #818 and #832 that the site draws, and the description's figures.
- **Ran in slot h:** `home`, `picker`, `components` and `code-card.node.test.ts` in Chromium, 242 rows, all passed; the witness; and the probes of the [controls](probes/recheck-3-probe.ts.txt) and of the [popover's pixels](probes/recheck-3-popover-pixels.ts.txt). The [readings](checks/recheck-3.txt) have the output. Other sessions used the machine at the same time.
- **Looked at:** the bar at 320px in the three engines, and in Chromium the popover at 320px, both at 360px, and both at 320px without the rule.
- **Not covered:** what the last recheck accepted and these commits don't touch; the description's history of witnesses and reviews; `main` after `634b369b1`, which merges without a conflict at `cbf54f978`; the pages under `/spec/` that the ruling names; and real Safari.
- **The baselines.** The unit changes no package with visual rows, so it owes no proposal. The `baselines` pass wasn't launched.

## Next

The description's repair, and then the coordinator's merge. No further recheck is owed for it.
