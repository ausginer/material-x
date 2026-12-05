# A held touch's pressed appearance (#350)

Read on 2026-11-30 by the architect, at `50abedc89`. The engines are Playwright 1.65.0's Chromium 158.0.8127.18 and Firefox 159.0, and the runner is Vitest 5.1.0.

## The observation

#350 reports that while a finger holds an `mx-checkbox` down, the host matches none of `:hover`, `:focus-within` and `:active`, and draws its resting outline. A probe of #338's second recheck saw it, in Chromium only ([probe](../reviews/checkbox-colors-1/probes/recheck-2/zz-proof-active.browser.test.ts.txt), [reading](../reviews/checkbox-colors-1/checks/recheck-2/active.txt)).

## The outcome

**No finding is registered, and the package doesn't change.** The reading is the emulation's, not the checkbox's: under the touch that the suite can make, no engine gives anything `:active` while a finger rests, bare native controls included. The part of the pressed appearance that the package draws itself, the press wave, starts while the finger rests. #350 closes with this reading.

## What a pressed control draws

- **The press wave** is the ripple, `useRipple` in `core/animations/ripple/ripple.ts`. It follows the pointer's own events. For a touch it waits 150 ms, so that a scroll shows no wave, and then grows while the finger rests. The checkbox, the radio, the buttons and the list items use it.
- **The rest of the pressed look** is the tokens' `pressed` state, which each renderer maps to `:active`: `STATE_MAP` in `checkbox/styles/utils.ts`, `radio/styles/utils.ts` and `list/styles/utils.ts`, `BUTTON_STATE_MAP` in `button/styles/utils.ts`, which the FAB also uses, and `pressedState` in `button-group/styles/utils.ts`. For an unselected checkbox, that is the `on-surface` outline.
- **Material Web splits it the same way.** Its ripple draws the state layer. `:active` selects the checkbox's pressed outline, container and icon, and the radio's pressed icon (`checkbox/internal/_checkbox.scss` and `radio/internal/_radio.scss`, read at `material-components/material-web@875a8b6b8`).

## The readings

**Bare native controls** ([Chromium](probes/native-touch.ts.txt), [Firefox](probes/native-touch-firefox.ts.txt)): a `<button>`, touched at its centre, held for 600 ms and lifted. Chromium's touch is CDP's `Input.dispatchTouchEvent`. Firefox's is its own `synthesizeTouchEvent` through Marionette, as in [`held-press-firefox.ts`](../slider-1/probes/held-press-firefox.ts).

|  | While the finger rests | After the lift |
| --- | --- | --- |
| Chromium, no emulation | nothing | `:hover :active` for about 150 ms, then `:hover` |
| Chromium, `hasTouch` | nothing | the same |
| Chromium, `hasTouch` and `isMobile` | nothing | the same |
| Firefox | nothing | nothing, and no `click` |

The transcripts are [Chromium's](checks/native-chromium.txt) and [Firefox's](checks/native-firefox.txt). In each, the first bracket is the state before the touch.

**The components, in Chromium** ([probe](probes/zz-touch-held.browser.test.ts.txt), [reading](checks/components-chromium.json)): the suite's `touch` command, which is the same CDP call with no emulation. Each fixture is touched at its centre, sampled at about 120, 220, 370 and 670 ms, lifted at about 685 ms, and sampled again 50 ms later.

|  | While the finger rests | After the lift |
| --- | --- | --- |
| `mx-checkbox` | no pseudo-class; the resting outline, `rgb(66, 73, 55)`; the wave running from the 220 ms sample | `:hover :focus-within :active`; the outline moving to `on-surface` |
| `mx-radio`, `mx-button`, `mx-list-button-item` | no pseudo-class; the wave running from the 220 ms sample | `:hover :focus-within :active` |
| `<button>`, `<input type="checkbox">` | no pseudo-class | `:hover :focus-within :active` |

`mx-button`'s pseudo-classes are read on its inner `<button>`, because the host is `display: contents`.

## Why nothing is to be done

- **The checkbox does what a native control does.** In every touch the suite can make, a resting finger gives no element `:active`. The checkbox's resting outline follows from that alone.
- **The radio and the other press-layer controls read the same.** Their wave starts while the finger rests, and their `:active` look waits for the engine's `:active`.
- **The package's own part holds.** The wave is Material's pressed state layer, and it shows a held touch after Material's delay, in every component read.
- **Moving the pressed look off `:active` isn't warranted by this.** The slider made that move ([`slider-plan.md`, _The held state_](../slider-1/slider-plan.md)), on readings with a mouse in three engines: WebKit's loss during a still press, and a pressed look shown for a press on the label, for the right button and for a disabled slider. For touch, that ruling says the emulation's missing `:active` _"isn't a claim about a phone, and it isn't a thing to rely on either"_. Nothing here shows a pressed look missing on a device, and the move would change the pressed look of six components.

## Not read

- **Real devices:** Chrome and Firefox on Android, and Safari on iOS. Whether they give the host `:active` while a finger rests is the only open question. The emulations above give no element `:active` under a resting finger, so they can't answer it. A phone that shows the wave and not the pressed outline would be a new observation.
- **WebKit:** Playwright's touchscreen only taps, so no finger rests.
- **The components in Firefox:** the suite's `touch` command is CDP, Chromium's alone.
