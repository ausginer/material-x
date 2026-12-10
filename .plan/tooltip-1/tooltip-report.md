# `mx-tooltip` and `mx-rich-tooltip` — implementer's report

**Status: stopped at the plan's stopping boundary, returned to the architect.** Written by the implementer on 2026-12-10, on the coordinator's task for #680, on `material-x/tooltip-1` from `21dc234a6`, implementing [`repo:RD-155`](../decisions/RD-155.md) as amended and [the plan](tooltip-plan.md). No row of the plan is written yet.

## What stops the unit

The plan's [stopping boundary](tooltip-plan.md#stopping-boundary): _"the popover isn't anchored to the slotted anchor by `showPopover({ source })` in an engine"_. In Chromium 158 it isn't, for every anchor whose element has no box, which is every element of the button family that the plan's examples slot: `mx-icon-button` and `mx-button` are `display: contents` hosts. CSS anchor positioning anchors only to an element that generates a box, so the popover keeps its static place at the window's top-left corner ([probe](probes/anchor-box.browser.test.ts.txt), [readings](checks/anchor-box.txt)):

| Anchor | Popover |
| --- | --- |
| a native `<button>` | centred above it, as `RD-155` property 3 says |
| `mx-icon-button` | at 4, 2 |
| `mx-button` | at 4, 2 |
| a `display: contents` `<span>` around a `<button>` | at 4, 2 |

The architect's probe slotted a native `<button>`, which has a box. T6 and T7 can't hold for the package's own buttons as `RD-155` stands, and the fix touches what `RD-155` rejected or `RD-125` excludes: a host with a box (rejected, it changes the page's layout), the anchor's shadow tree (outside what the tooltip may read), or the button family's hosts.

**A second reading, for property 7 and T19.** The same probe read Chromium's tree with the tooltip closed. With a native `<button>` the button node has the text as its description. With `mx-icon-button` and `mx-button`, the description is on the host's `generic` node, and the `button` node that takes focus has none: the button family copies the host's `aria-describedby` attribute, which `ariaDescribedByElements` writes as `""`, to its inner button, and doesn't give it the host's elements, as `mx-slider` and the search elements do. The plan's stopping condition reads _"the anchor's description isn't the tooltip's text"_: the anchor element has it, and the node that a screen reader reaches on focus doesn't.

## What is committed

The provisional source of the plan's work item 1, at its source paths: `src/tooltip/` with `tooltip.ts`, `rich-tooltip.ts`, `useTooltipBehavior.ts`, the templates and `styles/` (a shared sheet, `plain/` and `rich/`). It typechecks, and `fmt` and `lint` pass. It isn't in `files.json`, `package.json`, `react.ts` or `preflight-restore.css`, so no suite that lists the package's elements reads it. Known before any row: a second click on a persistent tooltip's anchor reopens it, because the `auto` popover's light dismiss closes it at the press before the anchor's `click`; the toggle needs the open state at the press.

## Next

The architect rules how a tooltip is anchored to, and describes, an anchor without a box, and the implementer resumes from work item 1 on this branch.
