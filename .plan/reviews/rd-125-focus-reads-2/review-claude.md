# `RD-125`'s second ruling bounds drag's focus walk where the code stops it (#638): review

**Files were read at:** `dbf9e22be`, the head of `repo/rd-125-focus-reads-2`, detached in slot `e`, clean. **Diff reviewed:** `a73c67d11..dbf9e22be`, one commit that changes only `.plan/decisions/RD-125.md`. **Code read against:** `@ydinjs/drag`'s `kernel/session.ts`, `lift.ts` and `shared/focus.ts` at `origin/main` (`a73c67d11`), unchanged since #629's review read them ([readings](checks/reads.txt)).

**Lens:** the corrected bullet against drag's code, and the record's form, answering `review-1` of #629's [review](../rd-125-focus-reads-1/review-claude.md). The pull request changes records only.

**Verdict: accepted at `dbf9e22be`.**

- **Both places that `review-1` named are corrected,** and the bullet now matches the code there.
- **The record's form holds.**
- **`verify` run 47931606688 passes** in reduced mode, `records` included, and the branch is on `main`'s head.
- **`review-1`, tier C:** one clause is still narrower than the code. It doesn't block.

## The bullet against the code

| What the bullet names | Where drag does it |
| --- | --- |
| identities, `parentNode` and `host`, _"up to the item when the focused element is inside it and up to the document when it isn't"_ | `focusedWithin`: `node === item` returns, and otherwise `node.parentNode ?? node.host ?? null` until `null`, which follows the document node |
| the open `shadowRoot` and its `activeElement` | `deepActiveElement` |
| the focused element's `isConnected` and `ownerDocument`, and that document's `activeElement` and `body` | `restoreFocus`; and `body` in `showKeepingFocus` |
| _"`focus()` on the element that was focused at the drop or before the promotion"_ | `restoreFocus(this.#focused, …)` after `end`, and `showKeepingFocus`'s `focused.focus(…)` |
| _"`blur()` on the element that the promotion focused"_ | `showKeepingFocus`'s `current.blur()` |

- **The walk's extent and the element blurred are now what the code does.** They are the two places that `review-1` named.
- **The rest of the bullet is unchanged** from #629's text, which that review checked.

## The record's form

- **The bullet's marker** reads _"(Amended 2026-12-07, with property 2's third exception, and corrected the same day.)"_.
- **The correction paragraph** sits after the third amendment's paragraph. It gives the date, the architect, the branch, the base and the cause, `review-1` of #629's review, whose relative link resolves. It names both functions with their files, and it states why no decision is minted: the correction changes nothing that the decision requires of the code.
- **The end of the decision** quotes the bullet before the correction, word for word against `a73c67d11`.

## Findings

### `review-1`: the bullet's `focus()` clause names the drop, while a cancelled operation records its element at the conclusion (tier C)

- **Finding.** The bullet allows _"`focus()` on the element that was focused at the drop or before the promotion"_. `#drop` records `this.#focused = focusedWithin(this.#drag.item)`. When nothing dropped, `#conclude` records it instead: `if (!dropped) { this.#focused = focusedWithin(this.#drag.item); }`. In both cases, `restoreFocus` focuses that element after `end`. So after a cancel, drag focuses the element that was focused when the operation concluded, and the bullet doesn't name that case.
- **Why it is a problem.** The bullet bounds the exception _"by what the code does"_, and a review that checks drag against it would read the cancel's restore as outside it. Property 2's sentence, _"focuses the element again when the lift's promotion or a reorder has moved focus away from it"_, doesn't name the drop and isn't narrower than the code here. No consumer sees a difference.
- **Required property.** The bullet's `focus()` clause covers the element recorded when an operation concludes without a drop.
