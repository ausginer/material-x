# A checkbox's mark animates in only on a change — report

Implements #741 r0, with `repo:RD-139` and `repo:RD-143` read at `e1be99747`, on `material-x/checkbox-reveal-1` from `origin/main` at `e1be99747`. Written by the implementer on 2026-12-14. The checkbox's sources at `e1be99747` are as at `2488572dd`. Every reading below is Chromium's. Firefox and WebKit are CI's `verify`.

## The change

- **`packages/material-x/src/checkbox/styles/default/main.styles.css`.** `:state(checked)` and `:state(indeterminate)` declare only the revealed `clip-path` on `.icon`. The two reveals are under `:state(check-reveal)` and `:state(indeterminate-reveal)`, each named after its keyframes, with the same durations and easings, without `forwards`. The keyframes don't change.
- **`packages/material-x/src/checkbox/checkbox.ts`.** One `showMark` writes the mark from `indeterminate` and `checked`. When the mark changes on a box that has been drawn, it sets the reveal state of the new mark and clears the other one. No mark clears both. The box counts as drawn from the first frame after each connection. A reveal's state leaves at its `animationend` or `animationcancel`, as the tab's indicator states do, and at the disconnection, which also cancels the frame. Its JSDoc and `checkbox.mdx`'s _States_ say that the mark animates in only on a change.
- **Rows.** `tests/checkbox/checkbox.browser.test.ts` has the rows of properties 1 to 3. The site's fixture has `pass/pages/checkbox.astro`, with a checked and an indeterminate box, and `tests/rows/snapshot-fixture.node.test.ts` has the finding's two rows. `tests/support/snapshot.ts` gains `recordAnimations`, an init script that reads every animation of the document and of each shadow root, whatever its play state, in each frame from the page's start, and `StateOptions.isRecording`, which installs it.
- **Existing rows.** The reduced-motion sweep's checkbox rows, `mx-checkbox, checked`, `mx-checkbox, indeterminate` and `--md-checkbox-check-duration`'s, mounted a box that was already checked and read its reveal. They now mount an unchecked box and set the attribute once it is drawn, so they read the reveal of a change. Their assertions don't change. The comments of the visual file's `settleFixture` and of `tests/browser.ts`'s `settleAnimations` no longer describe a reveal that `forwards` holds. No visual or spec row changes.

## Witnesses

| Property | Rows | Head | Mutation |
| --- | --- | --- | --- |
| 1 | _"should run no animation on a box %s in the page's markup"_, _"… that a script creates %s before connecting it"_, _"… %s that is taken out during its reveal and connected again"_, for `checked` and `indeterminate` | pass | M1 fails all six |
| 2 | _"should run no animation on a box %s that upgrades with a declarative root"_, both states | pass | M1 fails both |
| 3 | _"should play the check reveal when a drawn box is checked"_, _"… indeterminate reveal when a drawn checked box becomes indeterminate"_, _"… check reveal when a drawn checked box stops being indeterminate"_ | pass | M1 passes all three |
| 3, reduced motion | The sweep's three checkbox rows, as changed above, and _"checks a checkbox"_ of its properties 1 and 2 | pass | — |
| 4 | `tests/checkbox`'s spec rows, unchanged | pass | — |
| The fixture's | _"should run no animation in either box's root before the definitions load"_, _"… from the upgrade until the page rests"_ | pass | M1 fails both |

- **M1** puts back `main.styles.css` as at `2488572dd`, the finding's mutation witness, and keeps the head's script.
- **M2** removes the disconnection's two `toggleState` calls. It fails the two _"taken out during its reveal"_ rows, so in Chromium no `animationcancel` clears the state when a box is taken out.
- **M3** sets `isDrawn` in the connected callback instead of a frame after it. It fails the two rows of the case below.

[`checks/mutations-chromium.txt`](checks/mutations-chromium.txt) holds the mutation runs and [`checks/suites-chromium.txt`](checks/suites-chromium.txt) the runs at the head. The whole `browser` project of material-x had one failure, a tooltip row that renders no checkbox. Its file passes when it runs alone. The site's whole suite passes: 298 rows. The visual rows compare on CI's runner only, so property 4's visual reading is CI's.

## Size

`checkbox/checkbox` is 108 B larger after Brotli and `complete` 39 B, from `aube exec just size --json` at the head and with the two sources at `e1be99747` ([`checks/size.txt`](checks/size.txt)). The other 54 rows are equal. The bytes are the frame request, the two listeners and the lifecycle callbacks. No row has a ceiling here.

## Cases that the contract doesn't name

For the architect to rule on.

1. **A box that a script connects and gives its mark in the same task** draws its mark at rest. The finding's description says that the mark animates in _"only when a box that is already drawn starts to show the check or the dash"_, and properties 1 to 3 don't name this case. A frame after the connection is what tells the script that the box has been drawn. Rows: _"should run no animation on a box that a script sets %s in the task that connects it"_. M3 fails them.
2. **A box that changes its mark while `display: none`** keeps the reveal's state until its box returns, and then plays the reveal once. At `2488572dd` such a box played it each time that its box returned. No row reads this.
3. **`:state(check-reveal)` and `:state(indeterminate-reveal)`** match on the host during a reveal, as the tab's `indicator-motion` states do. The JSDoc doesn't list them, as the tab's doesn't list its states.
4. **For #743.** The site's snapshot refuses a page whose script adds an attribute to a host, and the checkbox adds `tabindex="0"` to a host that has none. The fixture's page sets `tabindex="0"` on each box, so the build serializes it. A site page that holds an `mx-checkbox` meets the same refusal.

## Not read

- Firefox and WebKit, which CI's `verify` runs on the pull request's head.
