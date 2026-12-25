# Prototype P1 of the time pickers — report

**Status: built, and accepted by the owner on 2026-12-25** ([his evaluation](#the-owners-evaluation)). Its code is a prototype's and isn't accepted for production. Written by the implementer on 2026-12-22 for #939, against [`repo:RD-219`](../decisions/RD-219.md) and [the plan](time-pickers-plan.md#prototype-p1), on `proto/time-pickers-1` from `2969ae172`. The code is commit `44f931770`.

## Try it

From `packages/material-x`:

```sh
aube exec just docs-dev
```

It serves port 6006. If another session's Storybook has that port, use another one:

```sh
aube exec just docs-prepare
aube exec storybook dev --config-dir ../../.storybook -h 0.0.0.0 -p 6009 --ci
```

The stories are under **Time picker (prototype P1)**.

**On a phone.** No recipe of the repository covers it. The devcontainer publishes no port, and its `forwardPorts` reach the computer alone. Storybook itself listens on every address of the container and accepts every host name. Two ways should work, and **neither was tried**:

- **Android, with Chrome on the computer and a USB cable:** turn on USB debugging. In `chrome://inspect/#devices`, _Port forwarding_, add port `6009` with `172.17.0.2:6009`, the container's address on 2026-12-22. Then open `http://localhost:6009` on the phone.
- **Any phone in the same network:** a relay container on the host, `docker run --rm -p 6009:6009 alpine/socat tcp-listen:6009,fork,reuseaddr tcp-connect:172.17.0.2:6009`. Then open `http://<the computer's address in the network>:6009`. The Storybook is open to that network while the relay runs.

The phone needs Safari 27.3 or Chrome 144.

**The owner's Android phone** opens `http://localhost:6006`, as he did for the scroll field on 2026-12-23. So this branch's Storybook needs port 6006 itself. With another worktree's Storybook there, the phone shows that one's stories.

**A story without Storybook's interface** has an address of its own, `/iframe.html?viewMode=story&id=time-picker-prototype-p1--orientation` for _Orientation_. A phone on its side needs it ([why](#horizontal-on-the-phone)).

## The owner's evaluation

Written by the architect on 2026-12-25, as the coordinator relayed it. The owner tried the prototype on his Android phone, whose browser was Firefox by the last report, and on a desktop. **He likes all of it, and the dial most of all.**

| Scenario | His answer |
| --- | --- |
| **The Hand Between Numbers** | The copy of the ring, clipped to the hand. He sent a screenshot of 07:07, where one digit of 05 is dark on the hand and the other light beside it, and wrote that the numbers are easy to see and that the change from black to white is good. He didn't name the variant. The coordinator read it as the first one and told him so |
| **Change Of Mode** | Animated |
| **Orientation** | On the desktop both dialogs opened. On the phone _Vertical_ opened and _Horizontal_ didn't, and Storybook's interface was in the way. He read no window size out |

`RD-219` has the two choices, in properties 5 and 9.

### Horizontal on the phone

**The cause is Storybook's interface around the story, and neither the picker nor the story.** [`probes/orientation-phone.ts`](probes/orientation-phone.ts) presses the three buttons by touch in windows of a phone's size, in Playwright's Chromium 158 and Firefox 159, which read the same ([output](checks/orientation-phone.txt)):

| Window | In Storybook | The story alone |
| --- | --- | --- |
| Upright, 412×780 and 412×560 | All three open: _Unset_ and _Vertical_ with the vertical dial, _Horizontal_ with the scroll fields | The same |
| On its side, 915×412 | Storybook's list and panel leave the story 72px of height, and no button is in sight. After scrolling to a button, the dialog opens cut to those 72px | All three open: _Unset_ and _Horizontal_ with the horizontal dial, _Vertical_ with the scroll fields |
| On its side, 850×340 | The story gets 40px behind the panel. No button is in sight, and **no dialog opens** | All three open with the scroll fields |

- **The rule of `RD-219` property 12 is at work beside it:** _Horizontal_ on an upright phone shows the scroll fields, because the dialog with a horizontal dial is 572px wide. That dialog does open.
- **Not established:** whether he held the phone upright or on its side, and which size its window has. No phone was read. If a press on _Horizontal_ opened nothing on the upright phone, this reading doesn't explain it.
- **The story isn't repaired,** because it isn't at fault. Its own address avoids the interface.

## What to look at first

1. **Orientation**, on the phone in landscape: the line at the top prints the window's size with the browser's bars, and what the dialog draws. T12 was to take its window from this reading, and doesn't need it since 2026-12-25 ([plan](time-pickers-plan.md#the-window-of-t12)).
2. **How Far A Fling Goes**, on the phone: a hard fling of the minutes with 30, 60 and 120 rows around the value. Each prints how far it went.
3. **In Long Page**: whether a scroll field that takes the page's wheel or swipe is a nuisance.
4. **In Dialog 12 Hours** and **24 Hours**: the press, the drag and the hand. The arrow keys in a scroll field, where ArrowUp is the previous value.
5. **The Hand Between Numbers** and **Change Of Mode**: two variants side by side in each.

## What was built

| Path in `packages/material-x/src/time-picker/` | What it has |
| --- | --- |
| `time-picker.ts`, `modal-time-picker.ts`, `time-picker-like.ts` | The two elements and their common attributes |
| `hooks/useScrollField.ts`, `useTypedField.ts`, `useTimeFields.ts` | The fields and the period |
| `hooks/useDial.ts`, `useMode.ts` | The dial on `draggable`, and the toggle |
| `time-picker.stories.tsx` | The stories |

`files.json`, `package.json` and `src/react.ts` list the elements.

## Chosen, and why

- **The rows of a field: 61, with 30 around the value.** When the field rests, the numbers are written again around the value and the field jumps to its middle row. Nothing decides the number until the phone's fling is read.
- **A field is placed when it gets a box,** by a `ResizeObserver`. This covers a closed dialog, a closed popover and `hidden` with one mechanism.
- **A key or a press sets the value at once, and the scroll only shows it.** So keys that come faster than the scroll aren't lost.
- **`matchMedia` tells the dialog that the dial has no room,** with the sizes 304×472 and 572×376. The listeners exist only while the dialog is open.
- **The hand: a copy of the ring, clipped to the handle.** With covered numbers in `on-primary`, the part of a digit outside the handle is white on white and disappears. Material's own image of the 24-hour dial hides the covered number under the handle, a third way that no story shows.
- **The dialog changes its height at once.** The animated variant is in the story, for the owner to choose. He chose the animated one on 2026-12-25.

## Readings

[`probes/p1.ts`](probes/p1.ts), output in [`checks/p1.txt`](checks/p1.txt), with real mouse, wheel and key input in Playwright's Chromium 158, Firefox 159 and WebKit 27.2.

- **First drawn hidden:** right in all three engines, also for a value changed under `hidden`, and with no event.
- **A write by the page while a wheel moves the field:** the page's value holds, and nothing fires after it. A key during the movement counts from the value under the wheel at that moment.
- **70 quick ArrowUp and five quick ArrowDown** all count, in the three engines.
- **Two quick presses on the value below move by one,** not two, in the three engines: the second press meets the row that the first one chose.
- **`change` during a long wheel movement:** Firefox ends the scroll after each notch, so 40 notches gave 40 `change` events. Chromium gave 1 to 7 and WebKit 2 to 4. A page that saves on `change` saves that often.
- **The window's change:** the dial, its orientation and the scroll fields follow the table of `RD-219` in the 24 cases read, and nothing of the dialog was outside the window or scrolled. The time, the chosen unit and the focus survive the turn and the way back. A drag in progress ends and keeps its last time. A half-typed hour stays.
- **React 19:** `value="07:30"` works, and the user's time survives a render. **A component that makes a new, equal `PlainTime` at each render writes 07:30 over the user's 08:30,** in the three engines. One made once doesn't.
- **The dial:** a drag crosses to the inner ring and back. Escape during a drag restores the time and leaves the dialog open. In Chromium and WebKit a release outside the window ends the drag.
- **A finger, in Chromium's emulation alone:** a swipe that starts on the hour moves the hour and not the page. A tap and a drag work on the dial.
- **The change of mode:** 472px to 200px, at once or over about 450ms.

**WebKit needed three repairs,** which production has to keep: a press whose number is written again before the release gives no `click`; the caret goes to the press after `click`, so `mouseup` is cancelled in the typed fields; and a smooth scroll that replaces another can stop with no `scrollend`, so a field that stands still for 150ms before its target jumps to it. The 150ms is a choice and not a measurement.

**Size,** Brotli, by `just size`:

| Entry                                   |  Bytes |
| --------------------------------------- | -----: |
| `time-picker/time-picker`               | 12,579 |
| `time-picker/modal-time-picker`         | 16,321 |
| `complete` with them                    | 62,276 |
| `complete` without them, the same build | 56,576 |

So the two add 5,700 bytes to the whole library. Each entry alone includes the core and the buttons and icon that it uses.

## Not read, or not known

- **No phone and no real Safari.** Emulated touch has no inertia, so nothing here says how far a fling goes, or that it always ends on a value.
- **Firefox and a release outside the window.** In the probe the drag didn't end there, and the next Escape cancelled it instead of closing the dialog. Whether Firefox does this for a real mouse, or Playwright doesn't deliver the event, isn't established. The Firefox lines after it start from another time for that reason.
- **No screen reader** was used.
- The dialog's height in landscape on a phone is still the plan's estimate, 330 to 350px. At 852×340 on a desktop the dialog draws the scroll fields.

## Missing

- Tests, visual rows, documentation, forced colors and validation, which P1 doesn't owe.
- The restoring of a form's state, and an edit that is made before the element is defined.
- The ripple of AM and PM.
- The reference from the `support` text to the picker for a screen reader.
- Enter in the page's typed fields doesn't submit the form.

## Known defects

- A `lang` that isn't a valid language tag makes `Intl` throw. This is read from the code, not tried.
- OK listens to `click` and not to a command, so its route differs from `mx-dialog`'s.
- The templates use the older parts mechanism, because the includes of `RD-208` aren't on this branch.
- The Russian story's _Cancel_ and _OK_ are English. The texts are the story's own, and the package ships none.
