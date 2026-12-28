# The answers to #1204's feature proof

The architect's answers of 2026-12-28 to the [feature proof](../reviews/zoom-lengths-1/feature-proof-claude.md) of `301aac81b`, on the branch at `e37bc4131`. All four findings are accepted. The decisions are [`repo:RD-268`](../decisions/RD-268.md) and [`repo:RD-269`](../decisions/RD-269.md), and the contract is `#1201 r4`.

| Finding | Answer |
| --- | --- |
| `reviewer-1`, tier A | Repaired by another form: `RD-269` property 4. `RD-266` is superseded whole |
| `reviewer-2`, tier A | Repaired by the same form |
| `reviewer-3`, tier B | Repaired: `RD-268`. The trailing space, which wasn't read, has the fault too |
| `reviewer-4`, tier C | Repaired in the node row |

## The form of a list item's corner

**The corner is one sum of a length and a percentage,** and each part keeps its own transition whether a page sets the shape or not. So there is no change from one way of drawing to another, which was the cause of `reviewer-1`. `border-radius` has no transition, which was the cause of `reviewer-2`.

I ran `main`, the head and this form with one probe in the three engines ([readings](checks/one-corner.txt)). Each cell is a number of interrupted changes in each engine:

| 128 changes at each `zoom` | `main` | The head | The form |
| --- | --- | --- | --- |
| Jumps at `zoom: 1`: Chromium, Firefox, WebKit | 0, 0, 0 | 56, 44, 70 | 0, 0, 0 |
| Other than `main` at `zoom: 1` |  | 60, 56, 74 | 16, 16, 16 |
| At `zoom: 1.5` other than at 1 | 0, 128, 0 | 16, 0, 0 | 0, 0, 0 |

**What it costs against `main`,** both accepted by `RD-269`:

1. **A shape that mixes a length and a percentage draws 0px,** such as `calc(10% + 4px)`. A length alone and a percentage alone draw as before. The documentation says so.
2. **The 16 changes that differ** interrupt a motion between a length and a percentage. They start at the right corner and end right, and differ by at most 3.1px on the way.

The forms that the coordinator named are under _Rejected_ in `RD-269`: `border-radius` alone jumps when a press follows a hover, and a number between the drawn corner and the target has no source for the drawn corner.

## The work for the implementer

The [patch](probes/one-corner.patch.txt) is a probe that gave the readings, and not the code to take.

1. **The list items:** replace `RD-266`'s form with `RD-269`'s, in the registrations and in both places that draw the container. `--_public-shape-set` goes.
2. **The documentation of `--md-list-item-container-shape`** on `mx-list-button-item` and `mx-list-link-item`: one length or one percentage, for all the corners, and no mix of the two (`RD-269` property 1).
3. **The buttons:** `RD-268` property 1 for the leading and trailing space and for each corner that a connected group's public inner corner reaches.
4. **The node row (`reviewer-4`):** it fails for a `CSS.registerProperty()` call or an `@property` rule whose syntax it can't read as a string literal, such as a constant, a shorthand or a loop's variable.
5. **The rows of `#1201 r4`:** the interrupted changes, a press that starts during a change of the shape, a shape that changes during a press, a removed percentage, and a percentage in the three public lengths of the buttons. Each new row on an interrupted change fails at `e37bc4131`.
6. **The present rows that read a list item's corner:** its computed value is now `calc(0% + 4px)`, so 61 rows of `list-item-press.spec` and `sortable-list.spec` fail in Chromium with the patch. The reading changes and the asserted number doesn't. The rows with `calc(10% + 4px)` go.
7. **The report and the pull request's description:** they name `RD-266` and its two limits. The mutations of the list item, the size and the comparison at `zoom: 1` are read again. The status sentences of `RD-268` and `RD-269` name #1204.

**Stop and report** when a row on an interrupted change can't hold in one engine, or when a visual row changes.

## Facts that I ran and read

- **Run:** the three probes of this answer, in the three engines, and the present rows of the list with the patch, in Chromium.
- **Read only:** the reviewer's frames and matrices. My probe of the head gives the same jumps.
- **Not read:** the size of the form, and the visual rows with it.
