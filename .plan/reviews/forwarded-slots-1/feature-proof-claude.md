# A forwarded slot that nothing fills is empty: feature proof

**Files read at `343c4bd29`,** the head of `material-x/forwarded-slots-1` (#1138), in slot h. The base is `788327334`. Written by the reviewer on 2026-12-25, on the coordinator's task.

**Contract:** [#1108](https://github.com/ausginer/material-x/issues/1108) r1, with `repo:RD-125` at `a0ddea9b5`. The rich tooltip's description and the slider's name are with an architect, and this review leaves them out.

**Verdict: not accepted yet.** Property 1 fails in one case, `reviewer-1`: a field that is built before its wrapper's shadow tree receives it. React renders fields that way in a transition. Everything else that I read holds in Chromium, Firefox and WebKit. Firefox's unmutated pass is pending in `verify`.

| Finding | Tier | Whose |
| --- | --- | --- |
| `reviewer-1`: a field that is built in one task and inserted in a later one keeps room for an empty forwarded slot | A | the architect: repair it here, or narrow property 1 |
| `reviewer-2`: a badge and a select's option don't see text that a wrapper forwards | A, older than the unit | the architect |
| `reviewer-3`: property 1's words leave out a `<slot>` that the page writes outside any shadow tree | C, on the contract | the architect |
| `reviewer-4`: the contract's evidence about Firefox's `:has-slotted` holds only for one order of building | C, on the contract | the architect |
| `reviewer-5`: no row covers "whitespace included" | C | the implementer |

## Findings

### A field that is built before it is inserted keeps the room: `reviewer-1`, tier A

- **Current behavior.** A script creates a filled `mx-text-field` with `<slot name="label" slot="label">` in it, and puts it into the wrapper's shadow tree in a later task. The page gives no label. The value's line is at 24px to 48px, as before the repair. An empty `lead` moves the line 12px, and an empty `support` makes the field 60px high ([readings](checks/readings.txt), section 1).
- **It stays that way.** Removing the wrapped field and inserting it again doesn't help. Only content that comes and goes does.
- **The reference stays too, in the text fields:** the input keeps `aria-labelledby="label"` with an empty label. Their description and the select's references are right, because these are read again at the connection. The list item's press reads the slot at the press, so by the source it is right.
- **Which elements.** I read five of the 22 that mark their slots: both text fields, the select, the list button item and the assist chip in this case, and all 22 in the usual one. The marks are one shared function, so the others follow from the source.
- **Cause.** While the forwarded `<slot>` is outside a shadow tree, the browser treats it as an ordinary element, so the flattened read counts it. Its insertion into the shadow tree changes the answer and dispatches no `slotchange`, in any of the three engines.
- **It is reachable in ordinary use.** With React 19.3.1, a wrapper that renders the field in a transition beside slow siblings gets the gap. The same tree in a plain render doesn't (section 2, Chromium and Firefox). React builds the elements over several tasks and inserts them at the end. The package supports React 19.
- **What is right:** a field that is built and inserted in one task, and a wrapper that is built whole before its insertion.
- **The unit doesn't make it worse.** On the base, each of these cases has the room.
- **Two texts say more than holds:** `hasSlottedContent`'s comment, _"a listener on `slot` hears each change of the answer"_, and the same claim in the report. The report's probe always builds and inserts in one task.
- **Required property.** Property 1, for a field that is in the wrapper's shadow tree, whenever it was built.

### A badge and an option don't see forwarded text: `reviewer-2`, tier A, older than the unit

- **Current behavior.** A wrapper forwards its text with `<mx-badge><slot></slot></mx-badge>`. With the text `9`, the badge is the 6px dot and not the 16px badge with a number. A select whose chosen `mx-option` gets its text through a forwarded slot shows an empty value (section 9).
- **Cause.** The badge reads its host's own text, and the option the text of its assigned nodes. Neither has the text that the slot passes on. `mx-menu-item` reads its label for typeahead with the same function; I didn't run that.
- **Why it is a problem.** `RD-125` property 1 counts what comes through a composing element's slot as the component's content.
- **It isn't this unit's.** The base does the same. #1108 speaks of an empty slot that counts as content, and this is content that doesn't count. I found no issue about it.

### Property 1's words and a page's own `<slot>`: `reviewer-3`, tier C, on the contract

**The implementer asked whether the property holds. By its letter it doesn't, and the code is right.**

- **The letter.** Property 1 asks for "a node other than a slot". A page that writes `<mx-text-field><slot slot="label"></slot></mx-text-field>` in the document gets the room for a label, so a slot counts.
- **Why the code is right.** Outside a shadow tree, such a `<slot>` forwards nothing. It is an ordinary element: with text in it, the text is drawn as the label. An empty one counts as an empty `<span>` does, in every reading. The standard's flattened nodes include it, and Firefox's `:has-slotted` matches it (section 4).
- **What is wrong is the wording,** which is wider than the unit needs. It means a slot that forwards, which is one in a shadow tree.
- **This doesn't excuse `reviewer-1`.** There, the slot is in the wrapper's shadow tree when the page is drawn.

### The evidence about Firefox: `reviewer-4`, tier C, on the contract

_Evidence_ says that Firefox's own `:has-slotted` doesn't match an empty forwarded slot. That holds when the wrapper has its shadow tree first. When the slot is assigned first, Firefox matches it until content comes and goes (section 3), also when all of it happens in one task. The package doesn't use the browser's selector, because the build rewrites it, so nothing changes today. It matters to the unit that removes the package's marks.

### White space has no row: `reviewer-5`, tier C

Property 1 says that a text node counts, "whitespace included". The code does that (section 5). A mutation that leaves white space out fails no row in any engine.

## What holds

- **Property 1, for a wrapper in the usual order.** I compared the boxes and all computed styles of each element's shadow tree, with an empty forwarded slot and without one: 22 elements, each of their slots, filled and outlined for the fields. All 102 pairs are equal. On the base, 65 differ (section 7).
- **Property 2.** With content in the forwarded slot, as an element and as fallback text, the same 102 cases are drawn as on the base. The references of the text field and the select are the base's too.
- **Property 3.** I made 37 changes on 6 elements, through one to three wrappers with open and closed shadow roots. They cover content, fallback content, nested slots, renamed and removed slots, and moves. No step of 1332 is wrong; on the base 504 are. Slots that a script assigns, declarative markup and a late upgrade are right as well (section 6).
- **No slot of the 22 elements has fallback content of its own,** as the function's documentation requires (section 8).
- **The 22 elements** are all the callers of the marks, and the rows name each slot that the elements mark.
- **No observer is added,** as `repo:RD-207` property 5 asks.

**The names' rows in Chromium only are enough.** They read Chromium's own accessibility tree, as the package's other rows do. In Firefox and WebKit I read the references that make the name, and they are the base's.

## What ran

- **Mutations repeated in the three engines,** on the unit's test file ([list](checks/mutations.txt)): the implementer's eight and eight of mine. His counts are right. Each fails the same rows in each engine, except the rows of the name, which run in Chromium. Only `no-white-space` survives.
- **Mutations read from the implementer's record:** none.
- **Chromium, unmutated:** the unit's 95 rows, and the 82 behavior and spec files of the elements that mark their slots: 5868 rows passed and 25 skipped.
- **Firefox and WebKit, unmutated:** `verify`'s [run](https://github.com/ausginer/material-x/actions/runs/51860127858) on this head. Its `webkit` job passed, and its `firefox` job was still running when I wrote this. I couldn't read the rows from the jobs' logs, because the run hasn't ended.
- **Lint, types and size:** `static` and `measurements` passed in the same run.
- **Images:** the unit has no baselines proposal, and its `chromium` job passed. I found no visual row or fixture that forwards a slot, as the implementer says.
- **My probes:** [forwarded](probes/forwarded.browser.test.ts.txt) and [built before](probes/built-before.browser.test.ts.txt) in the three engines, and [React](probes/react.browser.test.ts.txt) in Chromium and Firefox. For about two and a half minutes a Firefox and a WebKit probe ran at the same time. They read places and states, not times.
- **Not read:** what a screen reader says, Safari itself, and a framework other than React.
