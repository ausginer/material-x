# `RD-125` property 2 names each read of drag's focus keeping (#629): review

**Files were read at:** `eaf9ae30a`, the head of `repo/rd-125-focus-reads-1`, detached in slot `e`, clean. **Diff reviewed:** `17249c986..eaf9ae30a`, one commit that changes only `.plan/decisions/RD-125.md`. **Code read against:** `@ydinjs/drag`'s `kernel/session.ts`, `lift.ts` and `shared/focus.ts` at `origin/main` (`ac309bf46`), unchanged since `17249c986` ([readings](checks/reads.txt)).

**Lens:** the amendment's wording against drag's code, every read named and none missing, and the record's form. The pull request changes records only. Nothing is repaired, and no record is amended.

**Verdict: accepted at `eaf9ae30a`.**

- **Property 2's new sentence is true of the code.** Each read it names is there, and drag's focus keeping does no other read or call on those elements.
- **The record's form holds.** An amendment paragraph gives the date, the branch, the base and the cause, and the end of the decision quotes both old texts word for word.
- **`verify` run 47902975213 passes on the head** in full mode, and the branch merges `main` with no conflict.
- **`review-1`, tier C:** the second ruling's bounding bullet is still narrower than the code in two places. It doesn't block.

## The sentence against the code

Property 2's third exception now says: _"Of those elements it reads only their identity, their `parentNode` and `host`, their open `shadowRoot` and its `activeElement`, and, of the element that it focuses again, `isConnected` and `ownerDocument`, whose `activeElement` and `body` it compares. It calls nothing on them except `focus()` and `blur()`…"_

| What the sentence names | Where drag does it |
| --- | --- |
| the document's `activeElement`, then each open `shadowRoot` and its `activeElement` | `deepActiveElement`, `shared/focus.ts:3–6` |
| identity, `parentNode` and `host` along the ancestors | `focusedWithin`, `kernel/session.ts:24–35`: `node === item`, then `node.parentNode ?? node.host` |
| `isConnected`, `ownerDocument`, that document's `activeElement` and `body` | `restoreFocus`, `kernel/session.ts:44–52` |
| identity against the element before the promotion, and against `body` | `showKeepingFocus`, `lift.ts`: `current !== focused` and `focused !== visual.ownerDocument.body`. That `body` is the visual's document's, and the visual is the item. |
| `focus()` and `blur()` | `focus({ preventScroll })` in `restoreFocus` and `showKeepingFocus`, and `blur()` in `showKeepingFocus` |

- **Nothing is missing.** A grep of `packages/drag/src` for `focus`, `activeElement`, `shadowRoot`, `host`, `ownerDocument` and `isConnected` finds no other focus-related read. The other `ownerDocument` reads take `defaultView` of the root, the item or the list. The other `isConnected` reads are of the item and the placeholder, in the sortable's own code. Those are elements that the list holds or makes, not nested elements.
- **The `[data-drag-ignore]` test** in `kernel/gesture.ts` is property 2's second exception, which this pull request doesn't change.

## The record's form

- **The marker.** The exception's marker now reads _"(Amended 2026-12-07, a third time.)"_. The first exception keeps its own _"(Amended 2026-12-07.)"_. The second amendment stays recorded in its ruling's paragraph.
- **The amendment paragraph** gives the date, the architect, the branch and `17249c986`. It names the cause, `recheck-1` of #607's [recheck](../sortable-handle-1/recheck-claude.md), and the three functions with their files. It also says that drag's code, `drag:DRD-9` and #593's body don't change.
- **The quotes at the end** reproduce the old sentence, _"It reads nothing else of those elements, and it never takes focus from an element focused since the drop."_, and the old bullet's first sentence, both word for word against `17249c986`. The bullet's second sentence didn't change.
- **The pull request's description** says records only and _"Refs #593, #607"_, and closes nothing.

## CI

`verify` run 47902975213 on `eaf9ae30a`, event `pull_request`, concluded **success**. `scope` chose _"mode: full, because eaf9ae30a…'s message carries no [noci]"_. Its `chromium`, `firefox`, `webkit`, `static`, `docs` and `measurements` jobs succeeded, and `records` and `deploy` were skipped. `main` has moved to `ac309bf46` since then. `git merge-tree` finds no conflict, and none of the commits since touches drag's focus code.

## Findings

### `review-1`: the bounding bullet is narrower than the code in two places (tier C)

- **Finding.** The bullet now reads: _"during drag's own operation, the identities of the focused element and of its ancestors up to the item, their `parentNode` and `host`, …, and `focus()` or `blur()` on it."_ The code differs in two places:
  - **The walk's extent.** `focusedWithin` stops at the item only when the focused element is inside it. When focus is elsewhere at the drop, the walk reads `parentNode` and `host` of every ancestor up to the document node, outside the item and outside the list. The property's sentence, _"It walks that element's ancestors … to tell whether the element is inside the item"_, doesn't say where the walk stops. The bullet does, and it says _"up to the item"_.
  - **The element blurred.** `showKeepingFocus` blurs `current`, the element that the promotion focused, not the element that was focused before. The property's sentence says so: _"or blurs the element that the promotion focused"_. The bullet's _"`focus()` or `blur()` on it"_ puts the blur on the focused element.
- **Why it is a problem.** The bullet bounds what the exception allows _"by what the code does"_. A review that checks drag against it would read the full walk as outside the exception. No consumer sees a difference, and the decision's property text itself is accurate.
- **Required property.** The bullet bounds the walk where the code stops it, and names the element that `blur()` is called on.
