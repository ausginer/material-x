# Elements that a wrapper forwards to a component

What a person meets when a page's own element wraps a component and forwards the page's elements to it, as in `<mx-tooltip><slot></slot>…` in the wrapper's shadow tree. The finding is #1142, which has the results and the required properties. This record says what was read, and how.

Read on 2026-12-25 in Playwright's Chromium 158, Firefox 159 and WebKit 27.2. Each case is read twice, with the component's elements in it directly and forwarded.

| Probe | What it reads | Built from | Readings |
| --- | --- | --- | --- |
| [tooltip-input](probes/tooltip-input.ts.txt) | whether the tooltips open, where and until when, by a mouse, the keyboard, a touch and `show()` | `2ecec9d96`, the head of #1126 | first part of [Chromium](checks/tooltips-chromium.txt), [Firefox](checks/tooltips-firefox.txt), [WebKit](checks/tooltips-webkit.txt) |
| [tooltip-description](probes/tooltip-description.ts.txt) | the anchor's name and description in the engine's own accessibility tree, and what a reference may name without the package | `2ecec9d96` | second part of the same files |
| [parents](probes/parents.ts.txt) | the elements that look for their children, results or an item's part in a slot | `343c4bd29`, the head of #1138 | [Chromium](checks/parents-chromium.txt), [Firefox](checks/parents-firefox.txt), [WebKit](checks/parents-webkit.txt) |

The three probes import [page](probes/page.ts.txt), which builds the page. To run them, copy the four files without `.txt` to a directory that finds `playwright` and `rolldown`, and build the packages first.

## What the readings mean for the repair

- **A wrapper's slot isn't a dead end for the platform.** `mx-menu` and `mx-dialog` read their slots with `flatten: true`, and work in a wrapper. They are the probe's controls.
- **A change behind a forwarded slot is heard.** A `slotchange` of the wrapper's slot reaches the component's slot in the three engines, as #1138's readings of it show.
- **The two trees limit the description.** A button can refer to an element of its own tree. It can't refer to one in the wrapper's shadow tree, nor to the wrapper's slot. So the tooltip has to name the page's text and not the slot that carries it, and text that is in the wrapper's shadow tree can't describe the page's button. That is question 1 of #1142.

## Not read

- A held touch in Firefox and WebKit, which Playwright gives only in Chromium.
- The description in WebKit's own tree, which its protocol doesn't give. The list that the tooltip writes was read there.
- Safari itself, a real phone and a screen reader.
