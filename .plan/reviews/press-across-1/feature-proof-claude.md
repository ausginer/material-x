# Feature proof: a press across two parts of an input chip or a split button

- **Reviewed:** `b514025663edc6baabc60a11a735bced370c0411`, on `material-x/press-across-1` (#974), against `main` at `55f1570bb`. Written by the reviewer on 2026-12-22, on the coordinator's task, in slot q.
- **Contract:** #945 r3, [`repo:RD-227`](../../decisions/RD-227.md) with its amendments of RD-154 and RD-203, the [plan](../../press-across-1/press-across-plan.md) and the [implementer's report](../../press-across-1/implementation.md).
- **Verdict: not accepted yet.** The implementation does what RD-227 says, and every witness of #945 r3 passes in the three engines. But the click that RD-227 gives to the parent makes a list item take the press for its own (`feature-1`, tier A). That comes from the decision and not from the code, so the architect rules on it first. `feature-2` is a gap in the text, and doesn't block.
- **`verify`:** the full run [51091084685](https://github.com/ausginer/material-x/actions/runs/51091084685) passed on the reviewed head.

## Findings

### feature-1, tier A: in a list item's `actions`, a press across the two buttons is now the item's click

- **Current behavior.** An `mx-split-button` or an `mx-input-chip` is a direct child of an `mx-list-button-item` or an `mx-list-link-item`, in its `actions` slot. A mouse press starts on one of its buttons and ends on the other. A listener on the item then hears a `click` whose target is the item, which is how the item reports its own activation. The link item doesn't navigate.
- **Evidence.** The first ten lines of each block of the [readings](checks/press-across.txt), the same in the three engines. Without the change, the item hears a `click` whose target is the split button or the chip. As a control, two native buttons that are direct children in `actions` give the item no `click`: the item gives it to the list. In a `<span>` around the split button, the target is the `<span>`, and the item isn't affected.
- **What it comes from.** RD-227 property 2 gives the click to the component's parent, and here that is the item. The click is a script's, and RD-220 property 4 leaves a script's click on the item to the item.
- **What it violates.** RD-146 property 3: a press on an element in `actions` activates that element alone. The JSDoc of both items and `list.mdx` tell a page to separate the item's own `click` from an action's by its target. A page that does so now opens or runs the item for a press that the user took back. Before this change it could tell that press from the item's own.
- **Required property.** A press that starts and ends in one element of `actions` isn't the item's click, also when that element gives its click away.
- **Route.** The architect. RD-227 property 2 and RD-146 property 3 can't both hold here as they are written, and no witness of #945 has the case.

### feature-2, tier B, rare: in a page's `<label>`, the split button still hears a click, and the texts say that it doesn't

- **Current behavior.** In a `<label>` whose first control is the split button, a press across its two buttons ends in a `click` on the split button. The parent's click activates the label, and the label activates the split button. This was so before the change too.
- **Evidence.** The _label_ lines of the [readings](checks/press-across.txt), the same in the three engines at the head. Two native buttons in a `<label>` do the same. With an `<input>` before the split button in the label, or beside a chip, the label activates the `<input>` once, and the split button and the chip hear nothing.
- **What it violates.** RD-227 property 1 says that no listener on the component hears a `click` for such a press, with no exception. Property 2, by which an ancestor does what it does by itself on a click, gives the result that is read. The JSDoc and `split-button.mdx` say that such a press activates neither button.
- **On the coordinator's question: yes, the record needs it.** The behavior is right by property 2 and is that of native buttons, so the code needs no change for it. Property 1, or the costs, has to name the case. Whether the package's documentation names it too is the architect's to say.

## The two differences from the plan's form

Both are within RD-227.

- **`disabled` is checked when the press ends: right, and needed.** Without the check, a chip that is disabled after a press from its remove button to a place outside it gives its parent a click, which property 3 excludes. One row fails without it in each engine. The check reads the host's attribute, which a disabled `<fieldset>` doesn't set. I read a split button that is disabled by a `<fieldset>` and by its attribute, after each kind of earlier press: it fires nothing, and its parent hears nothing, as without the change. The input chip isn't form-associated.
- **Only the main button counts: right.** Properties 1, 2 and 4 are about the press that makes the `click`, and the other buttons make none. With the right button pressed during the slide and released after it, the three engines still fire the slide's `click`. One row fails without the check in each engine.

The third addition, that the start is forgotten at the release and that an end without a start is no press across, serves property 4. One row fails without each part.

## The properties of RD-227

| Property | Reading |
| --- | --- |
| 1, neither button is activated | Holds, outside a `<label>` (`feature-2`) |
| 2, the parent gets one click | Holds. `feature-1` is what follows from it in a list item |
| 3, `removeonly` and `disabled` | Holds |
| 4, every other click stays | Holds |
| 5, the focus and the ripple | Holds. Its rows also pass without the change, as #945 says |
| 6, the documentation | The JSDoc and the page of each element say it, with the limit of `feature-2` |

- **The list items** give away the same clicks as before: the moved statements are the same, and the rows of `tests/list` pass unedited.
- **The comment in `button-group/styles/standard/main.styles.css`** is right now, and closes `reviewer-3` of the [merge's check](../owner-review-2026-12-21/feature-proof-unit-4-merge-claude.md): the group tells the member which neighbours are pressed, and `useGroupMember` moves the springs.

## What was run

- **Unmutated, Chromium:** the behavior rows of `tests/chip`, `tests/button`, `tests/list` and `tests/button-group`, 1410 passed. The spec rows are read from the run above.
- **Unmutated, Firefox and WebKit:** read from the run above. `chip.browser.test.ts`, `split-button.browser.test.ts` and the files of `tests/list` pass in both jobs.
- **Without the two calls' effect:** 29 rows of the two files fail in each engine, as the implementer's record has it for Chromium.
- **Mutations repeated in the three engines,** each alone, on the two files. Each fails the same rows in each engine:
  - property 1: the click not stopped; the rest of the host not a part;
  - property 2: no click for the parent; the browser's click not cancelled;
  - property 3: `disabled` not checked;
  - property 4: the rest given away; a script's click taken; `isTrusted` alone dropped; `detail` alone dropped; the memory not ended with the click; the start not forgotten; an end without a start not checked; the other mouse buttons followed.
- **Read from the implementer's record,** in Chromium: the chip's call after the chip's own click listener. The sizes are from his record too.
- **My probe,** in the three engines, at the head and without the change: its [text](probes/press-across.browser.test.ts.txt) and its [readings](checks/press-across.txt).

**Firefox timed out locally under load.** Four local runs of the two unmutated files in Firefox gave two clean ones and two with one and two timeouts of 15 s. One of the three rows is older than this unit. Two mutated runs had one such timeout each, beside the rows that the mutation fails. Other sessions were using the same container's memory, and the same rows pass in CI, so I report no finding.

## Baselines

No image changes and the unit has no proposal, so there was nothing to inspect. The visual rows pass in the run's `chromium` job.

## Not covered

Touch and pen input, and Safari itself, which RD-227 doesn't read either. A press across the members of a page's own button group, which #945 leaves out. A conflict with #971.
