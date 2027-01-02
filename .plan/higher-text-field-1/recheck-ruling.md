# The rulings on the recheck, and the implementer's list (#1370)

**By the architect, 2027-01-02,** on the [recheck](../reviews/higher-text-field-1/recheck-claude.md) of #1381 at `95aa03a7f`, whose package sources are those of `dfb7b9486`. The contract is [#1370](https://github.com/ausginer/material-x/issues/1370) at revision 4. #1357 and #1374 don't change.

**The way the hook finds the caret stays. The place where it asks the browser and its check of the answer change. They settle proof-5 and proof-6.** proof-7 is accepted. proof-8 is repaired.

| Finding | Ruling |
| --- | --- |
| proof-5, a scrollbar that takes up width | Repair. Revision 4 names the state and a row for it |
| proof-6, a first line of one character | Repair. The exception of revision 3 for a narrow field goes, because the same repair holds there |
| proof-7, a line that begins with a tab in Firefox | Accepted in revision 4, as one case of a general limit |
| proof-8, three comments | Repair |

## Is it the right approach

Yes. The three rounds found faults in where the hook asks the browser and in how it checks the answer. No case needs more than the browser's own answer. The other ways were read or considered:

- **The control covers the whole field during the press,** so that the browser does everything. It can't work: when the control grows at the `pointerdown`, the `mousedown` still goes to the element that was there, in the three engines ([section 2](checks/recheck-trial.txt)).
- **The control covers the field at all times, with padding.** #1370 has that trial: a press before or after the value is still wrong. A scrolled text would also be drawn in the padding, under the label.
- **The rectangle of the answer tells whether it is on the pressed line.** `CaretPosition.getClientRect()` gives an empty rectangle for every place in WebKit, and for an empty line in Chromium ([section 1](checks/recheck-trial.txt)).
- **`Selection.modify()` to the line's boundary.** Firefox doesn't move the caret of a control with it, as the hook's own comment says.
- **A copy of the text in an element, measured with `Range`.** Not tried. It would need the control's text styles, those of `::part(field)` included, and its own rules for a text that runs in two directions and for a scrolled one-line control. The browser knows all of these now. It is more code with more cases.

**The repair doesn't make the hook shorter.** It removes an exception from the contract and not lines from the code.

## What the trial changed

The [trial](probes/caret-trial-hook.ts.txt) is the unit's hook with three changes. It is evidence and not the code to write.

1. **It asks beside the text and not at the control's edge.** The scrollbar's width is `offsetWidth - clientWidth`, times the zoom. Its side follows the control's `direction`. `clientLeft` doesn't give the side: it is 0 in WebKit when the scrollbar is at the left.
2. **It tells a false answer by the line's other edge.** Below the last character, Firefox and WebKit answer 0 or 1, and the same at both edges. A line with text gives two different places. So an answer that the check of today refuses is true when the two edges differ.
3. **It asks at the height of the press only when the first question got no answer from the control.** Today it also asks there after it refused an answer. With a line of 16px, Firefox and WebKit then take the first pixel of an empty last line for the line above. The recheck saw this.

**Read with it** ([readings](checks/recheck-trial.txt)):

| What | Result |
| --- | --- |
| The reviewer's lines, 44 cases in each engine | As a native `textarea` in Chromium, with its own scrollbar of 15px, and in WebKit. In Firefox only the tab differs, in 8 |
| A real press beside a scrolled line in WebKit, with a styled scrollbar | Right in both directions. The hook as built gives the end of the value |
| Firefox's own scrollbar of 12px | Right with the trial's places, on a plain `textarea`. The place of today gives 0 |
| Narrow fields, 50 cases in each engine | 4 differ in each, all where the text area is narrower than the character. With the hook as built, a press before the second or a later line of one character gives the end of the value |
| The rows of `field-press` | All pass in the three engines |
| The scans of the implementer and the reviewer | No place on another line, except a pixel on the border of two lines. The places that differ on the pressed line are those of the limit below |

## Where a rare case becomes a known limit

**The line of the text decides, and not how rare the case is.**

- **A defect:** the caret is on another line than the pressed one, or something is selected. This holds for each text, line height, zoom and scrollbar, and for each width at which the field has room for its text.
- **A known limit:** the caret is on the pressed line, at another place than in a native field, because the browser itself answers so. The person sees the caret where they pressed, and nothing is lost. To repair it, the hook would need a rule for one engine or one kind of text.

These are the known cases of the limit:

- In Firefox, a press before a line that begins with a tab puts the caret after the tab. At the exact left edge Firefox gives the right place, but in a right-to-left field no distance from the edge does, and in the other engines the exact right edge gives no answer.
- Where a line breaks after a space, the caret can be on either side of that space.
- Where the text runs against the field's direction or is aligned to its end, the caret can be at the line's other end.
- Where the field is narrower than one character, the caret can stay before that character.

**Where a zoom, a scale or a line height puts the border of two lines inside a pixel,** a press on that pixel may count for either of them.

A later review that finds another case on the pressed line names it, and doesn't hold the unit for it.

## The implementer's list

1. **Repair proof-5:** #1370 property 1 with a scrollbar that takes up width, in both directions of the text.
2. **Repair proof-6:** property 1 for a line of one character that the next word or the field's width ends.
3. **Repair the first pixel of a line:** an answer that the hook refused is followed by no second question.
4. **Add the rows that property 1's witness names in revision 4:**
   - **The scrollbar,** in WebKit alone, because Playwright hides Chromium's scrollbars and Firefox's take no width. A sheet with `::-webkit-scrollbar` that the row adds to the shadow root before the field is in the document gives the control a scrollbar of 15px. A real press shows the fault ([section 4](checks/recheck-trial.txt)). Chromium needs no option for it, and the repository's configuration doesn't change. The row reads first that the scrollbar takes up width, so that it can't pass without one.
   - **The line of one character:** `-` and 60 letters without a break, and a press before the second line. It fails today in the three engines.
   - **The first pixel of an empty last line** with a line height of 16px. The row presses at both edges, because today Firefox is wrong at the left one and WebKit at the right one ([section 4b](checks/recheck-trial.txt)).
5. **Repair the three comments of proof-8:**
   - The JSDoc says that in an `email` or a `number` the caret goes to the end after each of these presses, apart from what the contract accepts in Firefox.
   - The comment on the second question says what happens when an element of the page covers that point too: the caret goes to the end.
   - The head of `field-higher.browser.test.ts` is true of the row whose prefix has a line of 40px.
6. **Bring the report up to date.** Its case that is given up, a field one character wide, is no longer one.

**The recheck** reads the repair in the three engines. For Chromium's own scrollbar it can use [this configuration](probes/vitest.trial.config.ts.txt), which changes no tracked file.

**#1409 is on top of this branch** and takes the repair by a merge. Nothing in this ruling changes its contract.

## Not read

- The trial in a field in a window with Firefox's own scrollbar. Only a plain `textarea` was read there.
- Real Safari, macOS and Windows.
- A field with no room for its text, such as one of 101px with two icons. The text area is 0px wide there, and the caret goes to the start or the end of the value, with the hook as built and with the trial. Revision 4 leaves such a field out.
