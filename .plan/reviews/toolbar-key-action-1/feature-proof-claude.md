# Feature proof: the docked toolbar's key-action example

- **Reviewed:** `a8740ca650f7d105a430e33064166fd77f98c567`, on `material-x/toolbar-key-action-1` (#913), from `eb362e4f8`.
- **Contract:** #912 r0, which names no decision.
- **Verdict: #912 r0 is met.** No finding. `verify`'s run [50877532932](https://github.com/ausginer/material-x/actions/runs/50877532932) passed on the reviewed head, in the three engines and `docs`.

## What was read

**Property 1 is met in Chromium, Firefox and WebKit.** The rule was taken from the rendered documentation page, as the text of its code block in Storybook, and applied to the witness's toolbar in a window 1280px wide ([probe](probes/rendered-example.mjs.txt), [readings](checks/rendered-example.txt)). The centres of the five items, in px, with an `mx-icon-button` as the key action:

| Rule | `spaced` | `centered` |
| --- | --- | --- |
| None | 40, 340, 640, 940, 1240 | 480, 560, 640, 720, 800 |
| The example at `7183c64d7` | 40, 340, 640, 940, 1240 | 480, 560, 640, 720, 800 |
| The example on the page now | 40, 92, 640, 1188, 1240 | 40, 120, 640, 1160, 1240 |

- **The three engines agree** on this table.
- **With an `mx-button` as the key action,** the example now gives the third row's centres, and the button's is within 0.01px of 640. The example at `7183c64d7` moves nothing.
- **`arrangement` omitted** reads as `spaced` does.
- **The page in Storybook:** the rule and the sentence above it render as written, with no page error. The implementer hadn't looked at it. This was read in Chromium.
- **The sentence is true.** The host of both elements is `display: contents`, and `impl` is a documented part of each (`@csspart`).

The implementer's readings in `.plan/toolbar-key-action-1/` are the same as these wherever both have the case.

## Mutations

The unit has no suite row. The one mutation is the rule at `7183c64d7`, which removes the property's mechanism. It was repeated in the three engines, and the witness fails with it in each. None was read from the implementer's record alone. The right-to-left readings, which #912 doesn't ask for, are the implementer's and weren't repeated.

## Why the issue's centres differ

**The issue's table is what the toolbar gives when the `impl` part of its icon buttons has no padding and no margin.** With a page rule that sets both to 0 on `mx-icon-button::part(impl)`, every centre of the table comes back for no rule and for the rule on the part, in both arrangements: 28, 334, 640 and 28, 56, 640 with `spaced`, and 528, 584, 640 and 28, 84, 640 with `centered` ([probe](probes/issue-centres.mjs.txt), [readings](checks/issue-centres.txt), Chromium only).

- **The size of the difference:** the button's box is then 24px wide and not 40px, and the 4px on each side that completes the toolbar's 48px target is gone.
- **Not known:** what removed the padding and the margin in the issue's reading. Its probe isn't on the branches that #912 links. Reading before the first frames, quirks mode, a minified bundle, an `mx-icon` that isn't defined, a page's `* { margin: 0; padding: 0 }` and the button's space tokens at 0 don't give those centres.
- **It doesn't change the verdict.** The property names 640px, and the order and the edges, and no other centre. No source of the button or the toolbar changed between `7183c64d7` and the reviewed head.

## Cases beyond the witness

The three engines agree on the centres in each, within 0.02px.

- **Other key actions:** a large filled icon button, a medium button with a long label, a link button, a link icon button, a switch button and a switch icon button are each in the middle too.
- **Narrow windows,** with five icon buttons: the key action is in the middle at 600, 412, 360, 320 and 280px. Where the items leave no free room, as with `centered` at 360px and less, the example has no room to set the key action apart. The key action also loses the 4px of its target on each side there, because the page's margin replaces the button's.

## Observation for the architect

**With a different number of items on its two sides, the key action isn't in the middle.** With three icon buttons before it and one after, its centre is at 692px of 1280, because the rule divides the free room equally. #912 lists this case as not read, and the sentence _"A key action in the middle"_ doesn't state the condition. The sentence said the same before this unit. It isn't a finding against #912 r0.

## Not covered

- **The suite** wasn't run locally: the unit adds or changes no test file, and no test reads the example. `verify` ran it in the three engines.
- **Baselines:** the unit changes nothing that a visual row draws, and has no proposal. Nothing was inspected.
- **Safari:** WebKit here is Playwright's.
- **A key action that isn't a button,** such as a button group, and one inside another element, such as a tooltip.
