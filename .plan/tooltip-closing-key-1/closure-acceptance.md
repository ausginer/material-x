# Closure of #1203 and #1239: the architect's acceptance

**Accepted 2026-12-29 by the architect,** on the coordinator's task, for #1245 on `material-x/tooltip-closing-key-1`. The contracts are #1203 r2 and #1239 r1. Neither body names a decision. [`repo:RD-155`](../decisions/RD-155.md) properties 8 and 11, on the tooltip's focus and listeners, were read at `53c21e67f`.

**Verdict: #1203 and #1239 are accepted for closure,** at the commit that adds this record. Each issue's acceptance comment names it.

## What the acceptance rests on

- **The [feature proof](../reviews/tooltip-closing-key-1/feature-proof-claude.md) accepts `577da0806`** without a finding on the unit. It ran the affected files, its probes and its mutations in Chromium, Firefox and WebKit.
- **`verify` passes on `577da0806`,** in [run 52409142908](https://github.com/ausginer/material-x/actions/runs/52409142908), in Chromium. `53c21e67f` adds only the feature proof's four files.
- **Neither issue has a comment of the owner's.** The others are the amendments and the coordinator's slot.

## Each required property and its evidence

The rows are in the group _"mx-rich-tooltip that a key closes from an action (#1203)"_ of `packages/material-x/tests/tooltip/rich-tooltip.browser.test.ts`. The rows and the texts were read in the diff against `main`, and the mutations are the review's runs.

| Property | Row or text | Evidence that it discriminates |
| --- | --- | --- |
| #1203, 1: the `keydown` that closes the tooltip does nothing at the anchor, which has the focus | Three rows: `Enter` with a submit button in a form, for `close()` and for `click()`, and `Space` with an `<input>` | Without `preventDefault()` they fail in the three engines, and without the focus on the anchor 7 rows of the file fail |
| #1203, 2: a later key acts at the anchor | The row with a second `Enter`, which reads one `click` and one submit | It alone fails when the keys after the close are canceled too |
| #1239, 1: `menu.mdx` names fullscreen | _Opening and placement_: _"three exceptions"_, a paragraph each for the removal, the dialog and fullscreen, and advice that covers both | Read in the diff |
| #1239, 2: the JSDoc names it | The class description of `mx-menu`, `@event beforetoggle` and `@event toggle` | Read in the diff |

**`RD-155` holds and needs no amendment.** The tooltip focuses its anchor on each close that property 8 names, `Tab` included, and the new listener is on the host, as property 11 has it.

## The review's notes

**No row is owed for `Tab` or `Shift+Tab`.** The behavior is meant to stay: property 1 of #1203 says _"that `keydown`"_ and names no key, and `RD-155` property 8 has the anchor focused. The code doesn't read which key it is, so the rows for `Enter` and `Space` hold the one mechanism that `Tab` uses. The mutation that survives adds a condition on `Tab`, and a change that adds one contradicts the two properties. Nothing is added to this unit.

**The menu with `popover="manual"` is registered as #1247, tier B.** The review's readings show that neither a dialog nor fullscreen closes it in any of the three engines, and the text says of every menu that they do. `main` has the gap for the dialog, and #1239 asks for the sentence on fullscreen as the unit writes it, so it doesn't block the closure.

**The three limits outside the contract get no issue:**

- **A capture listener on the document that closes the tooltip,** and **a close on `keypress`:** #1203 is about a `keydown` listener on an action. I know no page that needs either, and both are as on `main`.
- **An action whose `keydown` opens a `<dialog>`, in WebKit:** the dialog takes the focus in the middle of the key, not the tooltip, and the key acts in the dialog. The page's listener can cancel the key.

## The pull request

- **The title** has no closing keyword and is true.
- **The description** has `Closes #1203` and `Closes #1239`, and GitHub lists both as the issues that it closes. Its sentences on the behavior, the documentation and the rows agree with the diff, the report and the feature proof.

## Not read by this acceptance

- No run of my own. The rows, the mutations and `verify` are the review's and CI's readings.
- Safari itself, a screen reader, and a fullscreen window that isn't headless, which the review didn't read either.
