# A checkbox's mark animates in only on a change — report

Implements #741 r2, with `repo:RD-139` and `repo:RD-143` read at `e1be99747` and the architect's [ruling](ruling.md) at `1bc072378`, on `material-x/checkbox-reveal-1` from `origin/main` at `e1be99747`. Written by the implementer on 2026-12-14: the work of r0 at `65dd94e6f`, property 5 of r1 after it, and r2's no-change rows of property 5. The checkbox's sources at `e1be99747` are as at `2488572dd`. Every reading below is Chromium's. Firefox and WebKit are CI's `verify`.

## The change

- **`packages/material-x/src/checkbox/styles/default/main.styles.css`.** `:state(checked)` and `:state(indeterminate)` declare only the revealed `clip-path` on `.icon`. The two reveals are under `:state(check-reveal)` and `:state(indeterminate-reveal)`, each named after its keyframes, with the same durations and easings, without `forwards`. The keyframes don't change.
- **`packages/material-x/src/checkbox/checkbox.ts`.** One `showMark` writes the mark from `indeterminate` and `checked`. When the mark changes on a box that has been drawn, it sets the reveal state of the new mark and clears the other one. No mark clears both. The box counts as drawn from the first frame after each connection. A reveal's state leaves at its `animationend` or `animationcancel`, as the tab's indicator states do, and at the disconnection, which also cancels the frame. Its JSDoc and `checkbox.mdx`'s _States_ say that the mark animates in only on a change.
- **A change under `display: none` (property 5).** A change that gives a drawn box a mark requests a frame, and in it `dropHiddenReveal` clears both reveal states when `checkVisibility()` finds that the host has no box. A box under `display: none`, its own or an ancestor's, starts no animation, so the state would otherwise start the reveal when its box returns. The read waits for the frame because one in the change's task would style the box there, once for each box that a script changes in one task. A box with no change requests no frame, and on a box that has its box the frame clears nothing, so its reveal plays. A box that returns with no change has no reveal state: the state leaves at the reveal's end. The JSDoc and `checkbox.mdx`'s _States_ name the case.
- **Rows.** `tests/checkbox/checkbox.browser.test.ts` has the rows of properties 1 to 3 and 5. The site's fixture has `pass/pages/checkbox.astro`, with a checked and an indeterminate box, and `tests/rows/snapshot-fixture.node.test.ts` has the finding's two rows. `tests/support/snapshot.ts` gains `recordAnimations`, an init script that reads every animation of the document and of each shadow root, whatever its play state, in each frame from the page's start, and `StateOptions.isRecording`, which installs it.
- **Existing rows.** The reduced-motion sweep's checkbox rows, `mx-checkbox, checked`, `mx-checkbox, indeterminate` and `--md-checkbox-check-duration`'s, mounted a box that was already checked and read its reveal. They now mount an unchecked box and set the attribute once it is drawn, so they read the reveal of a change. Their assertions don't change. The comments of the visual file's `settleFixture` and of `tests/browser.ts`'s `settleAnimations` no longer describe a reveal that `forwards` holds. No visual or spec row changes.

## Witnesses

| Property | Rows | Head | Mutation |
| --- | --- | --- | --- |
| 1 | _"should run no animation on a box %s in the page's markup"_, _"… that a script creates %s before connecting it"_, _"… %s that is taken out during its reveal and connected again"_, _"… that a script sets %s in the task that connects it"_, for `checked` and `indeterminate` | pass | M1 fails all eight. M3 fails the two of the last case |
| 2 | _"should run no animation on a box %s that upgrades with a declarative root"_, both states | pass | M1 fails both |
| 3 | _"should play the check reveal when a drawn box is checked"_, _"… indeterminate reveal when a drawn checked box becomes indeterminate"_, _"… check reveal when a drawn checked box stops being indeterminate"_ | pass | M1 passes all three |
| 3, reduced motion | The sweep's three checkbox rows, as changed above, and _"checks a checkbox"_ of its properties 1 and 2 | pass | — |
| 4 | `tests/checkbox`'s spec rows, unchanged | pass | — |
| 5 | _"should run no animation on a box set %s under its own display: none when it shows again"_, _"… under its parent's display: none …"_ and _"should run no animation on a box whose reveal of %s has ended when it is hidden and shown again"_, each for both states | pass | M1 fails all six. At `65dd94e6f`'s sources the four change rows fail. M5 fails the two reveal-ended rows |
| The fixture's | _"should run no animation in either box's root before the definitions load"_, _"… from the upgrade until the page rests"_ | pass | M1 fails both |

- **M1** puts back `main.styles.css` as at `2488572dd`, the finding's mutation witness, and keeps the head's script. At the r1 head it fails the 15 rows of properties 1, 2 and 5 and passes the 19 others, property 3's included.
- **M2** removes the disconnection's two `toggleState` calls. It fails the two _"taken out during its reveal"_ rows, so in Chromium no `animationcancel` clears the state when a box is taken out.
- **M5** removes the reveal's `animationend` and `animationcancel` listeners, so a reveal state stays after its reveal. It fails the two rows whose box has played the reveal of a change before it is hidden and shown, and passes the 33 others. Those rows replace r1's row of a box checked when it connects, which never had a reveal state and passed under M5, as the feature proof's `reviewer-1` found.
- **M3** sets `isDrawn` in the connected callback instead of a frame after it. It fails the two rows of the case below.

[`checks/mutations-chromium.txt`](checks/mutations-chromium.txt) holds the mutation runs and [`checks/suites-chromium.txt`](checks/suites-chromium.txt) the runs at the head. At `65dd94e6f`, the whole `browser` project of material-x had one failure, a tooltip row that renders no checkbox. Its file passes when it runs alone. The site's whole suite passed: 298 rows. At the r1 head, the runs are the checkbox's file, the reduced-motion sweep, `tests/checkbox` and `tests/core/elements` in the browser and spec projects, and the site's fixture rows. The visual rows compare on CI's runner only, so property 4's visual reading is CI's.

## Size

r0: `checkbox/checkbox` is 108 B larger after Brotli and `complete` 39 B, from `aube exec just size --json` at `65dd94e6f` and with the two sources at `e1be99747`. The bytes are the frame request, the two listeners and the lifecycle callbacks.

r1: `checkbox/checkbox` is 19 B larger after Brotli and `complete` 37 B, at the head against `checkbox.ts` at `65dd94e6f` in one session. The bytes are the frame request after a change and the visibility read. The other 54 rows are equal in both readings ([`checks/size.txt`](checks/size.txt)), and no row has a ceiling here.

## Cases that the contract doesn't name

The architect ruled on them in [ruling.md](ruling.md) at `1bc072378`: case 1 is accepted and property 1 names it, case 2 was a departure that property 5 and its repair close, and cases 3 and 4 owe nothing.

1. **A box that a script connects and gives its mark in the same task** draws its mark at rest. The finding's description says that the mark animates in _"only when a box that is already drawn starts to show the check or the dash"_, and properties 1 to 3 don't name this case. A frame after the connection is what tells the script that the box has been drawn. Rows: _"should run no animation on a box that a script sets %s in the task that connects it"_. M3 fails them.
2. **A box that changes its mark while `display: none`** kept the reveal's state at `65dd94e6f` until its box returned, and then played the reveal once. At `2488572dd` such a box played it each time that its box returned. Property 5 now requires the mark at rest, and its rows read it.
3. **`:state(check-reveal)` and `:state(indeterminate-reveal)`** match on the host during a reveal, as the tab's `indicator-motion` states do. The JSDoc doesn't list them, as the tab's doesn't list its states.
4. **For #743.** The site's snapshot refuses a page whose script adds an attribute to a host, and the checkbox adds `tabindex="0"` to a host that has none. The fixture's page sets `tabindex="0"` on each box, so the build serializes it. A site page that holds an `mx-checkbox` meets the same refusal.

## Not read

- Firefox and WebKit, which CI's `verify` runs on the pull request's head.
