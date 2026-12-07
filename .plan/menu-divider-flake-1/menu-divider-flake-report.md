# The menu's divider row reads the menu at its full scale in WebKit: the report

**Implemented 2026-12-06 by the implementer, on `material-x/menu-divider-flake-1`,** on the coordinator's task for #585 r0, from `d7c9010ae`. The witnesses are in [`witnesses.txt`](checks/witnesses.txt), and the probe is in [`finish-entry-timing.browser.test.ts.txt`](probes/finish-entry-timing.browser.test.ts.txt).

## Cause

In WebKit, `Animation.finish()` on the menu's entry animations, `menu-grow` and `menu-fade`, starts CSS transitions on the host's `scale` and `opacity` at the next style change. They run from the value that the animation had, about `1 0.8`, to `none`, because the host declares `transition: scale …, opacity …`. This happens only when a rendering update has run between `showPopover()` and `finish()`. The probe forces that order with a frame, a busy wait or a timeout before `finish()`, and reads 0.7999954 and then 0.8446197, which run 47703990429 also read. Chromium starts no transition.

`finishEntry` read `menu.getAnimations()` once, before the transitions existed, so they ran through the row's two reads. A slow page in CI gives the rendering update its time. Local runs don't: 17 whole-file runs and one run of the whole WebKit project passed before the fix.

The menu's source isn't the cause. A page doesn't finish the entry. When the entry ends by itself, its value at the end is the transition's end value, so no transition runs.

## What changed

- **`tests/menu/menu.browser.test.ts`,** `finishEntry`: it finishes the menu's animations until `getAnimations()` lists none. `getAnimations()` brings the style up to date, so the second call lists the transitions that the first `finish()` started. `showMenu` and `open` call it, so each row that opens a menu with them reads it at full scale.

## Witnesses

- **Property 1, full scale.** The probe's three failing orders pass with the fixed helper, in WebKit, and all five pass in Chromium. 20 consecutive local whole-file runs in WebKit pass. **The 20 runs in CI's WebKit environment are not made.** No role can dispatch a workflow, and the owner starts them, as the closing message says.
- **The witness of property 1 was amended 2026-12-07 by the architect,** in #585 r1, on the owner's answer: 20 local whole-file runs in WebKit, and the probe's forced orders, which fail with `d7c9010ae`'s helper and pass with the fixed one. The 20 runs in CI's WebKit environment are no longer owed.
- **#429's witness.** With `::slotted(*) { flex-shrink: 1 }`, the row fails in WebKit and Chromium, with the divider at 0.

## Limits

- `tests/menu/menu.spec.browser.test.ts`'s `createMenu` finishes the menu's animations in the same one pass, and so do the visual helpers of `menu.visual` and `forced-colors.visual`. The visual rows run in Chromium alone, which starts no transition. No spec row has failed this way in the runs that the issue read, and this unit doesn't change them.
