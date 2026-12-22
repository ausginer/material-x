# `mx-scroll-field` — plan

**Status: decided as [`repo:RD-225`](../decisions/RD-225.md), with a prototype checkpoint before the production design. The owner answered all six [questions](#the-owners-questions) on 2026-12-22, each with (a), and none waits.** Written by the architect on 2026-12-22, on the coordinator's task for #956, a member of epic #420, on `material-x/scroll-field-1` from `main` at `e7c875747`. Where the decision and this plan differ, the decision governs. Size: large.

**What comes next:** an implementer builds [P1](#prototype-p1) with the owner's answers, and stops, and the owner evaluates it. The architect amends `RD-225` and this plan, and the implementer builds the production element. **Production starts after** units 1 to 7 of the owner's review (#900), the bottom sheets (#682) and the FAB menu (#883), and before the time pickers (#939), which are built on it.

## Readings

- **The page** [`components/scroll-fields`](https://m3.material.io/components/scroll-fields/overview), in the spec copy at release `2026-11-19_06-20-01`, with its images:
  - _Overview_: two modes, three sizes, a list that is finite or loops, and fields combined.
  - _Guidelines_: _"best used for numbers, but can be customized to many different use cases"_. For a time, a page uses a time picker. Fields that track different values are labelled. _"Avoid very long lists"_, such as consecutive numbers of five digits, and _"add intervals between values"_. A tap on the value above or below goes to it. The value in the middle snaps, is darker and larger.
  - **The images show more than numbers in even steps:** a unit beside a number (F and C, oz and L, mins and hrs), numbers as words, ISO 200, 400 and 800, and 2.7 between 2.6 and 2.8. The motion video is described as a month and a day. _Input behavior_ has a rule for them: _"For strings, the selection should auto-complete based on the initial character entered."_
  - **Leading zeros are the page's choice:** 06, 07 and 08 in the redlines, and 1, 2, 3 and 0 in the timer.
  - **The lists end:** the timer's 0 and the unit F have nothing above. The unit L has oz above and below, so a list of two loops.
  - **The button isn't in the field.** It stands in the row of the label, once for a number and its unit. In a time picker it is built in.
  - _Accessibility_: Space or Enter _"Activates the scroll field"_. Up and Down select _"option above or below"_. Targets of the inactive values are 48dp high and reach outside the container.
- **The states** (_States_): _active_ is the field with an outline and a caret, so the typed one. The page draws no error. The time pickers' page draws one, for the typed field alone.
- **The store,** at release `2026-12-01_23-50-07`: `md.comp.scroll-field` has 28 tokens, none deprecated. It has two heights, `container.height` 200px and `container.min-height` 120px. The redline says _"Min: 120, Max: Fill"_, and every picture of a page draws 120.
- **Google's Android version** ([release notes](https://developer.android.com/jetpack/androidx/releases/compose-material3), read 2026-12-22): 1.6.0-alpha01 of 2026-11-18 _"Reduced the gap between items to 16dp and lowered ScrollFieldDefaults.ScrollFieldHeight from 200dp to 120dp"_. The store has the new gap and the old height. Its list is a count of items, each of which the caller draws, so it takes words too.
- **The distance between two values** is `items.gap` between the digits themselves. The chosen digits are about 40px high and the others about 32px, by the time pickers' redlines. With 16px that gives 52px between two middles, and with the time pickers' `inline.scroll-field.items.gap` of 24px it gives 60px. Both are the distances that the time pickers' plan measured on images.
- **What the time pickers' prototype already read** in three engines ([report](https://github.com/ausginer/material-x/blob/a8af367c1/.plan/time-pickers-1/prototype-p1.md), at `a8af367c1`), and this plan doesn't ask again: a field first drawn hidden, a page's write during a movement, 70 quick keys, the range's adjustment, a list that loops, and three repairs for WebKit. Its [hooks](https://github.com/ausginer/material-x/tree/a8af367c1/packages/material-x/src/time-picker/hooks) are the starting code.
- **Escape in a modal dialog.** A prevented `keydown` keeps a native modal dialog open in the three engines, with the focus on a button inside it ([output](../snackbar-1/checks/snackbar-status.txt), `repo:RD-152`). That isn't the limit of `repo:RD-151` on a page that prevents `cancel` again and again. **Not read:** the same with the focus in a text field, and for several such typings one after the other.
- **What the time pickers' prototype didn't read,** because a time doesn't need it: a list that ends, a step other than 1, decimals, three and four digits, negative numbers, a typed number that is still too small, and an element inside another element's shadow tree. It also left a defect of the events: Firefox gave 40 `change` events for one long movement of the wheel.
- **Not read anywhere yet:** a fling on a phone, a real Safari and a screen reader.

**So the element needs a prototype of its own,** and a smaller one than the time pickers'.

## The element

|  | `mx-scroll-field` |
| --- | --- |
| Entry | `scroll-field/scroll-field` |
| Category | Native control, with two controls |
| Attributes | `value`, `min`, `max`, `step`, `loop`, `mode="scroll\|input"`, `mindigits`, `name`, `disabled`, `error` |
| Read too | The nearest `lang`, and the host's `aria-label`, `aria-labelledby`, `aria-describedby` and `aria-valuetext` |
| Properties and methods | Each attribute's, and `Validatable`'s. `value`, `min`, `max`, `step` and `mindigits` are numbers |
| Events | `input`, `change`, `invalid` |
| Custom states | `focus-visible`, `error` |
| Slots | None |
| Parts | `impl` |

A page writes, for example:

```html
<span id="weight">Weight in kilograms</span>
<mx-icon-button id="type" aria-label="Type the weight">
  <mx-icon>keyboard</mx-icon>
</mx-icon-button>
<mx-scroll-field
  name="weight"
  aria-labelledby="weight"
  min="30"
  max="200"
  step="0.5"
  value="72"
></mx-scroll-field>
```

```js
type.addEventListener('click', () => {
  field.mode = field.mode === 'input' ? 'scroll' : 'input';
  field.focus();
});
field.addEventListener('change', () => save(field.value)); // 72.5
```

A timer's minutes are `min="0" max="59" loop`, and with `mindigits="2"` they are drawn as 00 to 59.

## Tokens

**`md.comp.scroll-field`,** every token but one: `container.height`, 200px, isn't used, because the page and its redline give 120px as the minimum of a field that hugs its content, and name no other height (Q4). The default height is `container.min-height`, so it needs no literal. The container's width is the larger of the token for its digits and the longest number with its padding.

**By name,** where the set gives nothing. The colours are the time pickers' _States_ image's, and are the names that `RD-219`'s plan has.

| Part | Token |
| --- | --- |
| Error, typed | `md.sys.color.error-container`, `on-error-container`, and `error` for the outline |

**Literals,** each with `source`, `reviewed` and `reason` in its row: the padding on each side, 16px for up to three digits and 24px for four (_Measurements_' image), and the 48px of a target (_Accessibility_, `repo:RD-95`).

## Prototype P1

**Why.** The time pickers' prototype answers for two digits that loop. The structure here can still fail on a list that ends, because the rows that don't exist change how far the container scrolls, and on the use of the element inside another one, on which the time pickers' rework rests. The owner also has to feel the ends and the Enter key.

**The task, for an implementer in the worktree that the coordinator assigns, on `proto/scroll-field-1`, created from this branch.** It starts from the time pickers' three field hooks at `a8af367c1`, with their WebKit repairs, and writes its hooks as `repo:RD-205` says. **The scrolling hook knows rows and no numbers** (`RD-225` property 16): the numbers, the native range and the typing are in other modules, and it imports none of them. It builds the owner's answers to Q2 to Q5.

1. **The element at its source path,** `packages/material-x/src/scroll-field/`, with styles from `md.comp.scroll-field` and a stories file:
   - a weight with a decimal step, a temperature from −30 to 50, a year with four digits, calories in steps of 10, and a timer of three fields with labels below them;
   - a field without a height, one whose height the page sets, such as 200px, and one that fills a wide and high container;
   - a field with the page's button for its mode, and two fields with one button;
   - `loop` beside a list that ends; `lang="de"` with a decimal; right-to-left text; a field in a form that prints what it submits; a field in a long page and in a scrolling container;
   - a field in a native modal `<dialog>` with a line that prints the dialog's events, once in `scroll` and once in `input`;
   - **a stand-in for the time picker:** an element with two fields, a colon and a button in its own shadow tree, which prints its time.
2. **Probes, with their readings in this directory,** in Chromium, Firefox and WebKit:
   - **the ends:** a wheel, keys, a press and a page's write that reach the first and the last value, and start from them. The field rests on a value, shows nothing past the end, and the page doesn't scroll;
   - **a long list:** 0 to 9999, from one end to the middle and back, and the first drawing's time;
   - **the exact number:** each value of 0 to 10 in steps of 0.1, by keys and by a wheel;
   - **typing:** the refused and the pending texts of property 7, with a list from 50 to 250, with steps of 10, with a decimal in both separators, and with a negative number;
   - **Enter and Space:** the focus and what the accessibility tree says before, during and after the typing, and that a form isn't submitted by the Enter that ends it;
   - **Escape, inside a native modal `<dialog>`:** after a typed number and after the start of one, the value, the focus and the events, and the dialog still open. The next Escape closes it. The same three times in a row in one dialog, and with `mode="input"`, where the first Escape closes the dialog;
   - **one `change` for one movement:** 40 notches of a wheel, and the shortest standing time that gives it in each engine;
   - **inside another shadow tree:** `focus()` on the outer element, Tab, the names, the error's text, the size that the outer element gives, and that the outer form gets no value of the inner fields;
   - **React 19:** a `value` written at each render leaves the user's value.
3. **A short report** here: what was chosen and why, the source paths, the commit, the launch command, what is missing, known defects, and Brotli for the entry and for `complete`. Observations and estimates are kept apart.

**Not owed at P1:** the rows below, the visual baselines, the documentation beyond the stories, forced colors, the restoring of a value, and the suites that list elements.

**What the owner evaluates:** on a phone, a fling and the end of a list; ArrowUp as _previous_ for a weight; Enter as the way to type, and Escape as the way back; a page whose field takes the wheel; and the attributes. The implementer stops at P1.

## Required properties and their witnesses

**A draft,** which the amendment after P1 fixes. Rows name no engine.

| # | Property (`RD-225`) | Witness |
| --- | --- | --- |
| S1 | **The value** (2, 3). The defaults, a number between two values, one outside the list, a `max` that no step reaches, and `value`, `min`, `max` and `step` set in different orders. With steps of 0.1, each value equals the number that its text gives. The attribute is followed until a user's change or a write, and again after a form reset | A browser row per case. It fails if a value is a sum of steps |
| S2 | **The ends and `loop`** (2, 6). At the first value, nothing is drawn above it, and a wheel, a key and a press there change nothing and don't scroll the page. With `loop`, the last value is followed by the first by a wheel and by a key, also in a list of two | Browser rows with real input |
| S3 | **The field is right when it is drawn** (6). Created and changed in a closed dialog, in a closed popover and under `hidden`, it shows its value in the middle | A browser row per case. It fails without the placing at the first box |
| S4 | **How a number is drawn** (4). `mindigits`, 2.0 between 1.9 and 2.1, and the separator of the nearest `lang` across a shadow root | A browser row |
| S5 | **The mode** (5). A write changes it and keeps the value. `focus()` after it, in the same task, focuses the new control. No act of the user writes the attribute | Browser rows with real input |
| S6 | **Typing** (7). A list from 1 to 12, one from 50 to 250, one in steps of 10, a decimal with a comma and with a point, and a negative number: the refused character, the value while the text is only a start, and the text after the focus leaves | Browser rows with real keys |
| S7 | **Keyboard** (8). Each key of property 8 in both kinds of list and both directions of text. Enter and Space open the typing, and Enter and the loss of focus end it. Escape ends it with the value from before it, also inside an open modal dialog, which stays open and closes on the next Escape. In `input`, the first Escape closes the dialog | Browser rows with real keys |
| S8 | **The accessible control** (9). One slider with its value and bounds, then one text field. Its name from each source and in their order, its description and its value's text | Browser rows, and the tree for the roles |
| S9 | **The events** (11). A wheel, a key, a press, an adjustment and typed digits fire `input` with the new value and then `change`. A long movement of the wheel fires one `change`. A page's write, the first drawing, and a field that is hidden and shown fire neither | Browser rows with real input. It fails if `change` is `scrollend` alone |
| S10 | **The form** (10). The submitted text with `mindigits` and in a language with a comma, a disabled fieldset, the reset, the restored value and one entered before the script | Browser rows, and the suites that list form controls |
| S11 | **The size** (12). The height from `container.min-height`, also as the least height that a page can give. The three widths, a longer number, and the same width at each value of a list. A height and a width of the page's. The values above and below take a press in 48px | Spec rows and a browser row |
| S12 | **The looks.** Each token in the eight states of the page, and the error | Spec rows |
| S13 | **Reduced motion and forced colors.** The field's own scrolling and the growth of the value take no time. The field has an edge, and the typed one in `Highlight` (`repo:RD-123`, `repo:RD-148`) | Browser and spec rows, and the suites that list elements |

**Mutations for the implementer's report:** the placing at the first box removed (S3), `change` fired from each `scrollend` (S9), the value calculated by adding steps (S1), `overscroll-behavior` removed (S2), the prevented default of Escape removed (S7), and the refusal by the range of numbers alone (S6).

**Visual rows,** drafted: the three sizes; the first value of a list; the typed field; a disabled field in both modes; an error; keyboard focus in both modes; a high field; forced colors. The pull request opens with `record-baselines`.

## Work

After P1's checkpoint and the amendment, the branch merges `main` with the units that production waits for. Then:

1. `src/scroll-field/`: the element, its template and styles, and its hooks in `hooks/`. The scrolling hook moves to a shared place when the second element (#957) uses it, and not before.
2. `files.json`, `react.ts` and the exports through the usual build.
3. The rows, the visual rows, and the suites that list elements.
4. **`scroll-field.mdx`:** when to use a slider, a text field or a time picker instead; the page's button and its two lines of code; several fields with labels; the unit in the name or in `aria-valuetext`; `error` with the page's message; long lists and `step`; the width and the height; and the known limits.
5. `architecture.md`: the controlled principle's paragraph names the scroll field, or the rule that replaces its list covers it ([the check](#who-owns-what-the-user-changes)). The category _Native control_ and the list of components name it too. `RD-125`'s list of exceptions gets the read of the nearest `lang` (Q5). The kind _composite_ isn't this unit's: `repo:RD-226` has a documentation unit of its own.
6. A report here, and `RD-225`'s status sentence once the pull request has its number.

**The implementer stops and returns to the architect if** a list that ends can't rest on its last value in an engine, one movement can't be told from two, an engine closes the dialog on a prevented Escape, the scrolling hook needs to know a number, or the time picker's stand-in needs something of the field's shadow tree.

## With the time pickers (#939)

`repo:RD-219`'s amendment of 2026-12-22, on `proto/time-pickers-1`, says what changes there: both time pickers hold two of these elements, and lose their own field, its keys and its typing. Their plan's rows on the field's own behavior go to this unit.

**An open point that isn't this element's: a `Temporal` value that a render makes anew.** The prototypes of the time pickers and of the date pickers read that a React component which makes a new, equal `Temporal` value at each render writes over the user's value. React compares two objects by identity, and two numbers by value, so a scroll field isn't expected to have the defect, and P1 reads it. The pickers need one answer for both families, in `repo:RD-217`, which governs their values. The difficulty for whoever decides it: a setter that ignores a value equal to the one that the page wrote last would repair the render, and would also ignore a page that writes that value on purpose, to undo the user's choice.

## Who owns what the user changes

A hypothesis came with the owner's answer to Q2, to be tested and not required: _a value that the user enters or dials (text, number, date, time) is the user's, and a state (checked, selected, open) is the page's._ It would replace `architecture.md`'s growing list of exceptions to _Every component is controlled_. It was checked on the 57 elements of `main` at `b0ef54058`, in their source, and on the elements that are decided and not on `main`, in their decisions. An element that isn't in the table has nothing that the user's act changes.

| What the user's act is about | Elements | Whose it is today | The hypothesis |
| --- | --- | --- | --- |
| An entered text | `mx-text-field`, `mx-multiline-text-field`, `mx-search-view` | The user's | Holds |
| A dialled number | `mx-slider` | The user's | Holds |
| An entered or dialled number, date or time, decided | `mx-scroll-field`, the two time pickers, the three date pickers. In the modal ones it counts after the confirm action | The user's | Holds |
| `checked` and `indeterminate` | `mx-checkbox`, `mx-radio`, `mx-switch`, `mx-switch-button`, `mx-switch-icon-button` | The page's | Holds |
| `selected` | `mx-filter-chip`, `mx-tab`, `mx-link-tab`, `mx-navigation-item`, `mx-list-button-item`, `mx-list-link-item` | The page's | Holds |
| `value` that is a choice | `mx-select`, `mx-connected-button-group`, `mx-button-group` | The page's | **Silent.** It is a value, but nobody enters or dials it |
| `open` and `expanded` that the page draws from | `mx-split-button`, `mx-navigation-rail` | The page's | Holds |
| Whether the component's own surface is open | `mx-menu`, `mx-select`, `mx-search-view`, `mx-dialog`, `mx-snackbar`, `mx-tooltip`, `mx-rich-tooltip`. Decided: the FAB menu, the sheets, the modal pickers and the docked date picker | The component's | **Fails** |
| How such a surface is shown | Decided: the bottom sheet's `expanded`, and the pickers' view after the user's switch | The component's | **Fails** |
| The order of the items, and a removed chip | `mx-sortable-list`, `mx-input-chip` | The page's | Silent |

**The result.** The first half holds for every element. The second half doesn't: whether a surface is open belongs to the component in seven elements of `main`, by decisions that `architecture.md` already states in a paragraph of its own. The hard cases that Mx Architect Explainer named, the select and the groups, are the page's today, and the hypothesis doesn't say so.

**A wording that holds for every element of the table:**

1. A value that the user makes, which is a text, a number, a date or a time, is the user's. The page reads it and may set it.
2. A choice among elements that the page wrote, and each other state that an attribute sets, is the page's: `checked`, `selected`, a select's or a group's `value`, `expanded`, the split button's `open`, the order of a list.
3. Whether a surface that the component itself opens is open, and how it is shown, is the component's.

**Recommended:** `architecture.md` states these three in place of the two lists of exceptions, in the documentation unit of `repo:RD-226`. The principle is the owner's and this changes how it reads, so **it waits for his yes**. Nothing waits for it: without it, the production unit adds this element to the list.

**One case ahead isn't settled by it:** the second element (#957), which scrolls through words that the page wrote. By point 2 its value is the page's, and a field that the browser scrolls would then jump back when a page doesn't answer, which is why Q2 is (a) here. Its plan asks the owner.

## The owner's questions

### Q1 — Does the scroll field also choose words?

Material's pictures have a field for the unit beside the number, F or C, and a list with uneven steps, ISO 200, 400 and 800. You asked for any number.

- **(a) Recommended: numbers now, and words as a second element later,** which shares the code and has a planning item of its own. A field of numbers has `min`, `max` and `step`, and its value is a number. A field of words has a list of options in the page, and its value is a text, like a select's. Until then a page chooses the unit with a select or a button group, which Material suggests beside scroll fields. The cost: the pictures with a unit or with ISO values can't be built exactly yet.
- **(b) Both elements in this unit.** The whole page of Material is covered at once. The time pickers wait longer, and they don't need words.
- **(c) One element for both.** One name to learn. Its value would be a number in one page and a text in another, and half of its attributes would have no meaning in each.

**Answer, 2026-12-22: (a),** with Mx Architect Explainer, and relayed by the coordinator. The second element is #957, and values at uneven distances are its too.

### Q2 — Does the field keep the number that the user chose?

A component's state is the page's, and you gave exceptions to the text fields, the slider and the pickers.

- **(a) Recommended: yes, as the slider.** The browser itself scrolls the field. A page reads `value` and may set it.
- **(b) No:** the page sets `value` after each `input`. It keeps the principle, and the field would jump back whenever a page is slow or forgets.

**Answer, 2026-12-22: (a)** and final. It is his exception to _Every component is controlled_. One hypothesis came with it, a rule in place of the list of exceptions: a value that the user enters or dials is the user's, and a state is the page's. Its check is in [_Who owns what the user changes_](#who-owns-what-the-user-changes).

### Q3 — The names

- **(a) Recommended:** the element `mx-scroll-field`; `min`, `max`, `step`, `value`, `name`, `disabled` and `error` as in the slider; `mode="scroll|input"` as in the time picker; `loop` for a list that repeats; and `mindigits="2"` to draw 7 as 07.
- **(b) The same with `digits` for `mindigits`.** Shorter, but it reads as the exact number of digits, and 123 has three.

**Answer, 2026-12-22: (a)** and final.

### Q4 — How high is a field when the page doesn't say?

- **(a) Recommended: 120px,** which shows the value and a part of its two neighbours. All of Material's pictures of pages draw this, and Google lowered its Android version from 200 to 120 in November. The web's token still says 200, so this is an exception to your rule that the token applies.
- **(b) 200px, the token.** It shows two neighbours on each side, the outer ones in part, and takes more of a phone's screen.

The prototype has both, so you can also answer after you try it.

**Answer, 2026-12-22: (a)** and final, before the prototype. His reason is that the spec prevails, so this isn't an exception to his rule on the token, and option (a) above was wrong to call it one: `container.min-height` is a token of the web's set too, and it is the one that the page's _Measurements_ and its redline describe. P1 doesn't offer 200px as a choice.

### Q5 — Which decimal separator does a field draw?

- **(a) Recommended: the language's, 2,7 on a German page,** by the rule that you gave the pickers: the nearest `lang`, else the browser's. It extends their exception to your rule that a component reads nothing outside itself. The form submits `2.7` in every language.
- **(b) Always a point,** as the slider's indicator does. Nothing outside is read, and a German user sees a number in a form that their language doesn't use.

In both, the user can type a point or a comma.

**Answer, 2026-12-22: (a)** and final. One more reason: a page can replace the text that the slider draws, through `valuetext`. The scroll field draws the neighbouring numbers itself, so a page couldn't correct them.

### Q6 — What kind of component is the time picker now?

Your list of five kinds decides which element is the box and where the focus goes, and a component that fits none comes to you. With the scroll field, `mx-time-picker` is made of other components, but it also has the AM and PM buttons of its own, and its own box, because it names the group.

- **(a) Recommended: widen the kind _composite_,** which is the split button's today: its host may be the box when it carries a role, and it may have native controls of its own beside the components.
- **(b) A sixth kind** for components like this one. The split button's kind stays exact, and the list grows for one component. The date pickers may be the second.

**Answer, 2026-12-22: (a)** and final, with an order of the questions that he approved, and a check of the existing components that he asked for. [`repo:RD-226`](../decisions/RD-226.md) records the decision and the check. No component changes its kind, but the FAB menu would have, so the rule has one condition more than he read: a component whose focus stops include the page's own elements is no composite.
