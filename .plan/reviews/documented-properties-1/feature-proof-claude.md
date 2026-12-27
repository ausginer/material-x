# PR #1122, eleven CSS properties and a menu that a page moves: feature proof

**Files were read at:** `00b1c41408d06a51499f52a5d093c1194a3e998a`, the head of `material-x/documented-properties-1` and of PR #1122. **Change reviewed:** against its base `9dd1db0b5`.

**Governing records:** #1113 r0 and #1018 r3.

**Lens:** feature proof.

**Verdict: no findings in what was read at `00b1c4140`.** The properties of both issues hold. The verdict for the unmutated pass in Firefox and WebKit waits for `verify` run `51833780308`, which was in progress on this head.

## Scope

- **Read:** the whole diff, both contracts, the three list items' style sheets, and the pages and JSDoc of the split button and the menu.
- **Ran at the head:**
  - The Node project of material-x: 602 rows pass. `bottom-sheet` and `carousel`, which are ignored build output of older branches, were outside the package during the runs.
  - `css-properties.node.test.ts` with five mutations, each with the package's own build.
  - The behavior and spec files of the menu, the list, the checkbox, the radio and the split button, unmutated in Chromium: 1690 rows pass and 3 are skipped.
  - Two probes: [the menu's](probes/review-1122-move.browser.test.ts.txt) in the three engines, one at a time, and [the list items'](probes/review-1122-list.browser.test.ts.txt) in Chromium. Their results are in the [readings](checks/readings.txt).
  - Lint, the format check and the typecheck of material-x, which pass.
- **Mutations repeated in the three engines:** none. The rows that the unit adds run in Node, and the rest of #1018 is text.
- **Mutations read from the implementer's record alone:** none.
- **Baselines:** no proposal is recorded and none is owed, because every built sheet is identical to the base's.
- **Not covered:** the unmutated pass in Firefox and WebKit, which is CI's, the visual rows, and a screen reader.

## #1113 property 1: the checkbox's and the radio's types

The built declarations of the two elements have the four names. In a temporary file, a React `style` with them on `mx-checkbox` and `mx-radio` typechecks, and an unknown name there is an error.

## #1113 property 2: the list items' documentation

- **The manifest** lists the seven names, each with a description, for each of the three elements.
- **Each description says what the property does.** The probe set each property alone on 84 items: the three elements, with one, two and three lines, with and without `actions`, and the interactive two also selected and disabled. In all 84, each property changed the value that its description names, a selected item's color included.
- **"One radius, for all the corners" is right for the two interactive items.** With `7px 9px` their corners are `0px`. `mx-list-item` takes both values, and its description doesn't have the sentence.
- **What is drawn doesn't change.** The builds of the base and of the head differ only in the manifest, the source maps, the declarations and JSDoc. No built sheet and no executable line differs.

## #1113 property 3: the two rows

| Mutation | Documented, also in a type | In a type, also documented |
| --- | --- | --- |
| None | passes | passes |
| The source of `9dd1db0b5` | fails on the four names | fails on the seven names |
| `--md-checkbox-check-easing` removed from the type | fails on it | passes |
| `--md-list-item-container-shape` removed from the type | fails on it | passes |
| `--md-list-item-leading-space` removed from the documentation of all three items | passes | fails on it |
| The same, from `mx-list-item` alone | passes | passes |

**The rows' limit** is the last mutation: they compare the names of all the elements together. The contract asks for that, and the pull request states the limit, so this isn't a finding.

## #1018: the menu that is removed or moved

The probe has the documentation's split button and menu, in the page, inside a shadow root and slotted into one. It opens the menu with a real click, then removes or moves the menu, the element around both, or that element's parent.

| How | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| `remove()` or `append()`, all 18 cases | closes, no event | closes, no event | closes, no event |
| `moveBefore()` of the element around a menu in a shadow root, or of its parent, 2 cases | stays open | **closes, no event** | has no `moveBefore()` |
| `moveBefore()` in the other 7 cases | stays open | stays open | has no `moveBefore()` |

- **Property 1 holds.** `split-button.mdx` says each of the three things that the contract lists, and neither of the two that it excludes. In every case above, `aria-expanded` was still `true` after the removal or the move. Setting `open` to `menu.matches(':popover-open')` directly after it made `aria-expanded` agree with the menu, whether the menu had closed or stayed open.
- **Property 2 holds.** `menu.mdx` and the class's _Opening_ in `menu.ts` say that a removal and a move close the menu with neither event, and that a move by `moveBefore()` can close it too or leave it open. Both `@event` lines except a closing by a removal or a move.
- **No other text of the packages' source** says that `moveBefore()` leaves a menu open. The comment in `useListbox.ts` says that it may.
