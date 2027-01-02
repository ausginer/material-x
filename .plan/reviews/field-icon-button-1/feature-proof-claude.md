# An icon button in a field: feature proof (#1400)

By the reviewer, on the coordinator's task, 2027-01-02.

**Verdict at `ae0695ecf`: the unit is not accepted yet.** What it is for holds: an icon button stands where an icon stands, the field keeps its height, and no icon moves. One finding blocks: in a field whose height the page fixes, content higher than the container is now drawn outside it (button-1). button-2 and button-3 don't block.

- **Read at** `ae0695ecf`, the head of `material-x/field-icon-button-1` and of #1409, against `dfb7b9486`, the head of #1381 that is merged into it.
- **Contract:** [#1400](https://github.com/ausginer/material-x/issues/1400) r1, with the [plan](../../field-icon-button-1/field-icon-button-plan.md). The [report](../../field-icon-button-1/field-icon-button-report.md) is the implementer's.
- **Scope:** what this unit changes. The findings proof-5 to proof-8 of #1381's recheck are in the code of `dfb7b9486`, which this head has too. They are that unit's, and its repair comes here by a merge.
- **Not covered:** real Safari, a real phone, a vertical writing mode, and enlarged text in Firefox and WebKit.

## Findings

### In a field whose height is fixed, content higher than the container is outside it (button-1, tier A, blocks until it is repaired or accepted)

- **Finding:** when the page sets a height on the element, or stretches it in a row of a fixed height, content that is higher than the room in the field no longer makes the container higher. Its lower part is outside the container and over the supporting text.
- **Current behavior** ([readings](checks/heights.txt)), for a box 72px high in `lead`, in a field with a label and a supporting text. It is the same in `mx-text-field`, `mx-multiline-text-field` and `mx-select`, in the three engines:

  | The element's height | Container, before → now | The box, before → now | The supporting text now |
  | --- | --- | --- | --- |
  | Its own | 104 → 72px | 16 to 88 → 0 to 72 | From 77px |
  | `block-size: 56px` | 104 → **56px** | 16 to 88 → **0 to 72** | From 61px |
  | `block-size: 80px` | 104 → **60px** | 16 to 88 → **0 to 72** | From 65px |
  | `block-size: 100px` | 104 → 80px | 16 to 88 → 0 to 72 | From 85px |

  An `mx-icon-button` of the size `large`, 96px high, does the same at a height of 100px, and in a row 110px high that stretches the field ([readings](checks/geometry.txt)).

- **Before the unit,** the container held the whole box, and was higher than the element, so it reached over what follows the field. That wasn't good either, and the contract doesn't name it.
- **Why it happens:** the slot spans the flexible row, and the grid gives such an item no room from that row when the field's height is fixed.
- **How far it reaches:** content no higher than the container height isn't affected, so an icon button of the default size never is. Nor is a field that takes its height from its content.
- **Property violated:** #1400 property 2, _"Content that is higher than the container height makes the container higher, and no part of it is outside the container."_ It names no exception for a fixed height.
- **Why the rows pass:** the row with a box of 72px reads a field at its own height. In the plan's readings at a height of 100px the field has room for the box.
- **Required property:** no part of the content is outside the container at a height that the page fixes, and a row reads it. Or the contract says what such a field does, which is the architect's to rule on.

### Two icons in one slot stand side by side now, and nothing says so (button-2, tier A, doesn't block)

- **Current behavior** ([readings](checks/geometry.txt)), for two `mx-icon` in `trail`, or in the `lead` of a select: before, the second stood under the first, and the field was 80px high. Now they are in one row, and the field is 56px high. Its text has 24px less room. Two icon buttons do the same.
- **What speaks for it:** the field keeps its height, as property 1 wants for the content, and two actions beside each other are what a page expects.
- **The gap:** #1400 property 3 says that a field with an icon in these slots is drawn as before. It reads as one icon, and neither the contract, the report nor the pull request names two.
- **Required property:** the contract or the pull request says it. No code has to change for it, in my judgment.

### The comment on the slots claims too much (button-3, tier C, doesn't block)

The agent `comments` found both, and I confirmed them in the code and the readings. They are in `field.styles.css`, lines 456 to 458.

- _"Higher content starts at the container's top edge and makes the container higher."_ In an `mx-multiline-text-field` with a container height of 120px, a box of 72px is higher than the slot's room and makes nothing higher, as the unit's own row reads. In a field of a fixed height it doesn't either (button-1). The old comment said that it _can_ make the container higher.
- _"The slot spans the flexible row r, which takes that height, so no other part moves."_ The supporting text and the counter move down with the container's foot. The old comment named the label and the value only.

**Required property:** each sentence is true in the fields that the rule serves.

## What holds

- **Property 1:** content of 20 to 56px has its middle where an icon has it, and the field is as high as with an icon. Read with icon buttons of three sizes, boxes, an image and a text, in 13 states: heights that the page sets, container heights of 32 to 120px, a line of 40px, an icon size of 40px, a `zoom`, right-to-left, a width of its own and a narrow field. Chromium reads them at 200% too. The limit of the multiline field is as the contract says.
- **Property 2,** in a field that takes its height from its content.
- **Property 3:** a field with nothing in the slots, with one icon in each, or with a hidden button has the same geometry as before in every case, its baseline included: 1872 cases in Chromium, and 936 in Firefox and in WebKit.
- **The value** stays in its place beside each content.
- **The press:** above, on and below an icon, a button, a prefix and a suffix, each does what it did before, in the three engines ([readings](checks/press.txt)). A press on a button leaves the value alone, and one on a select's slot opens its menu.
- **The plan:** its approach and its reasons hold, apart from the case of button-1, which it doesn't name.

## The comments pass

The agent read `field.styles.css`, `usePressBesideText.ts`, `takesFocus.ts`, the style sheets of the two text fields and the select, their templates, `enlarged-text.fixtures.ts` and `field-icon-button.browser.test.ts` whole, and parts of `field-enlarged.browser.test.ts`, `TextFieldCore.ts`, `search-view.ts` and the search sheets. Its growth report:

```text
packages/material-x/src/core/utils/usePressBesideText.ts | usePressBesideText | 181 -> 179 words (-2) | no growth on main before it
```

The changed `@param beside` keeps the old one's conditions, and is true of both callers.

## Runs

**The affected files, unmutated:** the folders `text-field`, `select`, `search` and `date-picker`, and the 28 other files that import one of these elements, behavior and spec rows.

| Engine   | Passed | Skipped | Failed |
| -------- | -----: | ------: | -----: |
| Chromium |   4967 |      14 |      0 |
| Firefox  |   4479 |     502 |      0 |
| WebKit   |   4226 |     755 |      0 |

**`verify` passed on this head,** in Chromium, its visual rows included. No image changes, the unit has no baselines proposal, and no inspection is owed.

**Mutations repeated in the three engines** ([rows that fail](checks/mutations.txt)):

| Mutation | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| The slot without its hidden line | 78 | 50 | 50 |
| The slot in the rows `b` and `a`, as the select's was | 6 | 6 | 6 |
| The hook without its condition | 8 | 8 | 8 |
| The slot in the rows `b` and `a`, at their start | 2 | 2 | 2 |
| No `align-items: center` | 44 | 34 | 34 |
| No `align-self: start` | 20 | 16 | 16 |

The first three are the implementer's, with his counts in Chromium. The others are mine. Chromium has more rows in some, because it alone enlarges the text. **None is read from his record alone.**

**Probes:** [geometry](probes/geometry.browser.test.ts.txt), [heights](probes/heights.browser.test.ts.txt) and [press](probes/press.browser.test.ts.txt). Each runs as a file in `packages/material-x/tests/text-field/`.

## Next

The implementer repairs button-1, or the architect rules on it. button-2 needs a sentence, and button-3 two corrections. Then #1381's repair is merged in, and a recheck reads both.
