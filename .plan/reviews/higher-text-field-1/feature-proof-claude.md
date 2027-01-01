# A press beside the value, and the value of a higher field: feature proof (#1357, #1370, #1374)

By the reviewer, on the coordinator's task, 2027-01-01.

**Verdict at `37d4968cd`: the unit is not accepted.** #1374 r0 holds. #1370 r2 doesn't: beside some lines the caret goes to a wrong place, in Firefox after the first character of the text (proof-1), and with a line higher than its font to the end in place of the start (proof-2). #1357 r2 repairs what it describes, and its property 3 needs the architect's word (proof-3). proof-4 is on comments and doesn't block.

- **Read at** `37d4968cd`, the head of `material-x/higher-text-field-1` and of #1381, against its merge base `6f0d77d17`.
- **Contracts:** [#1357](https://github.com/ausginer/material-x/issues/1357) r2, [#1370](https://github.com/ausginer/material-x/issues/1370) r2 and [#1374](https://github.com/ausginer/material-x/issues/1374) r0. The [report](../../higher-text-field-1/implementation-report.md) is the implementer's.
- **Not covered:** real Safari, a real phone, Windows and macOS, a tap in Firefox and WebKit, a screen reader's press, a vertical writing mode, and enlarged text in Firefox and WebKit.

## Findings

### In a multiline field, a press beside an empty last line or below the text puts the caret at a wrong place (proof-1, tier A, blocks)

- **Finding:** in Firefox, such a press in an `mx-multiline-text-field` puts the caret after the first character of the whole text. In WebKit, a press beside an empty last line puts it at the start of the text.
- **Current behavior** ([readings](checks/lines.txt), [more](checks/places.txt)):

  | The press | Native, in the three | Chromium | Firefox | WebKit |
  | --- | --- | --- | --- | --- |
  | Beside the empty last line of `aaaa⏎bbbb⏎`, at the field's own height | At the end, 10 | 10 | **1** | **0** |
  | Beside the free space below `hello world`, in a field 120 or 200px high | At the end, 11 | 11 | **1** | 11 |

  The second press is at the left or the right edge, or below an icon in its column. The key 9 then gives `a9aaa` for `aaaa`.

- **Before the unit,** Firefox kept the caret where it last was, which is the end in these readings, so Firefox gets worse. WebKit already went to the start beside the empty last line.
- **Why it happens:** the press is inside the control's height, so the hook asks `caretPositionFromPoint`. Where the text has no characters, these engines answer with the control and an offset that isn't a place in the text. The hook takes each answer that names the control.
- **Why it is a problem:** a message that ends with Enter has such a line, and a message field is often higher than its text. What the visitor types next goes into the first word.
- **Property violated:** #1370 property 1, _"below the last line: to the end of the value"_ and _"beside a line: to the start of that line after a press before it, and to its end after a press after it"_. The pull request says that the caret is right beside each line of several.
- **Why the rows pass:** the row on several lines presses beside the second of three full lines, and the rows at 100px press below the control, where the hook doesn't ask the browser.
- **Required property:** in the three engines, the caret after these presses is at the end of the value, and a row reads both places.

### With a line higher than its font, a press before the value can put the caret at the end (proof-2, tier A, blocks)

- **Finding:** a press on the upper part of a leading icon, or before the top of the line, puts the caret at the end of the value in place of the start.
- **Current behavior** ([readings](checks/line-heights.txt)), the same in `mx-text-field` and `mx-multiline-text-field`, for a filled field with a label:

  | The field | Engines | The caret is at the end after a press on |
  | --- | --- | --- |
  | Text enlarged to 150%, filled with a label | Chromium | The top 8 of the leading icon's 24px, and the top 2px before the line |
  | Text enlarged to 200%, filled with a label | Chromium | The top 6 of the icon's 24px, and the top 2px before the line |
  | `--md-text-field-input-line-height: 30px` | The three | The top 9 of the icon's 24px, and the top 4px before the line |
  | `--md-text-field-input-line-height: 40px` | The three | The top 7 of the icon's 24px, and the top 7px before the line |

  A native `input` and `textarea` of the same line heights put it at the start at each of these heights. At the default line height every pixel is right. The last 2px before a line in WebKit give the end, and a native field does the same there. The search view's icon is right at 100% and at 200%.

- **Why it happens:** the hook moves the point to the first pixel of the line, which is above the font's own box when the line is higher than it. The browsers answer with the end there.
- **Why it is a problem:** a third of an icon acts as if it were on the other side of the value, on a phone with enlarged text, which the package supports to 200% (#1347).
- **Property violated:** #1370 property 1: _"A prefix and a leading icon are before the value"_, and a press before a line puts the caret at its start.
- **Required property:** a press before the value, and one on each point of a leading icon or a prefix, puts the caret at the start of its line also with a line height of the page's and with enlarged text. A row reads the icon's top at a line height that the page sets.

### A field that its own content makes higher is drawn differently at its own height (proof-3, tier A, on the contract)

- **Finding:** #1357 property 3 says that a field at its own height is drawn as before. One with an `mx-icon-button` in `trail` isn't, and neither the report nor the pull request says so.
- **Current behavior,** the same in the three engines ([readings](checks/places.txt)):

  | At its own height | Height | The value's middle, before → now | The prefix's middle |
  | --- | --- | --- | --- |
  | An `mx-icon-button` in `trail`, filled | 72px | 44 → 36px | 36px |
  | The same, outlined | 72px | 36 → 28px | 28px |
  | A prefix with a line of 40px of its own, filled | 72px | 44 → 36px | 44px |
  | The same, outlined | 72px | 36 → 28px | 36px |

- **What speaks for the new place:** with a button, the value now stands beside its prefix, as property 1 wants. The comment on `.lead` and `.trail` in `input.styles.css` also says that higher content moves neither the label nor the value. So property 3 is wider than the unit needs there.
- **What speaks against it:** beside a higher prefix, the value stood on the prefix's middle and is now 8px above it.
- **Why the witness doesn't show it:** no visual row has a field with a button or with such a prefix. Fields without content, with icons and affixes, with a container height and with a line height of the page's have the same geometry as before in the three engines.
- **Required property:** the contract says where the value stands in a field that its own content makes higher, for a button and for a higher prefix, and a row reads it. #1357 isn't accepted before that ruling.

### Two sentences in `usePressBesideText.ts` (proof-4, tier C, doesn't block)

The agent `comments` found them, and I confirmed each in the code.

- **Lines 6 and 7:** _"Puts the caret at the end in a control that gives no selection, such as a `number`, which then also has nothing selected."_ In Firefox a caret in the middle and a selected part stay, as the comment in the same function and #1370 r2 say.
- **Line 77:** _"In Firefox, one in the middle of such a value stays there."_ The caller of the hook can do nothing because of it, and [`documentation.md` §5.4](../../../.agents/docs/documentation.md#54-how-a-jsdoc-is-built) puts an edge case where the reader can act on it. The fact belongs to `moveCaretToEnd`.

**Required property:** each sentence is true of the code at its place, and helps its reader do something.

## What holds

- **#1357 property 1:** filled and outlined, at 100px and stretched in the three engines, and stretched at 200% in Chromium. **Property 2:** the press in the free space gives the focus.
- **#1370 property 1, apart from proof-1 and proof-2:** each place of the contract, with and without the focus, in right-to-left text of one and of several lines, beside full lines and an empty line between two, in a field with `zoom`, and in a field in a page's shadow tree with the types `text`, `password`, `email` and `number`.
- **#1370 property 2:** a button and a link keep the focus and the `click`. A disabled field, and one in a disabled `fieldset`, don't take the focus. A press on a disabled button in `trail` does what it did before.
- **#1370 properties 3 and 4,** with the two states in Firefox that property 1 accepts.
- **#1374 properties 1 and 2:** both layouts. I also read what the finding left open: a press when a result has the focus, one after the text in a view without `trail`, and one after a long text. A press on the results is as before.
- **The move of `takesFocus`** keeps every condition of its JSDoc and of the comment on `DISABLED`.

## Seen, and not findings

- **A drag that starts beside the value selects nothing,** and in a native field it selects from the start or the end. #1370 names it under _Not read_, and no property asks for it.
- **A double click on the supporting text** selected the word in Firefox and now selects nothing. In Chromium and WebKit it selected the field's value. #1370 property 1 asks that a press there selects nothing.

## The comments pass

The agent read the nine changed files with comments: `takesFocus.ts`, `usePressBesideText.ts`, `ListInteractiveItemCore.ts`, `search-view.ts`, `TextFieldCore.ts`, `input.styles.css` and the three test files of the unit, and the templates. Its growth report:

```text
No JSDoc of an exported declaration or its member changed.
```

It doesn't count the JSDoc of new files. I don't adopt the agent's third candidate, on _"the start or the end of the line beside it"_ for a value longer than its field: the sentence compares the press with one on a native control's padding, which gives the same place.

## Runs

**The affected files, unmutated:** the folders `text-field`, `search`, `list`, `date-picker` and `tooltip`, and nine files on forms, slots, the first paint and ARIA that have a text field, without the visual ones.

| Engine   | Passed | Expected to fail | Skipped | Failed |
| -------- | -----: | ---------------: | ------: | -----: |
| Chromium |   4328 |                0 |       9 |      1 |
| Firefox  |   4055 |               11 |     272 |      0 |
| WebKit   |   4050 |                2 |     285 |      1 |

- **The two failures aren't the unit's.** Both are rows of `mx-sortable-list` that read an animation while it runs: the press wave's opacity in Chromium, and a neighbor's animation of 0.25s in WebKit. The machine's load was above 50. Each file passes when it runs alone in its engine.
- **Firefox and WebKit overlapped** for about 13 minutes, because the Firefox run outlived its timeout.
- **`verify` passed on this head,** in Chromium, its visual rows included. No image changes, the unit has no baselines proposal, and no inspection is owed.

**Mutations repeated in the three engines** ([rows that fail](checks/mutations.txt)), as Chromium / Firefox / WebKit:

| Mutation | Rows that fail |
| --- | --- |
| No `align-self: start` | 6 / 4 / 4 |
| The handler off | 135 / 91 / 111 |
| No `takesFocus` guard | 10 / 10 / 10 |
| No `preventDefault()` | 23 / 12 / 111 |
| No `Selection.modify()` | 2 / 0 / 2 |
| No second write of the value | 0 / 2 / 0 |
| An empty value is written, as at `8bb7cec2c` | 2 / 2 / 2 |
| No elements beside the line | 4 / 4 / 4 |
| The caret by the control's middle, without the browser's answer | 13 / 13 / 13 |
| No `shadowRoots` | 46 / 38 / 38 |

The two with a zero are right: each is the way of one group of engines, as the comment in the code says. **None is read from the implementer's record alone.**

**Probes:** [places](probes/places.browser.test.ts.txt), [lines](probes/lines.browser.test.ts.txt), [line heights](probes/line-heights.browser.test.ts.txt) and [enlarged text](probes/enlarged.browser.test.ts.txt). Each runs as a file in `packages/material-x/tests/text-field/`.

## Next

The architect rules on proof-3. The implementer repairs proof-1, proof-2 and proof-4, and a recheck reads them in the three engines.
