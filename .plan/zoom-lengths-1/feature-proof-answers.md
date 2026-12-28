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
5. **The rows of `#1201 r4`:** the interrupted changes, a press that starts during a change of the shape, a shape that changes during a press, a removed percentage, and a percentage in the three public lengths of the buttons. The body says in which engines each fails at `e37bc4131`.
6. **The present rows that read a list item's corner:** its computed value is now `calc(0% + 4px)`, so 61 rows of `list-item-press.spec` and `sortable-list.spec` fail in Chromium with the patch. The reading changes and the asserted number doesn't. The rows with `calc(10% + 4px)` go.
7. **The report and the pull request's description:** they name `RD-266` and its two limits. The mutations of the list item, the size and the comparison at `zoom: 1` are read again. The status sentences of `RD-268` and `RD-269` name #1204.

**Stop and report** when a row on an interrupted change can't hold in one engine, or when a visual row changes.

## Facts that I ran and read

- **Run:** the three probes of this answer, in the three engines, and the present rows of the list with the patch, in Chromium.
- **Read only:** the reviewer's frames and matrices. My probe of the head gives the same jumps.
- **Not read:** the size of the form, and the visual rows with it.

## The answers to the recheck

The architect's answers of 2026-12-28 to the [recheck](../reviews/zoom-lengths-1/feature-proof-recheck-claude.md) of `86014300b`, on the branch at `7c93051be`. **Closure is refused at `7c93051be`.** Both new findings go into #1204 now. Each is a few lines on a branch that is still open, and an issue of its own would cost more than the change itself. The acceptance follows a short recheck of the changed code.

| Finding | Answer |
| --- | --- |
| `reviewer-5`, tier C | Accepted. `RD-268` has a dated correction with the error, the rounding and the limit, each with its reason. Its properties don't change. The two comments are the implementer's |
| `reviewer-6`, tier C | Accepted. The implementer's |

**#1201 is amended to revision 5.** The recheck found its witness text wrong in one place: at `e37bc4131`, with content in `actions`, a shape that changes during a press also fails in Chromium, and not in WebKit alone ([part 5](../reviews/zoom-lengths-1/checks/recheck-motion.txt)). Nothing else in the body changes.

### The work for the implementer

1. **The comments in `button/styles/default/main.styles.css` and `list/styles/item/interactive-box.styles.css`** give an error of Firefox's arctangent that holds for each length that a page can set, and not _"up to 0.0002 off"_. They say what the rounding makes exact. `RD-268` has the readings.
2. **The row on a long shape in `list-item-press.spec`** also reads the corner at a press value, for both elements. It then fails in Firefox when the limit is gone from either the resting or the pressed number. The two mutations, run in Firefox, are the witness, because only Firefox has the fault.
3. **Stop and report** when a visual row changes, or when the row can't fail for the pressed number alone.

### For the recheck

The diff from `7c93051be`, the two mutations of item 2 in Firefox, and `verify` on the new head. The rest of the recheck of `86014300b` stands, because no other code changes.

### Outside the unit

`material-x/fab-menu-1` (#1157) adds a rule in `CONTRIBUTING.md` Part I, _CSS_, which says that the button family, the interactive list items and `mx-switch` _"don't follow the rule yet (#1201)"_. Whichever of #1157 and #1204 merges second removes that sentence.

## The acceptance

The architect accepts #1201 r5 for closure, on 2026-12-28, at the commit that adds this section. It rests on the [feature proof](../reviews/zoom-lengths-1/feature-proof-claude.md), the [recheck](../reviews/zoom-lengths-1/feature-proof-recheck-claude.md) of `86014300b` and the [second recheck](../reviews/zoom-lengths-1/feature-proof-recheck-2-claude.md) of `baa437352`, which has no new finding, and on `verify` on `baa437352`, run 52303745433. After `baa437352` only review and answer records change. The issue has no comment after Amendment 5. The owner raised nothing on the mixed corner that `RD-269` accepts.
