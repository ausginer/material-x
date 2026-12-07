# #632: a home landing whose gap's neighbor left the list is skipped with no report

The implementer's note for #632 r0, which implements `drag:DRD-75` property 2 and property 4's last sentence. Read at `origin/main` `ac309bf46`, decisions at the same commit. **Stopped before the pull request:** the repair grows three rows, and `drag:DRD-68` property 4 stops a unit whose rows grow without the owner's approval (see _Size_).

## The change

For a rejection, a cancel and a drop on the item's own gap, `SortableOperation#landingTarget` in `packages/drag/src/sortable/operation.ts` returns nothing, and `settle` starts no landing, when `movePlaceholder` throws. It throws only `sortable/anchor-outside-container`, when the home gap's neighbor that it moves the placeholder against is outside the placeholder's list. That is the same neighbor, `after ?? before`, that `#returnPlaceholder` reads, so the return and the landing skip the same state. The accepted drop's path is unchanged. `movePlaceholder` still throws for `#follow` during the drag.

**Reading of property 2.** _"Whose gap has a neighbor that isn't in the list"_ is read as the neighbor that the landing moves the placeholder against, as the finding's _What happens_ and property 4 (_"whose gap's neighbor"_) say. A home gap that lost only its other neighbor still has its place, and the landing runs there.

`DRI-13`'s sentence in `packages/drag/.plan/contract.md` adds the home landing whose gap's neighbor has left the list (property 4's last sentence), with a change-record row.

## Rows

In `packages/drag/tests/landing.browser.test.ts`, six new rows, each with a 1000 ms landing, reading the outcome, no report and no animation on the item after the release:

- rejected, and `requestCancel()` while the verdict is pending, read `canceled`;
- each with the neighbor removed before the last item, removed after the first item, and moved to another list (the finding's _Not read_: a removed and a moved neighbor behave the same).

In `packages/drag/tests/displacement.browser.test.ts`, _"should report what a landing reports without displacement"_ expected `sortable/anchor-outside-container`, the behavior that property 2 withdraws. It now reads no report and no animation on the item.

## Witnesses

[`witnesses.sh`](witnesses.sh), run in Chromium from the repository's root; the transcript is [`checks/witnesses-chromium.txt`](checks/witnesses-chromium.txt). Each row runs in drag's source and consumer projects.

| `operation.ts` | #632 rows |
| --- | --- |
| this branch | 14 passed |
| as at `ac309bf46` (`main`) | 14 failed, each with `sortable/anchor-outside-container` reported |

Firefox and WebKit weren't run locally, by the engine rule; CI runs them on the head.

## Size (`drag:DRI-18`)

`aube exec just size` in `packages/drag`, Brotli bytes. _Form a_ is an explicit check of the neighbor before `movePlaceholder`, measured and not kept.

| Row | Ceiling on `main` | `main` (`ac309bf46`) | form a | this branch | against `main` |
| --- | --: | --: | --: | --: | --: |
| draggable alone (control 2189) | 2189 | 2189 | 2189 | 2189 | 0 |
| draggable + lift | 4054 | 4054 | 4054 | 4054 | 0 |
| example: resize handle | 3265 | 3265 | 3265 | 3265 | 0 |
| example: drop zone | 4694 | 4694 | 4694 | 4694 | 0 |
| example: canvas group | 3261 | 3261 | 3261 | 3261 | 0 |
| freeDrag | 5115 | 5115 | 5115 | 5115 | 0 |
| freeDrag + bounds + landing | 5583 | 5583 | 5583 | 5583 | 0 |
| sortable + y | 6822 | 6782 | 6800 | 6785 | +3 |
| sortable + xy | 6768 | 6727 | 6749 | 6733 | +6 |
| complete | 7678 | 7647 | 7667 | 7651 | +4 |

No row is over its ceiling on `main`, and the control holds. Three rows grow, by the `try`/`catch` and its branch. Under `drag:DRD-68` property 4 and `drag:DRD-76` property 2, a row that grows from a change the owner hasn't approved stops the unit, and no approval of these bytes is recorded. With #637 merged first, whose ceilings are 6782, 6727 and 7647, all three rows would be over.

## Verification

In Chromium: drag's whole suite, 1290 passed in 70 files; material-x's `sortable-list.browser.test.ts`, 230 passed. fmt, lint-fix, fmt and lint are clean on the three changed TypeScript files, and `just typecheck` in drag is clean.

## Open

- The owner's approval of +3/+6/+4 B, which moves the ceilings under `drag:DRD-68` property 3, or a decision that does without the bytes. Until then, no pull request.
- `drag:DRD-75`'s status names the pull request once it opens.
