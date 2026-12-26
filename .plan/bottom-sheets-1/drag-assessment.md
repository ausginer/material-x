# The sheet's drag and `@ydinjs/drag` — assessment after P1

**Status: decided.** `repo:RD-197` is amended: the sheet's drag is a behavior on `draggable`, `@ydinjs/drag` becomes a required peer dependency of `@ydinjs/material-x`, and the choices P1 held are fixed. The owner answered both questions that it left him on 2026-12-20: he approved [`drag:DRD-83`](../../packages/drag/.plan/decisions/DRD-83.md), by which a `Drag` carries its sample's time, and adopted [the rule](#the-owners-question-a-pointer-gesture-goes-through-ydinjsdrag) that a pointer gesture goes through `@ydinjs/drag`, which is `repo:RD-210`. Written by the architect on 2026-12-20 in slot g, on `material-x/bottom-sheets-1` at `7a9001b10`, on the coordinator's task after the owner's evaluation of [P1](p1-report.md).

## The question

The owner evaluated P1 through Mx Architect Explainer and approved continuing as planned for the API, the heights, the standard sheet's layer, the slide and the size. The drag waited for one question. `RD-197` gave two reasons for not using `@ydinjs/drag`: it is an optional peer that only `sortable-list` needs, and `mx-slider` tracks its own pointer. The owner reads both as false: no package is published yet apart from `@ydinjs/box-quad`, so being unpublished costs nothing, and `mx-slider` tracks no travel, because its native range drags (its pointer listeners read only the press, for its look). P1's drag repeats what `drag:DRD-17` already guarantees. His wider question: is drag designed right, if its main consumer writes its own gesture? Explainer's hypothesis: drag was designed for carrying an item, a gesture with no item to carry wasn't among its requirements, and the kernel joins two layers, the gesture and the operation.

## The probe

[`probes/draggable-sheet/bottom-sheet.ts`](probes/draggable-sheet/bottom-sheet.ts) is P1's element with its drag replaced by a behavior on `draggable`. Everything else is P1's. The readings are in [`checks/draggable-sheet.txt`](checks/draggable-sheet.txt): P1's own [drag probe](probes/drag.ts) on the probe element, the readings where the two may differ ([`extra.ts`](probes/draggable-sheet/extra.ts)) on both, and the sizes.

| The sheet needs | P1 writes it | On `draggable` |
| --- | --- | --- |
| A primary press of button 0 on the handle | `pointerdown`'s check | The kernel's admission. `admit` returns `{ item: handle }` |
| A travel before the press drags | a 4px vertical slop | the kernel's threshold, 8px of distance by default |
| The pointer kept through the drag | a capture at the press | a capture at activation |
| A press without a drag, Space and Enter toggle | the handle's `click`, with a `dragged` flag and a `detail` check | the handle's `click` alone: the kernel swallows the click that ends a drag |
| A release outside the window, a missed `pointerup` | not handled | the `buttons` check and the next press end the press (`DRD-17`) |
| The heights read once | in the first move past the slop | in `activate` |
| The height follows the pointer | every move | `start` and `move`: the sample that activates reaches `start` |
| The release's speed | event `timeStamp`s | `performance.now()` in `move` and `drop`: a `Drag` carries no time |
| The release decides | in `pointerup` | in `settle`, before the release removes the drag's height |
| `pointercancel` settles at the nearer height | in `pointercancel` | `settle` with `origin: 'interrupted'` |
| Escape | not handled: the dialog's close request runs | `settle` with `origin: 'escape'` |

**What the readings show.** All of P1's drag readings are the same on `draggable` in the three engines: the press, the tap, the page that doesn't scroll, and the ten releases. Three readings differ, as the checks' notes say:

- **Escape during a drag.** P1 closes the modal sheet. On `draggable`, the kernel cancels the drag and prevents the key's default, so the sheet goes back to its height and stays open. One Escape decides one thing, as it does for `sortable-list` inside a dialog (`DRD-17`), and a second Escape closes the sheet. **Kept.**
- **Escape during a press.** P1 captures at the press, so the release's click reaches the handle of the sheet that the Escape closed, and toggles `expanded` after `close`. In Firefox and WebKit the closed sheet reads `expanded` true, against `RD-197` property 8. The kernel captures at activation, and the defect doesn't occur.
- **A sideways move.** The kernel's threshold is a distance, 8px by default. A press moved 6px sideways toggles, as in P1. Moved 10px, it is a drag that changes nothing, and its click is swallowed, where P1's vertical slop makes it a press that toggles. **Kept,** at the default, which is Android's touch slop: a press that wobbles less still toggles, and one that travels isn't a tap.

**Focus.** The kernel records the focused element inside the item at the drop and restores it after `end`, only when focus has gone to `body`. The item is the handle. A modal sheet that a drag closes returns focus to its opener first, so the kernel restores nothing. The probe reads focus on the handle after a drag, as P1.

## What doesn't fit

1. **The release's speed.** A behavior's hooks receive no event, and a `Drag` carries no time. The probe reads `performance.now()` in its hooks, which is the time the hook runs, not the time of the input. Without a long task the two differ by a nearly constant delay, and the probe's releases read as P1's. During a long task, moves and the release queue and then run together: their hook times are close, so the measured speed and the pause before the release are wrong. Not measured. **`drag:DRD-83` proposes `Drag.timeStamp`,** the time of the sample that wrote `x` and `y`. The sheet's production unit implements it first, so the sheet never reads hook time.
2. **The sample that activates reaches `start`, not `move`.** A behavior that renders only in `move` draws nothing for the first sample. The probe's first run did that, and the sideways press settled at the content's height. Not a defect of the kernel: `start` is where an operation's first drawing goes, and the probe's `start` renders. `DRD-83` adds the sentence to `draggable`'s documentation.
3. **Parts of the kernel the sheet doesn't use:** the verdict, the focus restore and the keyboard command. They weigh 327 B of the kernel's 2150 B Brotli.

Nothing else is missing. The sheet's behavior needs no capability, no lift, no `requestStep` and no verdict.

## Size

Brotli bytes, on one tree at `7a9001b10`:

| Row                          |    P1 | On `draggable` |
| ---------------------------- | ----: | -------------: |
| `bottom-sheet/bottom-sheet`  |  3947 |           5837 |
| `complete`                   | 56676 |          56573 |
| `complete` without the sheet | 55433 |          55433 |

- **A page that uses the sheet and nothing else of drag pays 1890 B more:** the kernel, 2150 B, less the pointer code that P1 writes in place.
- **A page that already loads drag,** through `mx-sortable-list` or its own use, pays less than P1: `complete` shrinks by 103 B, and the sheet adds 1140 B to it where P1 adds 1243 B.
- **A page that uses neither pays nothing.** Each entry imports what it uses.

**The plan's 5 KB boundary** was set for P1's entry. On `draggable`, the entry holds the kernel, about 2.1 KB, which the sheet doesn't own, so the plan's boundary becomes an entry above 6 KB, or a sheet that adds more than 1.3 KB to `complete`.

## What a required dependency costs

- **The manifest.** `@ydinjs/drag` stays a peer, because a page that uses drag itself must share the copy: `DRD-17` guarantees nested roots within one copy, and two copies ship the kernel twice. `peerDependenciesMeta` stops marking it optional, because `CONTRIBUTING.md` §Dependencies of a published package marks a peer optional only when an optional entry point alone imports it, and the sheet is a basic container. npm and pnpm install a required peer; Yarn warns.
- **The install.** Every consumer of material-x installs `@ydinjs/drag` and its dependency `@ydinjs/box-quad`: 99.7 KB and 10.4 KB as gzip tarballs of their `files`, 354 KB and 45 KB unpacked, source maps included. Estimated from the files in the workspace, since neither is published.
- **The page.** As in Size: nothing for a page without the sheet or the sortable list.

## Is drag designed right?

**For this consumer, yes.** The hypothesis doesn't hold against drag's record:

- **A gesture with no item to carry was a requirement.** [`tests/fixtures/resize-handle.ts`](../../packages/drag/tests/fixtures/resize-handle.ts) is drag's _"smallest useful behavior: no lift and no verdict"_: its `item` is its handle, it resizes another element, and Escape restores the size. Its bundle is a size row, _example: resize handle_, with a ceiling since `drag:DRD-68`. The sheet's behavior has the same shape, with a fling added.
- **`item` names the operation's subject,** and nothing in the kernel carries it. The lift, the landing and the displacement are capabilities that a behavior composes, and the sheet composes none.
- **The kernel does join the gesture and the operation,** by design: one pass, one decision, then `settle` and `end`. Only the verdict, the focus restore and the keyboard command are the operation's alone, and their 327 B is the most that a gesture layer without them would save the sheet.

**Why the sheet wrote its own** was `RD-197`'s premise, not a misfit. A gesture needs the threshold, the capture, the button check, the click guard, nested roots and Escape, and the kernel already guarantees each against the faults that drag's reviews found. P1 wrote four of them, missed two, and has a defect that the kernel doesn't.

**The gap is the sample time,** which no item-carrying behavior needed: a sort or a drop reads where the pointer is, and a fling reads how fast it went. `DRD-83` closes it with one field.

## The options

- **(a) Chosen: the sheet on `draggable`, with `RD-197` amended.** It meets every reading of P1, fixes one defect, gives Escape one meaning, costs a page that uses only the sheet 1.9 KB, and costs a page that already loads drag nothing.
- **(b) Rejected: a gesture layer carved out of the kernel under a new decision.** It would save the sheet at most 327 B, and add a second public kernel with its own contract, its own size rows and the re-proof of the guarantees that `DRD-17` and the reviews established. `CONTRIBUTING.md` Part II §6 asks for one shared mechanism where two paths differ slightly, and for this measurement before machinery is added.
- **(c) A recorded design gap in drag:** taken for the one real gap, as a proposed decision rather than a note, because it changes `Drag`'s public type. `DRD-83` is that record.

## The owner's question: a pointer gesture goes through `@ydinjs/drag`

The owner proposed the rule. The architect recommends it, with this scope:

> **A pointer gesture in the monorepo is a behavior on `@ydinjs/drag`'s `draggable`, not pointer tracking written in place.** A pointer gesture is a press whose travel the code follows after a threshold: a drag, a resize, a swipe or a fling. Out of scope: a reaction to a press or a hover with no travel, such as a ripple, a pressed look or a tooltip, and the drag of a native control, such as `mx-slider`'s range. A gesture that `draggable` can't express is a decision in drag's record before it is written anywhere.

**Why it needs his word.** It binds every package, and makes `@ydinjs/drag` a dependency of any package that has a gesture. It is a rule of `CONTRIBUTING.md` Part I, whose change has its own documentation pull request. `RD-197`'s amendment doesn't depend on it: the sheet is on `draggable` for the reasons above.

**Answered 2026-12-20, relayed by the coordinator and recorded on 2026-12-21:** the owner adopted the rule as worded above. `repo:RD-210` records it, and its documentation pull request puts it in `CONTRIBUTING.md` Part I.

**What the answers changed in this text.** The status said _"`drag:DRD-83` proposes that a `Drag` carry its sample's time, for the owner's approval. The rule that a pointer gesture goes through `@ydinjs/drag` is the owner's question, below."_ The first item of [What doesn't fit](#what-doesnt-fit) ended _"The sheet reads hook time until it is implemented."_

## Not read

- A real device's touch: the touch readings are Chromium's emulation, as P1's.
- A release outside the window, and Yarn's install, neither of which a driver gives here.
- The effect of a long task on a speed read at hook time.
