#### DRD-75 — A landing that has no place to land is skipped with no report

**Status:** decided on 2026-12-07 by the architect, on `drag/landing-item-left-1`, for `reviewer-1` of #620's [feature proof](../../../../.plan/reviews/landing-item-left-1/feature-proof-claude.md), relayed by the coordinator. Properties 1, 3 and 4's first sentence are #200's (`drag:DRF-55`), and are not implemented yet. Property 2 and property 4's last sentence are #632's, and are not implemented yet. `.scripts/next-id.sh` handed out the number. It amends `DRI-13`, and it replaces `DRF-55`'s property 2, which reported a lost placeholder while the item stayed in its list (#200, revision 1).

**What `reviewer-1` found.** At `f276a8d57`, the consumer's `onReorder` moves the item to another list and removes the placeholder from the old one, as a consumer that re-renders the old list from its data does. `#landingTarget` finds the item connected and the placeholder without a parent. It throws `sortable/landing-placeholder-lost`, which reaches `reportError` as a `DragFault`, for an accepted drop and for a rejection, in Chromium, Firefox and WebKit. `DRF-55`'s property 1 says that an item in another parent than the list it was lifted from is skipped with no report. The implementer's first form stored the list at the lift, and was 17–23 B of Brotli over the ceilings of _sortable + y_, _sortable + xy_ and _complete_. The form at `f276a8d57` reads the list from the placeholder's parent, and so it can't read it when the placeholder is gone.

**Readings.**

- **The two cases look the same at `settle` without a list stored at the lift.** The reviewer's case and `DRF-55`'s property 2, a placeholder lost while the item stays in its list, both have a connected item and a placeholder with no parent.
- **Property 2's case is an ordinary commit.** `list.replaceChildren(...rows)` in `onReorder` puts the rows in their new order and removes the placeholder, and the item stays in its list. At `7afeebd11`, the accepted drop of that commit with a landing reported `sortable/landing-placeholder-lost` in Chromium, with `y()` and `xy()` ([`commit-around.txt`](../displacement-1/checks/commit-around.txt), the rows _"drop, replaceChildren"_). The README allows any change to the array from the drop on, `onReorder` included. It doesn't ask that the placeholder stay, and it gives `insertBefore` only as an example of a commit.
- **The return already skips this state with no fault.** `DRI-22`: _"What isn't reported: … a return with no place to go, which is one whose anchor left the container, or whose placeholder or item the consumer moved out of it or removed."_ The return runs in the same `settle`, before the landing's target is read. At `f276a8d57`, a lost placeholder is reported by the landing and not by the return.
- **A home landing whose gap has lost a neighbor reports a fault too.** Read in the code at `67a7b45ad`, not run. For a rejection, a cancel or a drop on the item's own gap, `#landingTarget` calls `movePlaceholder(placeholder, this.#home)`. `movePlaceholder` throws `sortable/anchor-outside-container` when the gap's neighbor isn't in the placeholder's parent, and `Session` passes a throw from `settle` to `Gesture.raise`, which calls `reportError`. With `displacement`, `#returnPlaceholder` skips the same state with no report.

**Properties.**

1. **A landing runs only when the item is connected and is in the list that holds the placeholder.** In every other case the landing is skipped and nothing is reported: the item isn't connected; the item isn't in the list that holds the placeholder; or no list holds the placeholder, whatever the item. This holds for an accepted drop and for a home landing: a rejection, a cancel, a cancel requested after the root left the document, and a drop on the item's own gap. The outcome, `onEnd`, focus and the release don't change.
2. **A home landing whose gap has a neighbor that isn't in the list that holds the placeholder is skipped, and nothing is reported.** The outcome, `onEnd`, focus and the release don't change.
3. **Every other landing that can't run is reported and skipped, and the outcome stands,** as `DRI-13` says, a throw from `start` among them.
4. **`DRI-13` says:** _"A landing whose item has left its list, or whose placeholder is gone, is skipped with no report."_ The unit that implements property 2 adds a home landing whose gap's neighbor has left the list to that sentence.

**Why.**

- **Each case is valid input.** After the drop, a collection change no longer affects the operation (`DRI-14`), and the README lets the consumer change its array however it likes from the drop on, `onReorder` included. By CONTRIBUTING §1.1, the library trusts that input. A report is a page-level error that the consumer didn't cause, and `DRF-55`'s argument holds for each case: _"a landing with nothing to land isn't a failure."_
- **One rule for one `settle`.** The return and the landing read the same state in the same `settle`, and with this decision both skip it with no report.
- **It stores nothing.** The landing reads the item and the placeholder, as it does at `f276a8d57`. No field is added at the lift, so property 1 needs no ceiling to move.

**Not adopted.**

- **(a) Store the list at the lift, and keep `DRF-55`'s property 2.** Cost: 17–23 B of Brotli over the ceilings of _sortable + y_, _sortable + xy_ and _complete_, by the implementer's reading of the first form. Under `DRD-68` property 4, that growth needs the owner's approval. A `replaceChildren` commit would still report a fault on each drop with a landing.
- **(b) Narrow `DRF-55`'s property 1,** so that an item moved to another list is reported when the placeholder is gone too. It costs no bytes. It keeps a page-level error for valid input, in the reviewer's case and in the `replaceChildren` commit.
- **Land at the item's own place when the placeholder is gone,** by putting the placeholder back before the item. Without a stored list, the landing can't tell an item in its own list from an item in another list. So it would insert the library's placeholder into the other list, which property 1 skips when the placeholder stays.
