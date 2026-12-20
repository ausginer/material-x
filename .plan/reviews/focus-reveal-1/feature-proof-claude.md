# Focus reveal in the menu and the search view: feature proof

The reviewer's feature proof of pull request #875. It reads branch `material-x/focus-reveal-1` at **`5641de88cf97b33d1cc94984b4f1111e0d6181b2`**, based on `main` at `4cc1edc5f`, against #780 r1, which names no decision, and the implementer's [notes](../../focus-reveal-1/focus-reveal-notes.md) with their [readings](../../focus-reveal-1/checks/witnesses.txt).

**Verdict: accepted at this head against #780 r1.** Properties 1 to 3 hold. Each witness fails in Firefox at `e148763e1` and passes at this head, `verify` passes on this head, and the size readings are true. Nothing found blocks. The implementer named two cases that the contract doesn't name. Both are for the architect, and neither is a defect against r1. If the architect's ruling amends #780, this acceptance covers r1 only, and the amended revision needs a recheck.

- **proof-1, tier C, doesn't block, for the architect:** no row covers the menu's reading of its opening scale. Without it, in Firefox, the item that End focuses during the entry stays cut by 12px of its 44px.
- **proof-2, tier C, doesn't block, for the implementer:** the committed probe `at-e148763e1.patch.txt` doesn't apply as committed.
- **proof-3, tier C, doesn't block, for the architect:** #780 says that `scrollIntoView({ block: 'nearest' })` leaves the same cuts in Firefox. At this head the three witnesses pass with that call in place of the repair, in the three engines.

## The properties

| Property | Result | What it rests on |
| --- | --- | --- |
| #780, 1: the menu | Met | The row reads the window at 1280x720 from the shared configuration, 15 items, the button's bottom at 68px, 1px to 24px to scroll, the last item within the list after End and the first after Home. It fails in Firefox at `e148763e1` and with the menu's reveal removed, and passes in Chromium and WebKit without it, as the body reads. ArrowDown, ArrowUp and a typed character take the same path after `focus()`, by reading |
| #780, 2: the search view | Met | Both rows are as the body names them: a docked view of 30 one-line `mx-list-button-item`s at 1280x760, read to within 1px. Each fails in Firefox at `e148763e1` and with its own reveal removed. Home and End also go through `onKeyFocus` in `useRovingTabindex`, by reading |
| #780, 3: only the list scrolls | Met, by reading | `revealItem` sets the list's `scrollTop` and calls nothing else. The body owes no row. No witness tells this apart from `scrollIntoView` (proof-3) |

**The witnesses at `e148763e1`.** I applied the implementer's probe there, with a newline added (proof-2). The rows that it adds are the same as the head's, character for character, and all three fail in Firefox: the menu's `lastWithin` is `false`, and the search view's walk leaves Results 3, 8, 13, 18, 23 and 28 cut ([readings](checks/readings.txt), part 2).

**Size.** `aube exec just size` at `4cc1edc5f` and at the head gives the implementer's figures: `menu/menu` 4.6 kB to 4.76 kB, `search/search-view` 4.44 kB to 4.56 kB, `select/select` 9.48 kB to 9.53 kB, `complete` 55.22 kB to 55.37 kB, brotlied. Both runs exit 0, so no limit is exceeded.

## The cases that the contract doesn't name

The implementer's notes name both, and #780 r1 has no ruling on either. A ruling comes from the architect, so the review routes them and judges by the body.

- **A composing element whose slot scrolls in place of the menu's.** By reading: `getItems` takes the slot's assigned elements flattened, so an `mx-menu-item` that comes through a composing element's slot is an item of the menu, and `revealItem` scrolls only the menu's own slot. When the composing element's slot scrolls, the menu's slot doesn't, and Firefox's cut can stay. Property 1 asks for the item within _"the list's view"_ of an `mx-menu` _"whose list scrolls"_, and the menu's list doesn't scroll then, so r1 doesn't decide the case. `mx-select` isn't affected: its focus stays on the select, which reveals the active option with `ActiveDescendant`, and the files of `tests/select/` pass. Not probed. **For the architect:** whether property 1 covers such a slot.
- **One arithmetic in two packages.** `revealItem` repeats the private reveal of `@ydinjs/core`'s `ActiveDescendant`, and adds a rounding up that `ActiveDescendant` doesn't have. Moving it to `@ydinjs/core` adds an export to that package's public surface, which is the architect's call and not a defect of this unit. No reading shows that the rounding changes an outcome: with `Math.ceil` removed, every row of the two files passes in the three engines, and so does the probe of proof-1 in Firefox. **For the architect:** whether the reveal moves to `@ydinjs/core`.

## Scope

- **`verify`:** run [50510109003](https://github.com/ausginer/material-x/actions/runs/50510109003) is a full run on `5641de88c`, as its `scope` job says, and passes. The files of `tests/menu/`, `tests/search/` and `tests/select/` pass in its `firefox` and `webkit` jobs, read in their logs: none of them is failed or skipped.
- **Run in Chromium, unmutated:** the `browser` and `spec` files of `tests/menu/`, `tests/search/` and `tests/select/`: 15 files, 869 passed, 5 skipped ([readings](checks/readings.txt), part 1).
- **Mutations repeated in the three engines** ([readings](checks/mutations.txt)): the menu's reveal, the search view's reveal in `onKeyFocus`, and its reveal after the field's ArrowDown, removed one at a time; the upward branch of `revealItem` removed; `Math.ceil` removed; the scale read as 1; and `revealItem` replaced by `scrollIntoView({ block: 'nearest' })`. The first four each fail their rows in Firefox and none in Chromium and WebKit, which the body explains: those two engines bring the focused item into view themselves, and the witnesses are owed to fail in Firefox. The last three fail no row in any engine (proof-1, proof-3, and the rounding above).
- **Read from the implementer's record and not repeated:** none. The record has one mutation, both components' changes taken out together, in Firefox. I repeated it as its three parts.
- **Probe, one engine at a time:** [End during the menu's entry](probes/entry-scale.browser.test.ts.txt), at the head, with the scale read as 1 and, in Firefox, with `Math.ceil` removed ([readings](checks/readings.txt), part 3). Other sessions' test runs were on the machine during my runs. My own runs didn't overlap.
- **Baselines: none to inspect.** The unit changes no visual row, fixture or style, the pull request has no `record-baselines` label, and no proposal exists.
- **The pull request's description** is true.
- **Not covered:** Safari; items with supporting text; a typed character, ArrowDown and ArrowUp in the menu, and Home and End in the search view's results, which no row reads and the body doesn't ask a row for; whether the page scrolls (property 3), by reading only; assistive technology.

## Findings

### No row covers the opening scale: proof-1, tier C

- **Finding:** `revealItem` divides by the list's scale so that a key pressed during the menu's entry, which scales the host from `1 0.8`, reveals the item where the end of the entry shows it. Nothing fails without that.
- **Current behaviour:** in Firefox, with the witness's menu of 15 items and End pressed at the menu's `toggle`, the last item is whole after the entry at the head. With the scale read as 1, it is cut by 12px of its 44px. In Chromium and WebKit, and with 30 items in Firefox, it is whole either way. With the scale read as 1, every row of the menu's and the search view's files passes in the three engines.
- **Contract:** property 1 covers an item of an _"open"_ `mx-menu`, and the menu is open during its entry. The witness that the body names reads after the entry, so the unit owes no such row.
- **Why it is a problem:** a later change that drops the scale passes the suite and brings back a cut of the kind #780 reports, in Firefox, for a person who presses a key at once.
- **Evidence:** [the probe](probes/entry-scale.browser.test.ts.txt) and [its readings](checks/readings.txt), part 3, one run in each engine; [the mutation](checks/mutations.txt), Mk.
- **Required property:** if the architect asks for one, a row fails with the scale read as 1.

### The committed probe doesn't apply: proof-2, tier C

- **Finding:** `git apply .plan/focus-reveal-1/probes/at-e148763e1.patch.txt` at `e148763e1` stops with _"error: corrupt patch at line 149"_.
- **Current behaviour:** the file ends without a newline after its last line, `+`, which adds a blank line. With a newline added, it applies, and the three rows fail as the implementer's readings say.
- **Why it is a problem:** the notes give this probe as the way to read the witnesses at `e148763e1`, and `findings.md` commits probes because others run them.
- **Evidence:** [readings](checks/readings.txt), part 2.
- **Required property:** the committed probe applies at `e148763e1` as committed.

### The body's reading of `scrollIntoView` doesn't hold at this head: proof-3, tier C

- **Finding:** #780's _What happens_ says that `scrollIntoView({ block: 'nearest' })` after the focus leaves the same cuts in Firefox. With `revealItem` replaced by that call, the three witnesses pass in Firefox, Chromium and WebKit.
- **Contract:** property 3 rules that call out, because it also scrolls the list's ancestors and the page, and owes no row. So the property rests on reading, as the body foresees. The body's sentence suggests that the witnesses would also catch that call, and they don't.
- **Why it is a problem:** a reader of #780 can take property 3 as held by the rows of properties 1 and 2. Nothing at this head is wrong.
- **Evidence:** [the mutation](checks/mutations.txt), M3. The body's reading was made at `6e0d58a95` with its probe on `main`, `.plan/popover-anchor-audit-1/probes/focus-reveal-into-view.patch.txt`, which is the same call after the same `focus()`. I didn't read why the two differ.
- **Required property:** #780's statement about `scrollIntoView` agrees with a reading at a named commit, or names the conditions in which it holds.
