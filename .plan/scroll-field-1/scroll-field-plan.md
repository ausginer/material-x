# `mx-scroll-field` — plan

**Status: decided as [`repo:RD-225`](../decisions/RD-225.md), and complete for production since 2026-12-25, when the owner accepted the prototype as a whole. He has answered all seven [questions](#the-owners-questions): Q1 to Q6 with (a), and Q7, on the wheel, with (b). None is open.** Written by the architect on 2026-12-22, on the coordinator's task for #956, a member of epic #420, on `material-x/scroll-field-1` from `main` at `e7c875747`. Where the decision and this plan differ, the decision governs. Size: large.

**What comes next, since 2026-12-25:** the owner accepted P1 ([his evaluation](prototype-p1.md#the-owners-evaluation)), and `RD-225` has what it settled. He then chose the wheel's second variant in the story _Wheel_, and [What (b) is in production](#what-b-is-in-production) says where production differs from it. An implementer does [the work](#work). **Production starts after** units 1 to 7 of the owner's review (#900), the bottom sheets (#682) and the FAB menu (#883), and before the time pickers (#939), which are built on it. **The spring at the end of a list (#1129) is the browser's,** and no unit builds one.

**Amended 2026-12-28 by the architect, on the feature proof:** [its four findings](#the-feature-proofs-findings) are accepted and answered, with the implementer's list. The rows S23 to S27 are new, and S8, S11 and S14 are stricter.

**Amended 2026-12-28 again by the architect, on the recheck:** [its findings](#the-rechecks-findings) are accepted, two rules answer them, and [_When the rechecks end_](#when-the-rechecks-end) says what the next recheck can still hold the unit for. The rows S28 and S29 are new, and S23, S25 and S27 are stricter.

**Amended 2026-12-29 by the architect, on the second recheck:** [its five findings](#the-second-rechecks-findings) are answered. The owner chose (c) for `recheck-2-1` that day, and [its list](#the-implementers-list-for-c) comes next. The row S30 is new. S19 says 35 components, and said 37.

**Amended 2026-12-26 by the architect:** a page's `enterkeyhint` reaches the text field, by `RD-225` property 7. The row S18 is new. Production waits for nothing more than before.

**Accepted 2026-12-30 by the owner,** after the last recheck, with the pause in a long series of notches as a known limit. An architect who wrote none of the contract accepted the closure of #956 at `90fd0395f`, and [the record](closure-acceptance.md) says what the branch owes after #1270.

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
| Read too | The nearest `lang`, and the host's `enterkeyhint`, `aria-label`, `aria-labelledby`, `aria-describedby` and `aria-valuetext` |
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

## The repair of P1

**Written by the architect on 2026-12-23,** on the coordinator's task, after the owner tried P1 at `5dcd1e317` in Brave on Android and on his desktop. Mx Architect Explainer found the causes' first readings. `RD-225` properties 6 and 11 say what is required.

### What was read

[`probes/repair.ts`](probes/repair.ts), in Playwright's Chromium 158, Firefox 159 and WebKit 27.2: P1 in [`checks/repair-today.txt`](checks/repair-today.txt), and the repaired scrolling in [`checks/repair.txt`](checks/repair.txt). The second is [`probes/repair.html`](probes/repair.html), a page with the scrolling alone, and not the element. The touch is dispatched, and only Chromium can be given one.

- **The pulse:** in the three engines, the number falls from 57px to 45px and grows again, about 250 to 770ms after the input. In the repaired page it grows once.
- **A fling at 2100px/s:** 821px in a plain list without snapping, in 6 of 6. With `y mandatory` it is 291 to 499px. P1 goes 16 to 64px, and 116 to 376px when its numbers grow without a transition, so the growth is a second cause and not the only one ([`checks/repair-cause.txt`](checks/repair-cause.txt), where the plain list is read a second time).
- **The repaired page** goes 840px at 2100px/s and 2336px at 8000px/s. Without going to a number it is 834px and 2359px. It rests on a number each time, with one `change`.
- **No empty place:** at 8000px/s with the processor six times slower, none of 130 drawn frames had an empty middle, with 30 rows drawn on each side.
- **Wheels and trackpads,** in numbers gone:

| Notches | Asked | P1: Chromium, Firefox, WebKit | Repaired: the same |
| --- | --- | --- | --- |
| 40 of 120px, 65ms apart | 92.3 | 88, 80, 53 | 92, 92, 46 |
| 20 of 120px, 165ms apart | 46.2 | 38, 40, 40 | 46, 46, 38 |
| 12 of 120px, 315ms apart | 27.7 | 24, 24, 24 | 16, 29, 22 |
| 70 of 3px, 16ms apart | 4 | 4, 70, 36 | 4, 4, 4 |
| 104 of 2px, 60ms apart | 4 | 0, 104, 104 | 4, 4, 4 |
| 26 of 8px, 120ms apart | 4 | 0, 26, 26 | 4, 4, 4 |
| 6 of 20px, 700ms apart | 2.3 | 0, 6, 6 | 6, 6, 6 |

WebKit loses way with fast notches also without any of this, as P1's report says.

- **Going to the nearest number at every `scrollend` fails.** It is right after a finger. After a wheel it took back each small step: the rows of 3, 2 and 8px above went none in Chromium, and 40 notches of 120px at 16ms apart went 28 (the same file).
- **Not read:** a phone, an iPhone, a real Safari, a real trackpad, and reduced motion.

### The task

**For an implementer, on `proto/scroll-field-1`.** It is a prototype still, and what P1 didn't owe isn't owed here.

1. **The scrolling hook does what `RD-225` properties 6 and 11 say.** It still knows rows and no numbers (property 16), and its interface to the element stays unless a property needs more.
2. **The recommended structure** is that of `probes/repair.html`: the scroll container is as long as the list, each row has its own place in it, and the elements are given to the rows around the middle as it scrolls. A row keeps its element while it can be seen. **Two things that the page leaves out are needed:**
   - A list can be longer than an engine lets a container be, and one with `loop` has a middle to return to. The field may move its position when it rests, and then each number that can be seen keeps its element.
   - A key or a page's write that goes farther than the drawn rows still shows only the last part of the way, as in P1. The number in the middle doesn't shrink at the start of it.

   Another structure is fine if it gives the same properties.

3. **The stories:** **How Far A Fling Goes** no longer compares numbers of rows. It has one field with a long list and one with `loop`, and prints how many numbers each movement went. What sets a number of rows from outside is removed.
4. **The witnesses,** as probes with their output in `checks/`:

| # | Witness | On `5dcd1e317` |
| --- | --- | --- |
| R1 | On each frame from the input until a second after the rest, the size of the number in the middle, after a wheel, ArrowDown, a press and a fling, and at a wheel past the 30th row. The number grows once and never shrinks while it is chosen | Fails after a wheel and a key |
| R2 | Flings at 1000, 2100, 3000 and 8000px/s, several of each, in **Weight** and in a loop. The way after the release is within one row of the same field's without the last step to a number. The field rests with a number in its middle | Fails |
| R3 | Drawn frames of a fling at 8000px/s with a slow processor. None has an empty middle | Not known |
| R4 | The wheels of the table above. The three slow ones of 3, 2 and 8px go 4 numbers, and each single notch goes one at least | Fails |
| R5 | A finger that rests 700ms between two numbers, and one that stops a fling. The field doesn't move until it leaves | The first holds by P1's report. The second isn't known |
| R6 | One `change` for each movement above, after the number is in the middle, and no `input` without another number. With reduced motion the field is on its number at once | Not known |

And **all of `probes/p1.ts` again** in the three engines, because the scrolling is new: the ends, the long list, the exact numbers, the 40 notches, the hidden and the moved field, and the stand-in for the time picker.

5. **The report:** its status, the readings that changed, the size, _On a phone_ with the way that the owner used, and _What to try_ without the number of rows.

**The implementer stops and returns to the architect if** a drawn frame has an empty middle, a fling can't go its way with a number that grows, the hook has to know a number, or a reading of `p1.ts` that held no longer does. The 12 notches at 315ms are no reason to stop: report them.

**What the owner then tries,** on his phone first: a soft and a hard fling, the short last step to the number, a finger that stops a fling, and slow notches of his mouse. After that he goes on with the other stories. He has no number of rows to choose.

**The time pickers' prototype (#939) has the same snapping.** It gets this with the element when it is built on it, and isn't repaired by itself.

## The last step after a wheel

**The owner's doubt, 2026-12-25:** the wheel seems to have a little less inertia than he expects. He isn't sure of it, and doesn't ask for a change.

### The wheel in the three engines

[`probes/wheel.ts`](probes/wheel.ts), output in [`checks/wheel.txt`](checks/wheel.txt), in Playwright's Chromium 158, Firefox 159 and WebKit 27.2 on Linux, with notches of a real X server's wheel, once each. It compares P1 with plain lists of 52px rows without our code. One notch is 120px in Chromium, 126px in Firefox and 62px in WebKit.

| One notch | Asked, in rows | A plain list | A list that the browser snaps | P1 |
| --- | --: | --- | --- | --- |
| Chromium | 2.31 | 2.31 after 183ms | **3** after 354ms, in one movement | 2.31 after 191ms, still for about 250ms, then **back** to 2, after 472ms |
| Firefox | 2.42 | 2.42 after 209ms | 2 after 566ms, in one movement | 2.42 after 208ms, still for about 240ms, then back to 2, after 887ms |
| WebKit | 1.19 | 1.19 after 64ms | 1 after 68ms, in one movement | 1.19 after 68ms, still for about 210ms, then back to 1, after 277ms |

- **P1 loses no way of a notch that comes while it rests.** Until its first stop it goes as far as a plain list, and as fast. [A notch during the last step](#a-notch-during-the-last-step) can lose its way in Firefox.
- **The last step is what differs.** The browsers' own snapping has one movement without a stop. P1 stops between two numbers, waits, and then moves again, and where the nearest number is behind it moves against the wheel. 8 quick notches in Chromium went 18.46 rows and then back to 18, and the browser's snapping went on to 19.
- **The engines don't agree on the direction.** Chromium went on to the next number, and Firefox and WebKit stopped at the one before.
- **What a system gives:** a mouse's notched wheel has no momentum, and a trackpad goes on after the fingers leave, because the system goes on sending wheel events ([Chromium's announcement of `momentum`](https://groups.google.com/a/chromium.org/g/blink-dev/c/GEdIlHNm7mM), [a note on macOS](https://lists.apple.com/archives/cocoa-dev/2018/Jun/msg00043.html)). So the glide of a notch is the browser's smooth scrolling alone, about 65 to 210ms here, and P1 has it.
- **A trackpad's falling deltas,** imitated with Playwright's wheel, went 8.02 rows in a plain list and 8 in P1. The browsers' own snapping went 8 in Chromium, 47 in Firefox and 24 in WebKit, which is one more reason against it.
- **The slow notches are a part of it.** 12 notches at 500ms apart, each with its step back, went 24 rows of 27.7 in Chromium and 12 of 14.3 in WebKit.

**Two variants of P1 were tried,** each by lines that the probe replaces on their way to the browser:

- **Forward, after the same wait:** no step back. In Chromium one notch rests at 3 and 8 quick ones at 19, as with its own snapping. The stop of about 250ms stays.
- **Forward, as soon as the scroll ends:** in Firefox and WebKit it is one movement. In Chromium nothing changes, because the stop stays. In Firefox, 12 notches at 315ms apart went 14 rows of 29, because a notch that comes during the last step loses its way. So it isn't ready to try.

**Not read:** the owner's browser and mouse, a real trackpad, macOS, Windows, a wheel with fine steps, and whether the stop or the step back is what he feels.

### A notch during the last step

In Firefox, P1 can lose the second of two notches about 440 to 450ms apart: the field goes 3 numbers in all, and not 5. The implementer found it. [`probes/second-notch.ts`](probes/second-notch.ts) reads it with P1 as it is and with two changes ([output](checks/second-notch.txt)), in runs of 8 at 440ms and 8 at 450ms:

| Firefox                                                          |    Lost |
| ---------------------------------------------------------------- | ------: |
| P1                                                               | 3 of 16 |
| With the two rules of [the jump back](#the-jump-back-in-firefox) | 3 of 16 |
| With these, and without the field's instant scroll at a wheel    | 0 of 16 |

- **The cause is P1's own stop.** A wheel that comes during the last step makes the field scroll at once to where it is, to end its own way. In each lost run that scroll came 19 to 32ms after the step had begun, and Firefox dropped the glide of the notch with it.
- **The two rules don't mend it,** because they act when the scroll position leaves the way, and the stop comes before that.
- **Without that stop, the wheel takes over by itself.** Chromium and WebKit rest on the same numbers with it and without it, except that the few runs in Chromium near the border between 4 and 5 numbers go either way in each variant.

**Production ends the last step at a wheel without a scroll of its own that drops the glide.** `RD-225` property 6 says so, and row S16 has it. A finger still stops the field. A trackpad's small steps during the last step were read [later](#steps-that-the-browser-doesnt-glide).

### The decision

**The owner chose (b) on 2026-12-25,** after he tried both. Before that, P1's last step was to stay unless he chose the other one, for this reason: the probe says what differs, and not which is better: going on costs precision, because one notch then goes 3 numbers in Chromium and Firefox, where it goes 2 today, and 2 in WebKit, where it goes 1. That is a matter of feel, so it was his, as [Q7](#the-owners-questions).

### What (b) is in production

`RD-225` property 6 has the rules, and row S17 their witnesses. The story's (b) is the start. It was inexact in three points, which [`probes/going-on.ts`](probes/going-on.ts) read again with changes to P1's script ([output](checks/going-on.txt)). _Glide_ is a real X server's wheel. _Jump_ is a wheel that the browser doesn't scroll smoothly, which Playwright's headless wheel gives in Chromium and Firefox.

|  | P1's (b) | With the changes |
| --- | --- | --- |
| Firefox, glide, 8 quick notches, 8 times: the longest pause | 83 to 100ms in 4 of 8 | 51ms at most |
| Chromium and Firefox, jump, 40 notches 65ms apart, 92.3 rows asked | 120 | 93 |
| The same, 20 notches 165ms apart, 46.2 asked | 60 | 47 |
| Chromium, glide, 20 notches 165ms apart: the way back | 25px in one run | none in 3 |
| One notch, and two 250 to 440ms apart, glide: Chromium and Firefox | 3 and 6 | 3 and 6 |

1. **The pause in Firefox goes.** P1 waits for the glide to slow down, and else for 50ms without a scroll. Firefox can end a glide without a slow step, and then the 50ms could be seen. Production takes the end of the scroll as a sign too, where the notch had a glide.
2. **Quick notches are rounded once.** Without a glide, P1 went on after each notch at once and rounded each up. Production goes on at once only after a glide, and else stands still for 200ms, in which the notches add up. That is one time in place of P1's two, so the 50ms go.
3. **The `change` events stay.** 12 notches 500ms apart gave 2 to 12 in Chromium from run to run, with and without the changes, because the field rests about 270ms after a notch and the 200ms then end just before the next one. Each has the right number. A longer time would delay every `change`, and the 200ms are also the time of the other rules.

**Two traps that the readings showed,** which the implementer can solve in another way:

- The field's own way also ends slowly. When a notch comes during it, that end must not be taken for the end of the notch's glide. Without that distinction, one run of 20 notches in Chromium went 82px back and 50 numbers.
- [A notch during the last step](#a-notch-during-the-last-step) is lost in Firefox if the field scrolls to stop its own way.

**In WebKit the glide is about 65ms,** so notches that are farther apart than the glide and the last step are rounded each: 20 at 165ms apart went 40 for 23.8. That is what slow notches do in each engine, and he chose it with them.

**Not read:** a real mouse, a real trackpad, macOS and Windows.

### After production's readings

Added 2026-12-28, on [production's report](production.md) at `e55fe3f6b`, whose two open readings are the way back in Chromium and one pause of 63ms in Firefox. [`probes/way-back-control.ts`](probes/way-back-control.ts) counts every scroll that a script asks for, and puts a plain scroll container without a script beside the field, under the same load ([output](checks/production-way-back-control.txt)). _Changed_ is production with the two conditions below, which the probe writes into the served script.

| Chromium, a real wheel, a busy machine | As it is | Changed | Plain container |
| --- | --- | --- | --- |
| 20 notches 165ms apart: series that went back | 7 of 190 | 0 of 130 | 0 of 60 |
| The same: series that stopped for more than 100ms after the last notch | 6 of 130 | 1 of 130 | not read |
| One notch: runs that stopped for more than 100ms | 8 of 450 | 0 of 210 | 0 of 90 |

In the middle column, 50 of the 130 series had the first condition alone.

1. **The end of the field's own way is taken for the end of a notch's glide.** The first of the plan's two traps above, by another way: the code keeps the slow steps of its own way apart from a glide's, and not its `scrollend`. The field then scrolls on at once while the browser has a glide to make, the next notch comes during that way too, and so on. A normal series has one scroll of the field's own, and each that went back has 4 to 9. **The condition that was tried:** a `scrollend` counts for a notch only within a row of the place that the notches asked for.
2. **A glide whose last step is large has no sign.** When the frames are late, the glide reaches its place with a step of 10px or more, which isn't slow, and Chromium sent no `scrollend` before the 200ms were over. So the field stood still for them. **The condition that was tried:** a glide that has reached its place is over, however large its last step was.
3. **One stop of 239ms stays,** in 1 of 80 series with both conditions. The browser's glide ended on the sum of the notches alone, and the field had added its own roundings and waited for a place further on. That was inferred from the trace, and [_The rare stop_](#the-rare-stop) has read it since. It goes forward and is rare, so it is a known limit of `RD-225`.
4. **Firefox has no defect here.** The longest of 40 runs of 8 quick notches is 57ms, and the median is 41ms. The plain container's are 40ms and 32ms. P1's defect began at 83ms.

**Not read:** why Chromium draws the position behind the last one when a notch comes during a smooth scroll of a script. Whether it can still do so once, without the chain of point 1, is open: the changed field had such a notch in 11 series and none went back.

**The implementer owes,** and designs the code:

- the repair of points 1 and 2, with the rows and mutations of S17;
- the row of S10 with `mx-text-field`, in place of the one with a native field, which passes without the change in core;
- the report's paragraphs on Chromium's way back and on Firefox's pause, brought up to date.

### Steps that the browser doesn't glide

Added 2026-12-28, on production at `858ed3117`, for the way back of 3px in the [report](production.md). [`probes/step-in-own-way.ts`](probes/step-in-own-way.ts) uses Playwright's wheel ([output](checks/production-step-in-own-way.txt)). Its steps are pixel-precise, and Chromium scrolls them at once and still glides a script's smooth scroll, also in a window. _Trial_ is the field that ends its own way with an instant scroll to where it is, at the first scroll event that leaps by a whole notch.

| Chromium, series of 20 notches 165 to 200ms apart | As it is | Trial |
| --- | --- | --- |
| Precise steps, headless: series that went back | 38 of 88, at once by at most 100px | 0 of 88 |
| Precise steps, in a window | 24 of 40, at once by at most 3px | not read |
| A real wheel, smooth scrolling turned off, 165 to 240ms apart | 0 of 49 | not needed |

- **The cause.** The field sets out for its number after its 200ms, and the next step comes just then. Chromium leaps by the step and goes on with the field's way too: for one frame, or to its end. In a plain container with one smooth scroll of a script, the step was lost in each of 48 runs.
- **Firefox went back in no series,** as it is and with the trial.
- **Every run rested on the right number,** as it is and with the trial. What is wrong is what the user sees, and the value that a page reads on the way.
- **Each notch that ends a way is rounded by itself,** so a series can go up to 60 numbers for the 46 that it asks. That is the known limit of slow notches.
- **A trackpad's small steps lose nothing.** 12 steps of 10px during the field's own way rested on the right number in each run. When they turn back, the browser first goes on with that way, by up to 37px. This closes what [_A notch during the last step_](#a-notch-during-the-last-step) didn't read.

**Which devices give such steps wasn't read.** A trackpad does, but hardly one step of a row or more by itself. A mouse on macOS may. The repair is one scroll, so it doesn't wait for that reading.

**The implementer owes** the repair, with the row and the mutation of S17, and designs the code. After it, `probes/way-back-control.ts` and `probes/second-notch.ts` still give what they give now, because a scroll of the field's own takes the glide away in Firefox. A step back can come in one scroll event with the field's own way, and is then shorter than a whole notch.

### The rare stop

Added 2026-12-28, on production at `c5d69e37d`, for the last open point of the [report](production.md). The variant `asked` of [`probes/way-back-control.ts`](probes/way-back-control.ts) notes in the field's script what the notches asked for when its 200ms are over ([output](checks/production-rare-stop.txt)).

- **Read:** 1 of 360 series of 20 notches 165ms apart stopped, for 248ms, and none went back. With the report's 1 of 400, that is 2 of 760. In that series the notches had asked for 5580 by the field's count, and Chromium's glide had ended at 5520, which is the sum of the 20 notches alone. The turn had begun during the field's own way, on a number that the field had rounded up. So the glide ended 60px before the place asked for, and a row is 52px.
- **Inferred, for the stops in the report's outputs:** they fit the same cause. Where the glide ended less than a row before the place, its last step was larger than 6px, so it gave no sign either.
- **The result is right.** The field went on to 5616, the first number that isn't before 5580. That is one number more than an undisturbed series goes, by the known limit of notches that are each rounded up.

**It stays a known limit,** and `RD-225` has the reason under _Rejected_. Nobody owes code for it. **It is a defect again if** a reading has a stop after a single notch, a field that goes back, or a wrong number at the end. S17 has the first two.

### The task, a later step in the prototype

**Done at `584f50f03`** ([the story and its readings](prototype-p1.md#the-story-wheel)).

**For an implementer, on `proto/scroll-field-1`,** before production starts. It held nothing. Its properties of (b) are the prototype's, and production's are in `RD-225`.

1. **A story _Wheel_ with two fields side by side,** (a) as it is and (b) below, with the same list and the lines that **How Far A Fling Goes** prints. Whatever chooses the variant is the prototype's alone, and no attribute.
2. **(b) has these properties:**
   - After notches that each move a row or more, the field goes on to the next number in the wheel's direction, and never back. It doesn't stop between the notch's glide and the last step.
   - A notch that comes during the last step loses no way: it goes on from the number that the field was going to.
   - Small steps, as a trackpad gives, add up and end as in (a).
   - One movement still gives one `change`, and a finger, a key and a press are as in (a).
3. **The readings of `probes/wheel.ts` again,** with (b) in place of its two variants, and R4 and R6 of [the repair](#the-task) for both fields.

**The implementer stops and returns to the architect if** an engine needs its own path for (b), or (b) needs the wheel's default prevented.

## The jump back in Firefox

**The owner's finding, 2026-12-25:** in Firefox on his Android phone, in **Weight** inside Storybook's interface, he scrolls up with a finger, and as the field reaches 30.0 it jumps to 41.0. Not every time.

### The cause

[`probes/firefox-finger.ts`](probes/firefox-finger.ts) gives Playwright's Firefox 159 on Linux native touch points ([output](checks/firefox-finger.txt)), and [`probes/interrupted.ts`](probes/interrupted.ts) does the same to the field without a finger, in the three engines ([output](checks/interrupted.txt)). At `d94d466f1`:

1. A second flick lands while the first fling is fast. **Firefox stops the fling and doesn't give the page the touch:** a `scrollend` comes, and no `touchstart`. Its source drops such a touch on purpose (`SetDuringFastFling` in `InputBlockState` and `InputQueue`).
2. The field takes the `scrollend` for the end and starts its way to the nearest number, such as 41.0. From then on it doesn't take the value from the scrolling.
3. The second flick scrolls on to 30.0. The numbers are drawn, and the value stays 41.0.
4. 200ms after the rest, the field finds itself off its number and puts itself back at once.

- **It is in every run where a later flick landed in a fast fling,** at 150 to 700ms from the one before, and in no run of one fling, also with the page busy for up to 1200ms. A flick that landed in a slow fling reached the page, and that run was right. So the load isn't the cause. Whether his movement was one fling or several quick ones isn't known, and the cause doesn't depend on it.
- **It isn't Firefox's alone in the code.** A scroll that goes on without an event of a finger or a wheel gives 30.0 and then 41.0 in the three engines. Chromium gives the page every touch, so a finger doesn't reach it there.
- **It is in the design too:** `RD-225` said that the field goes to its number as soon as the scrolling ends after a finger, and didn't say what happens when the scrolling goes on against the field's own way.

### What was tried

In a copy of the prototype, in Firefox with the finger:

| Tried | Result |
| --- | --- |
| The field gives up its way when the scroll position leaves it | No jump back. In 1 of 6 runs, and with a wait after such a scroll in 3 of 12, the second flick died after a few rows, because the field's step began just as the finger landed |
| The same, and no step at once after a scroll that stops faster than 1px per ms | All 14 runs of two and three flicks reach 30.0 with one `change`, as they do in 12 of 12 without any step of the field. One fling ends as before |

With the second, the slow notches, the finger that rests, the growth of a number and reduced motion read as before in Chromium (R1, R4, R5 and R6). R4 was read before the speed was added. R2 was read for two of its four speeds, and the rest ran out of the probe's time. **Not read:** a phone with the correction.

**The prototype isn't repaired for this.** Production builds `RD-225` property 6, with row S16.

## The feature proof's findings

Added 2026-12-28 by an architect who didn't write this plan, on the coordinator's task, on the [feature proof](../reviews/scroll-field-1/feature-proof-claude.md) at `d027aed9d`. **All four findings are accepted, with their tiers.** Nothing is argued away, and one part of `proof-1`, (d), gets a narrower property. `RD-225` properties 6 and 11 have the required properties.

**A trial shows that they can be met together.** [`probes/proof-repair.ts`](probes/proof-repair.ts) writes a few lines into the built script and reads it beside the script as it is, with a real X server's wheel in Chromium and Firefox and Playwright's in WebKit. As it is, the field has each defect that the review reports ([Chromium](checks/proof-repair-as-it-is-chromium.txt), [Firefox](checks/proof-repair-as-it-is-firefox.txt), [WebKit](checks/proof-repair-as-it-is-webkit.txt)). With the trial it has none ([Chromium](checks/proof-repair-trial-chromium.txt), [Firefox](checks/proof-repair-trial-firefox.txt), [WebKit](checks/proof-repair-trial-webkit.txt)). The page's own zoom wasn't read again, and step 5 of [the list](#the-implementers-list) has it. The trial is a reading and no code to copy: the implementer designs the code.

### proof-1: a zoom

**Accepted.** A user makes a zoom of 80% with two keys, and the field then draws nothing in one engine. `repo:RD-265` doesn't bear on it: the field registers no custom property, and its two causes are others ([readings](checks/zoom-signals-chromium.txt), also of [Firefox](checks/zoom-signals-firefox.txt) and [WebKit](checks/zoom-signals-webkit.txt)).

- **(a) The height of a row is read with an error, and multiplied by up to 20,000.** WebKit's `offsetHeight` is 51 or 53 at 12 of 251 factors, where the sheet's 52px are drawn. An unrounded height isn't better: a box is up to 0.03px lower than 52px in each engine, which is 131px at the row 5000. Exact at each of the 251 factors, in the three engines: the computed `translate` of a row, divided by its place, and the scroll container's height without its own box, divided by the rows. The trial rounds the computed height, because the sheet asks for whole pixels.
- **(b) Firefox alone moves the scroll position when a CSS `zoom` changes.** It keeps the position in pixels that the zoom doesn't multiply, so `scrollTop` goes from 2080 to 1040 at `zoom: 2`. A `scroll` event comes only where the end of the list cuts the position. Chromium and WebKit keep `scrollTop`. What tells the page: `currentCSSZoom`, and a `ResizeObserver` with `device-pixel-content-box`. WebKit has neither and needs neither, so `repo:RD-20` allows both: where one is missing, nothing has to replace it.
  - **A trap:** the field's 200ms can end between the change and the observer's call. A first form of the trial lost the value so in 6 of 12 changes ([output](checks/zoom-change-timer-firefox.txt)). So the field compares the zoom before it reads the position for a choice, in each path, and not in the observer alone.
  - **A second one:** a transition changes the zoom by less than the observer sees in one step, and at the row 10,000 of a list with `loop` that is many rows. The trial compares again on each frame until the zoom stands still.
- **(c) `transform` counts for a press.** The same reading repairs both, and a dialog that scales as it opens is an ordinary case. [`probes/press-place.ts`](probes/press-place.ts) has a simpler way than a ratio: the event's target is the row that is drawn under the pointer, at each zoom, scale, turn and skew that was read, in the three engines ([Chromium](checks/press-place-chromium.txt), [Firefox](checks/press-place-firefox.txt), [WebKit](checks/press-place-webkit.txt)). Outside the container only the side has to be known. The event's `offsetY` gives it under a `transform`, and not under a `zoom`.
- **(d) A notch under a CSS `zoom` gets a narrower property:** it goes forward, to at most one number more than the first that isn't before the place that the browser goes to, and may stand still for 200ms on the way. **Given up:** the exact number, and the movement without a stop. Each case still ends on a number that the user sees, with the value and the events of it. **Why:** a page can't know the place beforehand. At `zoom: 0.5` and a `deltaY` of 120, Chromium scrolls a container by 120px with a real wheel and by 240px with Playwright's. WebKit doesn't tell its zoom. Today Firefox goes 5 numbers at `zoom: 2` for the 2.4 that it scrolls, and that is repaired: Firefox multiplies its `deltaY` by the zoom, so the division by `currentCSSZoom` gives the way of its scroll. A `transform` changes none of this: a container goes as far with it as without.

### proof-2: a wheel by which the browser doesn't scroll the field

**Accepted, and a simpler rule removes the case for a field at rest.** After it has stood still for 200ms, the field goes on from the place that the browser has scrolled to, and not from the sum of the events' `deltaY`. Where nothing scrolled, there is nothing to go on from. The sum stays what tells the end of a glide.

- **After a notch that came during the field's own way, the sum still counts.** The first form of the trial left it out there too, and in Firefox 9 of 60 series of 20 notches ended two numbers short, because Firefox had dropped the glide of one ([output](checks/proof-repair-series.txt)). It is S16's lost notch. With the sum there, none of 120 series ended short.
- **So a wheel during the field's own way needs more.** Today it ends that way in the code at once. A prevented one then goes on to its sum, and has the numbers on the way chosen again: `input 41, change 41, input 40, input 41, input 44, change 44` after one ArrowDown in Firefox. Whether an event was prevented is known only after its other listeners, so at the next scroll event and not in the field's own listener. The trial then gives the field its way back.
- **Shift:** the trial takes no such wheel as a notch, as with the control key. Chromium and Firefox scroll sideways, so the field stays. Where an engine scrolls down, as Playwright's WebKit on Linux, the field follows as after any other scroll, to the nearest number. Safari on macOS wasn't read. macOS is said to turn such a wheel sideways by itself.
- **Not a defect, read and right:** a page that is scrolled by the wheel until the field comes under the pointer. Chromium and Firefox go on scrolling the page, and send the field no wheel. WebKit goes on to scroll the field, as it does a plain container.
- **What a person sees of it without a zoom:** no difference at a single notch, at two notches 250ms and 440ms apart, at 8 quick ones, at a turn back and at small steps, by the two sets of readings. 20 notches 165ms apart end on the same numbers, 87 or 88 in Chromium and 89 or 90 in Firefox, and none goes back.

### proof-3: a field that gets disabled

**Accepted.** The two questions, decided:

- **It rests on the number that it has,** which is the one of the last `input`. That is the number that the page read when it locked, and that `value` gives. The number is in the middle at once.
- **The `change` still fires,** once, for that number. The review calls it an event from a control that no longer takes part in the form. But without it, a page that saves at `change` would hold another number than the field shows. A field that is hidden during a movement fires it too. Of the native ranges that are disabled during a drag, Chromium's and Firefox's fire `change` at the release of the pointer, and WebKit's doesn't.
- **It comes after the listeners of the `input`** in which the page disabled the field, so no listener gets `change` before its `input`.

### proof-4: the four mutations

**Accepted.** The code is right, and each gets a row or a stricter one: S14, S8, S6 and S11 below.

### The reviewer's other questions

- **The rare stop stays a known limit,** in Firefox too, and `RD-225` has the new counts. It grows with the load: with four browsers at work at once, the field as it is stopped in 13 of 120 series in Chromium and 21 of 120 in Firefox. The trial had 4 and 10 of 60 beside 6 and 14, so the repair doesn't make it more frequent. The reason holds: a sign for a glide that ends early looks the same as the end of the field's own way, and the wrong one made the field go back. The three signs of a new defect are as before.
- **`RD-225` names Chromium's loss of a page's write that meets a notch.** The field and the page agree there, because the events tell the page the number. The documentation of the component doesn't name it: a page can't act on it.
- **The suggestion for `scroll-field.mdx`,** that a height which cuts a number shows that there are more, is taken: one sentence under _Width and height_.

### The implementer's list

On `material-x/scroll-field-1`, in this order:

1. **Merge `main`,** which was at `d9f161b2d` when this was written, and resolve the ten files:
   - `main`'s text of #1180 is the newer one for everything that isn't this unit's. On top of it stay `RD-262`'s rule, the pages that are components because they have a category, and `components/scroll-fields` in _Selection_. `categories.ts` is then this branch's text.
   - The three decisions keep `main`'s text, with the notes on `RD-262` and the status sentences of this branch.
   - The counts are 37. The side sheets (#1164) are in `main` since the review, as an available component. They add none to the 37.
   - `git diff origin/main` then shows this unit's changes alone, and none in `src/slider/`.
   - **Run again:** the site's three files of rows, and the suites that list elements, because `main` has a new one: `axe`, `traits-baseline`, `forwarded-slots`, `reduced-motion` and `core/hidden`.
2. **`proof-1` to `proof-3`,** by `RD-225` properties 6 and 11, with S23 to S27.
3. **`proof-4`,** with S6, S8, S11 and S14.
4. **The mutations** for the new and the stricter rows, in Chromium, with their output. S23's two and the second selection of S6 show only in another engine, so run those there. The report's sentence on the mutations and its record name S14's.
5. **The probes of the wheel again,** because the scrolling changes: `proof-repair.ts` with 60 series of 20 notches in Firefox ends on no number below 89. `way-back-control.ts`, `second-notch.ts`, `step-in-own-way.ts` and `going-on.ts` have the results of S16 and S17, and `firefox-finger.ts` S16's. `proof-repair.ts` with `as-it-is` on the new build gives what the trial gives here, and the review's `probes/zoom.ts` has each number in the middle and no event, at the page's zoom too.
6. **`scroll-field.mdx`:** under _Value and events_, that a field which is disabled during a movement stays on its number and still fires `change`. Under _Width and height_, the sentence above.
7. **The status** of `RD-225`'s amendment, and the report. No visual row is expected to change. If one does, the pull request gets `record-baselines` again.

**Stop and return to the architect if** the field needs an engine's name for one of these, a reading of S16 or S17 that held no longer does, or a zoom in a transition can't end with the number in the middle.

**Not read:** a real Safari and the steps of its page zoom, a phone, a pinch, a real trackpad, macOS and Windows.

## The recheck's findings

Added 2026-12-28 by the unit's architect, on the [recheck](../reviews/scroll-field-1/recheck-claude.md) of `52271849e`. **`recheck-1` to `recheck-4` are accepted, with their tiers.** `RD-225` property 6 has the required properties, in its fifth amendment.

**A trial meets the first three.** [`probes/recheck-repair.ts`](probes/recheck-repair.ts) is the reviewer's `recheck-traces.ts` with changes to the built script and more rows. [Chromium](checks/recheck-repair-chromium.txt) and [Firefox](checks/recheck-repair-firefox.txt) have a real X server's wheel, and [WebKit](checks/recheck-repair-webkit.txt) has Playwright's. The final trial is `strict,ratio,least,less`. It is a reading and no code to copy.

### The cause

**Two causes give the first three findings, and each gets one rule.**

1. **The field puts a number in the middle, and the browser goes on with an older scroll.** In Chromium, a script's scroll doesn't end a wheel's glide. The field takes the rest of it for the user's. So the cases are every act that places a number, met by a glide, and not the zoom alone:

   | During a notch's glide, in Chromium | As it is | Trial |
   | --- | --- | --- |
   | A CSS zoom of 0.8 or 1.5, 30 to 120ms after the notch | up to 1667 numbers away, in most of the review's runs | 5000 to 5002, on the number that was reached, in 24 of 24 |
   | The page's zoom, 60 or 120ms after the notch | 4548 and 4402, by the keys | 5000 to 5002, by the keys and by Control and the wheel. In the third run of each three the notch reached neither the field nor the plain container |
   | A page that writes another zoom in each `input`, 4 notches | from 2202 to 7949 | 5001 or 5002, in 18 of 18 |
   | A key 20 or 80ms after such a zoom | up to 1666 numbers away in 3 of 6, and wrong `input` events in the other 3 | 5001 or 5002, in 20 of 20 |
   | A page's write of 500, 30 or 60ms after the notch | 501 or 502, in 6 of 6 | 500 with no event for it, in 10 of 10 |
   | A page that writes the next even number in each `input`, 4 notches, which ask for 9.2 rows from 40 | 58 to 68 | 46 or 48 |

   **The rule:** the field holds a number that it has put there itself, until it has stood still for 200ms or the user does something new. The guard of a disabled field is the same rule, and becomes one with it.

2. **The field calculates how far the browser will go, from an event that doesn't say it.** Under a CSS `zoom` the engines differ in what `deltaY` means, and after a listener has read `deltaMode` Firefox gives lines. **The rule:** such an amount is the least that the browser can scroll. It may not end the glide early, and after the 200ms the browser's place counts.

   | Notches under a zoom of 0.5 | Plain container | As it is | Trial |
   | --- | --- | --- | --- |
   | Chromium, two, 420 to 500ms apart | 44.6 | 48 | 46 |
   | Chromium, three, 440ms apart | 46.9 | 53, and 44px back | 49, and at most 4px back, in 8 runs |
   | Firefox, two, 300 to 500ms apart | 45.1 | 46 | 46, and 45 in 1 of 18 runs |

   With lines in Firefox, one notch rests on 43 in 8 of 8, as with pixels, and doesn't go back.

**Without a zoom, three notches 440ms apart are as before** in the three engines, 49 and never back. The longer series of S16 and S17 weren't read with the trial.

### The findings

- **`recheck-1`: both are repaired.** The page's zoom gets no limit. A field compares `devicePixelRatio` beside `currentCSSZoom`. A window that goes to another screen changes it too, and ends a movement on its number, which is harmless.
- **`recheck-2`: repaired, by a narrower property.** Given up under a CSS `zoom`: going on without a stop, also where Firefox does it today, and the exact number, which can be one more or one less. Each case ends on a number that the user sees, with its value and events. **Why:** Chromium scrolls 120px for a `deltaY` of 120 by a real wheel and 240px by Playwright's, so no calculation is right for both.
- **`recheck-3`: repaired.** It is the same rule, so it costs one condition.
- **`recheck-4`: the rows are owed,** and [the table](#the-rows-of-recheck-4) says which. The other two parts, which the review found without an effect, go: without them, transitions of 400ms and 3s and the disabling read the same in the three engines.
- **Firefox's prevented notch:** the limit in `RD-225` has what was read, and no cause. The reviewer's times, still at 1,200ms and no longer at 1,700ms, fit a time after which Firefox takes a notch for a new series. That is inferred. The behavior stays: the browser scrolls, and the field follows.
- **The pause of 217 to 252ms is a known limit,** and `RD-225` names it. The field ends on the right number, only a page that prevents a part of the notches has it, and a repair would have to guess whether the browser scrolls by a prevented notch.

### The rows of recheck-4

A suite's wheel has no glide in two engines. **So a script scrolls the container in the glide's place,** as in S16: smoothly, by three rows, begun just before the act.

| What can be taken out today | The row that is owed |
| --- | --- |
| The comparison of the zoom at a scroll event | S23: the zoom changes, at once and in a transition, while such a scroll is under way |
| The comparison at a key and a press | S23: the change, and in the same task ArrowDown, and a press |
| The observer's `device-pixel-content-box` | S23: with `loop` and at rest, on a page where the content box of the container keeps its size. The probe's page is one |
| The guard of a disabled field, and its scroll back | S28, with a disabling |
| The release of the finger | S27: a finger that stays down for 600ms after the disabling. `change` comes within 200ms and before the finger leaves |

### Can this approach close the class

**Yes, as far as an engine tells the page what happens, and that has an end.** The field follows the browser's scroll in one case alone: after an act of the user, until the field places a number. What can go wrong is an act that meets a state. Both lists are short:

- **States:** at rest, in a glide, in the 200ms, on the field's own way, and holding.
- **Acts:** a notch, a small step, a finger, a key, a press, an adjustment, a page's write, a disabling, a CSS zoom, the page's zoom, and a field that is hidden and shown.

The rounds before this one each found some of these 55 pairs. So the next one reads all of them, and not what someone thinks of. **What stays open is what an engine doesn't tell:** the zoom in WebKit, a finger in a fast fling in Firefox, and what a prevented notch does. These are known limits.

**The other approach is that the field takes the wheel itself.** `RD-225` has it under _Rejected_. It ends the wheel's part of the class and changes how the wheel feels, which is the owner's choice.

### When the rechecks end

**One more recheck, and it is the last one before the owner.** It reads the fifth amendment, S23, S25, S27, S28 and S29 with their mutations, [the probe of the pairs](#the-implementers-list-after-the-recheck), and the merge of `main`.

**A finding holds the unit only if a pair ends wrongly:**

- the number in the middle isn't the value;
- the value is one that neither the user's act nor the page asked for, by more than the known limits say;
- an event is missing, or one fires for something that the user didn't do;
- or without a zoom, something that S1 to S22 have is worse than before.

**Everything else is no reason for a round:** a stop, a number more or less under a zoom, a value that goes back for a moment on the way and ends right, or a page that does two of the acts at once. The reviewer proposes a known limit for it, and the architect adds it to `RD-225`.

**Two pairs are decided already:** holding after a page's write, and a notch or a small step, in Chromium and Firefox. The field can end up to 2 numbers farther from the written number than the notch goes alone, and up to 1 farther than the step does, by the known limit in `RD-225`, and that isn't a finding ([Chromium](checks/pairs-chromium.txt), [Firefox](checks/pairs-firefox.txt)). They are findings if the field goes back, ends farther away than the rest of the earlier notches explains, or shows a number that isn't the value.

**Five pairs in WebKit are decided too,** all with a CSS `zoom`. WebKit doesn't tell the zoom, so nothing holds there, and the known limit in `RD-225` covers them.

- **In each run** ([output](checks/pairs-webkit.txt)): a change of the zoom in the 200ms between two numbers, and a notch while the field would hold after a change. The movement or the notch goes its ordinary way.
- **By the time of the change:** a change during a glide. The field stays on the number that it has reached, or goes on to the number that the notch asked for ([output](checks/recheck-repair-webkit.txt)).
- **Not seen in a verified run, and possible for the same reason:** a second change, and a small step, while the field would hold after a change.

They are findings if the field ends on a number that this doesn't explain, or if the value, the number in the middle and the events don't agree.

**If that recheck has a finding that holds the unit, nobody repairs it first.** The unit goes to the owner with the finding and this question:

> A browser moved the field in a way that we don't handle: _the case, and what the user gets_. What do you prefer?
>
> - **(a)** The field ships with this as a known limit, and an issue is opened.
> - **(b)** The field makes the wheel's whole way itself. No browser's scroll can then surprise it after a wheel. The wheel no longer feels as your system's does, and you would try it in a prototype first.
> - **(c)** One more repair and recheck.

The architect recommends one of them for the case at hand. **If it has none, the unit goes to the owner for his acceptance,** with the known limits and no question.

### The implementer's list after the recheck

On `material-x/scroll-field-1`, in this order:

1. **Merge `main`.** `packages/site/tests/rows/roadmap.node.test.ts` conflicts. #1235 changes the number of the site's components in that file too, so count them after the merge and don't take a side's number. If #1235 merges later, merge `main` again.
2. **The two rules,** by `RD-225` property 6. The guard of a disabled field, the division of `deltaY` by the zoom, the comparison of the zoom on each frame and the check for a disabled field at the end of the 200ms go. The row _should go on at once under a zoom that the event is multiplied by_ goes with the division.
3. **The rows** S23, S25, S27, S28 and S29, with their mutations in the engine where each shows.
4. **A probe of the 55 pairs,** with a real wheel in Chromium and Firefox, Playwright's in WebKit, and dispatched touches in Chromium. It prints for each pair the value, the number in the middle and the events, and marks the ones that end wrongly by the list above. A pair that an engine can't be given is named and not left out.
5. **The probes of the wheel again,** with the results of S16 and S17: `proof-repair.ts` with 60 series in Firefox, `way-back-control.ts`, `second-notch.ts`, `step-in-own-way.ts`, `going-on.ts` and `firefox-finger.ts`. A script of S16 that scrolls within 200ms after the field is drawn is now held, so it waits first.
6. **The texts:** the cause of Firefox's prevented notch in `production.md` and in the comment on `dropPrevented`, the status of `RD-225`'s fifth amendment, and the report.

**Stop and return to the architect if** a pair ends wrongly and neither rule covers it, a reading of S16 or S17 that held no longer does, or the hold keeps a finger or a key of the user's from its effect.

**Not read:** Firefox's page zoom, because neither the keys nor Control and the wheel changed it under the X server. Also a real Safari, a phone, a real trackpad, macOS and Windows, and most of the 55 pairs.

## The second recheck's findings

Added 2026-12-29 by an architect who didn't write this plan, on the coordinator's task, on the [second recheck](../reviews/scroll-field-1/recheck-2-claude.md) of `0bb5762b1`. **`recheck-2-1` to `recheck-2-5` are accepted, with their tiers.** `recheck-2-1` holds the unit, so it went to the owner by [_When the rechecks end_](#when-the-rechecks-end). **He chose (c) on 2026-12-29,** the recommended one, relayed by the coordinator, and `RD-225` has it.

### recheck-2-1: a finger that goes on after a page's write

**What should happen:** when the page changes the number, or the highest number, while a user drags the field, the field goes on from the page's number and keeps following the finger. The user doesn't have to lift it. A finger that only rests on the field changes nothing.

**Why this and not the hold.** A finger that moves is an act of the user at each moment, and the page's write doesn't end it. The hold is there for a scroll that nobody makes any more, such as the glide of a wheel. Property 6 already ends it at _"a new act of the user"_, and the code counts only a finger that comes down as one. So this narrows the rule of the fifth amendment and doesn't take it back.

**The question for the owner:**

> When a page changes the field's number, or its highest number, while you drag the field with a finger, the field stands still until you lift the finger or rest it for 200ms. A page that keeps the number at 42 or below does that: you drag past 42 and back down, and the field stays on 42. The cause is our own code and not a browser. What do you prefer?
>
> - **(a)** The field ships with this as a known limit, and an issue is opened.
> - **(b)** The field makes the wheel's whole way itself. The wheel no longer feels as your system's does, and you would try it in a prototype first.
> - **(c)** One more repair and recheck. **Recommended.**

|  | What it gives | What it costs |
| --- | --- | --- |
| (a) | The unit is ready for acceptance now, once #1206 is merged and `verify` passes | On a phone, a field whose page corrects its number or its list in `input` stops under the finger. A page avoids that only when it corrects at `change` |
| (b) | Nothing for this case: a finger isn't a wheel | A prototype, his evaluation, new code for the wheel in three engines, and a full review. The glide of his system and the momentum of a trackpad are given up |
| (c) | The finger is followed again | One condition in `useScrolling.ts`, one row with three mutations, and one recheck of these alone |

**Why (c).** The defect came with the repairs, a finger is the field's main way of use, and the trial of the repair is one listener that changes nothing for a wheel, a key or a press. (a) would ship something worse than the field had before the repairs, to save the smallest of them.

**The repair doesn't bring back what the earlier rounds repaired.** Three trials were read at `20ec0fcae` by [`probes/finger-trial.ts`](probes/finger-trial.ts) and [`probes/finger-after-write.ts`](probes/finger-after-write.ts), in [Chromium](checks/finger-after-write-chromium.txt) and with a native finger in [Firefox](checks/finger-after-write-firefox.txt). They are readings and no code to copy.

- **`move`, the one recommended:** a page's write holds the field also under a finger, and the finger's next move ends that.
- **`finger`:** a page's write doesn't hold the field under a finger at all. It is as small, and it loses a repair: when a notch still glides as the finger comes down, a written 500 became 501 or 502 in 3 of 5 runs.
- **`offset`:** as `finger`, and the finger keeps the part of a row that it has gone past the number. The page's number is then not in the middle during the drag, and it needs more code.

| From 40, 5 rows up, 3 runs a case and engine | Before the hold | Now | `move`, Chromium | `move`, Firefox |
| --- | --- | --- | --- | --- |
| No page | 45 | 45 | 45 | 45 |
| 42 or below, and then back by 8 | 34 | 42 | 34 | 34 |
| `max` is set to 45 at 42 | 45 | 42 | 45 | 45 |
| The same, and then back by 8 | 37 | 42 | 37 | 37 |
| Another `max` each time | 48 | 41 | 47 | 46 or 47 |
| The next even number | 56, once 54 | 42 | 54, and [54 or 56](#after-the-last-repair) in more runs | 50 to 54 |

| What the earlier rounds repaired, in Chromium, 5 runs each | Now | `move` |
| --- | --- | --- |
| A notch glides, a finger comes down, the page writes 500, the finger rests | 500, no `input` | 500, no `input` |
| The same, and the finger goes on by 3 rows | 500 | 503, with its `change` |
| A finger rests or has dragged, the page writes 500, the finger lifts | 500, no `input` | 500, no `input` |
| A finger flings, and the page writes 500 after it left | 500, no `input` | 500, no `input` |
| The page changes the CSS zoom at 42 under a finger that goes on | 42, with its `change` | 42, with its `change` |
| The page disables the field at 42 under a finger that goes on | 42, with its `change` | 42, with its `change` |

**The other pairs with a finger end right with `move`,** 8 of 8 in Chromium. Of the field's four files of behavior, one row of a fling failed once in Chromium, by 1px, and its file passed twice after that. In Firefox the row of `recheck-2-4` failed, as it does without the trial. In WebKit two rows of the wheel failed and passed in the next run, and no finger is in them ([output](checks/finger-after-write-suites.txt)). The probes of the wheel weren't run again, because the trial has no code for a wheel.

**What stays with (c).** `RD-225` has the first as a known limit:

- When a page changes the number or the list in each `input`, the number is in the middle again each time, so the next one comes after half a row. The field then goes farther than the finger, as it did before the hold.
- When the page writes after the finger has left, the fling ends on the page's number. That is property 6. When it changes only the list, the fling ends too, and #1271 has that.
- When a page changes the zoom under a finger, the field stays on its number until the finger lifts or rests for 200ms, as property 6 says.

**Not read:** a real phone, where a browser can send a page the finger's moves less often while the field scrolls, and a finger in WebKit, which nothing here can give.

### The implementer's list for (c)

The owner chose (c) on 2026-12-29, and `RD-225` property 6 has the property. On `material-x/scroll-field-1`, in this order:

1. **Merge `main`.**
2. **The repair,** in `useScrolling.ts`. A page's write still holds the field, also under a finger that is down. The finger's next move ends that hold. It doesn't end the hold after a change of the zoom, nor the one of a disabled field.
3. **The row S30** of the [table](#required-properties-and-their-witnesses), with its mutations.
4. **The probes,** on the final build and without a trial: `finger-after-write.ts` in Chromium, and the reviewer's `recheck-2.ts` with `corrected: a finger` and `recheck-2-firefox-finger.ts`. They give what `move` gives in the tables above. `pairs.ts` with `finger` marks none.
5. **The suites:** the field's files in the three engines, one engine at a time.
6. **The texts:** the status of `RD-225`'s second amendment of 2026-12-29. `production.md` loses _"A finger that is already down is held too"_ and gets the repair.

**Stop and return to the architect if** the finger's moves come too seldom in an engine for the numbers of the tables, or the repair needs more than the hold's own condition.

**The recheck after it is the last.** It reads the change since `20ec0fcae`, S30 with its mutations and the probes of step 4. It holds the unit only if a finger that meets a page's write ends wrongly by the list of [_When the rechecks end_](#when-the-rechecks-end), beyond the limits above, or if something else is worse than at `20ec0fcae`. Whatever it finds, the unit then goes to the owner.

### The other findings

- **`recheck-2-2`: a known limit.** `RD-225` now names a key and a press beside the notch and the step. It is Chromium's, it is right again 40ms after the write, and it is better than before the hold, where each run was wrong at 0ms. The value, the number and the events agree.
- **`recheck-2-3`: a finding of its own,** #1271, and no known limit: a page that saves at `change` misses the user's number, and can't know it. It isn't part of (c), because it was there before the repairs and has another cause: the code treats a change of the list as a new number of the page's.
- **`recheck-2-4`: a finding of its own,** #1272, for both the numbers and the row. The row is right, because it shows the defect, so it stays as it is. Until the repair, a failure of that row in Firefox with 49 to 52 in place of 48 is that finding and not a defect of the unit that met it.
- **`recheck-2-5`: the three texts are corrected.** `RD-225` says that the division stays for a zoom above 1, and by how much the position can go back. S19 has 35. Point 2 of [the list after the recheck](#the-implementers-list-after-the-recheck) said that the division goes, and that part no longer holds.
- **The implementer's two differences are right,** by the recheck's readings.
- **35 components, and not 37.** `RD-262` property 2 said 37, and is amended. It counted Navigation drawer and Segmented buttons, which `repo:RD-272` took off the site: 34 entries of the copy's _Components_ page have a page, and Scroll fields is the 35th. The site's rows already say 35.

### After the last repair

Added 2026-12-29 by the architect, on two notes of the implementer's [report](production.md#the-repair-after-the-second-recheck) of (c), at `799e396e2`. **Neither is a defect of the field, and neither holds the unit.** The last recheck reads what [the list for (c)](#the-implementers-list-for-c) says, with these two answers.

- **54 and 56 are both right** for a page that writes the next even number, from 40 and with a drag of 5 rows. The number is in the middle again at each write, so the next one takes 26px, half a row. The probes' finger moves by 5px, so each number takes 30px, and the drag has room for 7 or 8 of them: 54 or 56. What decides whether the eighth comes wasn't read. With moves of 1px it is 58, and with moves of 26px 52 or 54 ([output](checks/even-drag.txt), [probe](probes/even-drag.ts)). The table's 54 was of 3 runs. Before the hold it was 56 and once 54, so the repair gives back what there was. The known limit of `RD-225` now says what the number depends on, and 50 to 58.
- **The row of the fling compares two flings, and Chromium doesn't repeat one exactly** on a busy machine. Of two plain containers, the second ended on another row than the first in 3 of 20 runs, as often as the field did, and the field went to the nearest number from where the browser had left it in each of the 20 ([output](checks/fling-pairs.txt), [probe](probes/fling-pairs.ts)). So the row is unsound and the field is right. It is #1277, a finding of its own. The row passed in the six finished `chromium` jobs of #1205 that were read, so its repair needn't come before the merge. Until then, a failure of that row alone by one or two numbers is that finding.

### The last recheck's findings

Added 2026-12-30 by the architect, on the [last recheck](../reviews/scroll-field-1/recheck-3-claude.md) of `a0fdd9d38`, on the coordinator's task. **Both findings are accepted, with their tiers, and neither holds the unit.** By [_When the rechecks end_](#when-the-rechecks-end) nothing more is repaired in it, and it goes to the owner for his acceptance without a question.

- **`recheck-3-1`: a finding of its own,** #1291, and no known limit. The field moves by itself under a finger after the page has disabled it and enabled it again. The known limits are mostly what a browser does or what a repair would cost too much for, and this is neither: `setDisabled` forgets the finger, and a trial of one line kept the field still under it with one `change` at the end, in 5 of 5 runs ([output](checks/enabled-finger.txt), [probe](probes/enabled-finger.ts)). A known limit would also take back a sentence of property 6. The mutation that survived is a witness of the issue. Property 11 of `RD-225` now says that such a drag is one movement.
- **`recheck-3-2`: a finding of its own,** #1292, and no line in #1277, whose test, cause and repair are others. The row starts its clock after the field's own, so a machine that is late between the two takes time from its reading ([output](checks/rest-clock.txt), [probe](probes/rest-clock.ts)). The row is unsound and the field is right. Until the repair, a failure of that row alone is that finding when it read less than 195ms, or more than one `change`, on a busy machine.

## Required properties and their witnesses

**Fixed on 2026-12-25,** after P1. Rows name no engine. S15 and S17 have the owner's answer to Q7.

| # | Property (`RD-225`) | Witness |
| --- | --- | --- |
| S1 | **The value** (2, 3). The defaults, a number between two values, one outside the list, a `max` that no step reaches, and `value`, `min`, `max` and `step` set in different orders. With steps of 0.1, each value equals the number that its text gives. The attribute is followed until a user's change or a write, and again after a form reset | A browser row per case. It fails if a value is a sum of steps |
| S2 | **The ends and `loop`** (2, 6). At the first value, nothing is drawn above it, and a wheel, a key and a press there change nothing and don't scroll the page. The scroll container's `overscroll-behavior-y` is `contain`. Dragged and flung past each end with dispatched touches, the field keeps the end's value with one `change`, rests with it in the middle, and doesn't scroll the page. With `loop`, the last value is followed by the first by a wheel and by a key, also in a list of two | Browser rows with real input. The `contain` fails with `none` |
| S3 | **The field is right when it is drawn** (6). Created and changed in a closed dialog, in a closed popover and under `hidden`, it shows its value in the middle | A browser row per case. It fails without the placing at the first box |
| S4 | **How a number is drawn** (4). `mindigits`, 2.0 between 1.9 and 2.1, and the separator of the field's own `lang` against its parent's, of the nearest ancestor's across a shadow root, and of the browser's without any `lang` | A browser row |
| S5 | **The mode** (5). A write changes it and keeps the value. `focus()` after it, in the same task, focuses the new control. No act of the user writes the attribute | Browser rows with real input |
| S6 | **Typing** (7). A list from 1 to 12, one from 50 to 250, one in steps of 10, a decimal with a comma and with a point, and a negative number: the refused character, the value while the text is only a start, and the text after the focus leaves. A field in `input` that gets the focus from `showModal()`, after it was in the dialog, has its whole number selected, and a digit replaces it | Browser rows with real keys. The last fails without the second selection |
| S7 | **Keyboard** (8). Each key of property 8 in both kinds of list and both directions of text. Enter and Space open the typing, and Enter and the loss of focus end it. Escape ends it with the value from before it, also inside an open modal dialog, which stays open and closes on the next Escape. In `input`, the first Escape closes the dialog | Browser rows with real keys |
| S8 | **The accessible control** (9). One slider with its value and bounds, then one text field. Its name from each source and in their order, its description and its value's text. An element that `aria-labelledby` names, and that the page adds after the field, names the control when it gets the focus | Browser rows, and the tree for the roles. The last fails without the update at focus |
| S9 | **The events** (11). A wheel, a key, a press, an adjustment and typed digits fire `input` with the new value and then `change`. 40 notches of a wheel at most 150ms apart fire one `change`, which comes at least 200ms after the last scroll. After a key and a press, `change` comes in the same task as `input`. A page's write, the first drawing, and a field that is hidden and shown fire neither | Browser rows with real input. It fails if `change` is `scrollend` alone, and if a key's `change` waits for the scrolling. The row of the 40 notches is unsound on a busy machine (#1292) |
| S10 | **The form** (10). The submitted text with `mindigits` and in a language with a comma, a disabled fieldset, the reset, the restored value and one entered before the script. With `mode="input"`, a reported validation message points at the text field. In a form without a submit button, Enter in an `mx-text-field` submits beside a scrolled field and not beside one in `input` (`RD-264`) | Browser rows, and the suites that list form controls |
| S11 | **The size** (12). The height from `container.min-height`, also as the least height that a page can give. The three widths, each also in a font whose digits are narrower than the token, where the width is the token's, a longer number, and the same width at each value of a list. A height and a width of the page's. The values above and below take a press in 48px | Spec rows and a browser row. They fail with each least width removed |
| S12 | **The looks.** Each token in the eight states of the page, and the error | Spec rows |
| S13 | **Reduced motion and forced colors.** The field's own scrolling and the growth of the value take no time. The field has an edge, and the typed one in `Highlight` (`repo:RD-123`, `repo:RD-148`) | Browser and spec rows, and the suites that list elements |
| S14 | **A number is drawn by one element** (6). The size and the place of the number in the middle on each frame, from the input until a second after the rest, by a wheel, a key and a press, and after a page's write | Browser rows with real input. It fails if the rows are written again around the value, so they check that the number begins smaller than it ends, and not only that it never shrinks |
| S15 | **The way of a movement** (6, 11). A fling goes within one row of a scroll container without snapping, past the rows that are drawn at its start. Small steps of a wheel add up, a single small one goes one number, and each movement ends with a number in the middle and one `change` | Browser rows with real input, the fling with dispatched touches. It fails with `scroll-snap-type`, and if the field goes to its number at each `scrollend`. The row's comparison of two flings is unsound on a busy machine (#1277) |
| S16 | **The user's scrolling wins** (6). While the field is on its way to a number, its scroll container scrolls on to the end of the list with no event of a finger or a wheel, once smoothly and once at once. The field rests on the end's value, with one `change`, and doesn't return. After a scroll that stops between two numbers in one leap, the field's step begins 200ms later and not at once, and after a fling that runs out it begins at once. A notch of a wheel that comes just after the last step began goes its whole way | Browser rows, where a script scrolls the container. The first fails at `d94d466f1` with 41.0 in place of 30.0. The report also has `probes/firefox-finger.ts`, because no suite can give Firefox a finger: two and three flicks end where the scrolling ends. It has `probes/second-notch.ts` too, because a suite's wheel has no glide in Firefox: with the last step of Q7, no run of two notches 350 to 460ms apart rests on fewer numbers than two single notches go |
| S17 | **The last step after a notch** (6). A notch of more than a row, up and down, ends on the first number that isn't before the place that it asked for, and no frame goes against the wheel. 40 such notches at most 65ms apart end on the first number that isn't before their sum, with one `change`. A small step after a notch ends the movement as in S15. A finger, a key and a press after a notch do what they do without it. At the last value of a list, a notch ends on that value | Browser rows with real input. It fails if each notch is rounded, as in P1's (b): 120 numbers in place of 93. The report also has `probes/going-on.ts`, because a suite's wheel can have no glide. With a real wheel, 8 runs of 8 quick notches have no pause above 67ms after the last notch. By `probes/way-back-control.ts`, none of 80 series of 20 notches 165ms apart goes back, and none of 200 single notches stops for more than 100ms. **Two more browser rows,** in which a script gives the wheel's event, the scroll positions and the `scrollend`: a `scrollend` a row or more before the place that the notch asked for makes no scroll of the field's own, and a glide whose last step to that place is 10px goes on at once and not after 200ms. **One more:** a leap of a whole notch during the field's own way ends that way at the place that it reached, and the field makes no smooth scroll in the 200ms after it. By `probes/step-in-own-way.ts`, none of 56 series goes back in Chromium |
| S18 | **What the Enter key shows** (7). The native text field has the host's `enterkeyhint` after it is set and after a change, and none after its removal or without one, in `scroll` and in `input`. `enterKeyHint` set on the host is the text field's. The hint stays through a change of `mode`. The manifest lists the attribute with its seven keywords and its description | A browser row and a Node row. It fails without the transfer, with the name left out of `observedAttributes`, and without the `@attr` line |
| S19 | **A component of the site** (`RD-262` 1 and 2). `/components/` and the map have 35 components, with Scroll fields between Radio button and Sliders in _Selection_, available, with `<mx-scroll-field>` on its tile. Its page exists, is between its neighbors, and links to _Selection/Scroll field_ in Storybook. `/spec/components/scroll-fields/` has the stamp _Selection_ and the fact _Available_ with a link. All buttons has none of these | The site's rows, extended. They fail with the components from the _Components_ page alone, and with every page under `components/` as a component, which gives All buttons a tile |
| S20 | **Nothing is missed** (`RD-262` 3). The build fails and names an address in the table that the copy has nowhere, and one that the copy has outside `components/`. The pages under `components/` that are no component are All buttons alone | The site's rows, extended. They fail with the check removed, and with the category of Scroll fields removed |
| S21 | **Before the upgrade** (`repo:RD-143` 3). `/components/` and `/components/scroll-fields/` draw each field before its upgrade as after it, with scripts disabled and with the definitions held back, at 599px and 1280px. **Each field has its number in its middle** (`RD-225` 6), in every section of the page, in both states and after its upgrade. So does a field that was prerendered without a box | The site's row _CG1: no jump, no flash, no runtime_ of `components.node.test.ts`, with one path more. That isn't CG1 of `RD-258`'s plan. A row of its own reads the number, because the comparison passes on two empty fields. The element's own rows have the field without a box. They fail with the element's rule removed, and if the rows of numbers wait for a box |
| S22 | **The published package** (`RD-225` 6). No built script or sheet reads a private custom property under its name in the sources, so the published field draws its numbers | A Node row over the package's built files, and S21's row on the built site. Both fail with `var(--_row-height)` inside a longer string of a script |
| S23 | **A zoom changes nothing** (6). In a list from 0 to 10000 and in one with `loop`, under a CSS `zoom` of 0.55, 0.75, 0.8 and 1.5 that is there before the field, and that comes while it is drawn, at once and in a transition: the number is in the middle to a pixel, the value is the same, and no event is fired. So too when the 200ms after a key end before the browser has told the field of the new zoom, when the zoom changes while the container scrolls smoothly, when a key or a press comes in the same task as the change, and at rest where the container's content box keeps its size | Browser rows. They fail with `offsetHeight` as the row's height, without the placing after a change of the zoom, and without each comparison of [_The rows of recheck-4_](#the-rows-of-recheck-4), in the engine where it shows. The page's zoom is in the report, by the review's `probes/zoom.ts`, because a suite can't set it |
| S24 | **A press under a zoom and a `transform`** (6). Under `zoom` 0.5 and 2, `scale` 0.5 and 2, a turn of 180° and `zoom: 0.5` with `scale(3)`: a press on the next number goes to it, and one in the target outside the container to the outermost number on that side | Browser rows with real input. They fail with the pointer's distance in the window's pixels |
| S25 | **A notch under a CSS `zoom`** (6). Under 0.5, 0.8 and 2, beside a plain scroll container under the same zoom: one notch rests within one number of the first that isn't before the container's place. So do two and three notches that come during the field's own way, in an engine that tells its zoom. An event in lines, given by a script with a scroll of 120px, ends as one in pixels does, and doesn't go back | Browser rows with real input. The one at 0.5 fails at `d027aed9d` with 47 in place of 45, where the engine scrolls 240px at once. The report has the two and three notches by `probes/recheck-repair.ts` with a real wheel, without its trials |
| S26 | **A wheel by which the browser doesn't scroll** (6). A notch and a step of 3px that the page prevents, on the field and on an ancestor: the value stays and no event is fired. After ArrowDown, a prevented notch on the field's way adds no event. With Shift, at rest and after ArrowDown, the field moves if a plain scroll container beside it does, and else stays without an event | Browser rows with real input. They fail with the place that the events ask for after the 200ms, and the second without the way given back |
| S27 | **Disabled during a movement** (11). The field, and a `<fieldset>` around it, disabled in the first `input` of three notches, of a key and of a finger that goes on: the value and the number in the middle stay those of that `input`, no `input` follows, and one `change` comes, after a listener that was added later has had the `input`. A finger that stays down for 600ms after it doesn't hold the `change` back | Browser rows with real input, the finger with dispatched touches. They fail without the stop, and with a stop that takes the `change` away |
| S28 | **The field holds a number that it has put there itself** (6). The container scrolls smoothly by three rows, and during that the page writes a value, the zoom changes, or the field is disabled: the number and the value stay, no `input` follows, and no event is fired for the scroll. After a change of the zoom and a disabling, an `input` from before still gets its `change`. After the write, a notch isn't held: it goes its whole way at least, and at once. A value that the page corrects in each `input` ends on a corrected value. The cases with a change of the zoom hold where the engine tells the page its zoom. | Browser rows, where a script scrolls the container. They fail without the hold, and the notch's fails if a new act doesn't end it |
| S29 | **An act after a change of the zoom** (6). Within the hold, ArrowDown and a press choose their number, which is in the middle at once, and a notch changes nothing. After 200ms of standing still, a notch goes its way The cases with a change of the zoom hold where the engine tells the page its zoom. | Browser rows. The key's fails with a smooth scroll in place of the placing. With a real wheel, the report has the pairs of the probe |
| S30 | **A finger that goes on after a page's write** (6). From 40, while the finger is down: **(a)** the page keeps the value at 42 or below, and the finger goes up by 5 rows and back by 8: 34, with one `change`. **(b)** The page sets `max` to 45 at 42, and the finger goes up by 5 rows: 45, with one `change`. **(c)** The finger rests, the page writes 500, and the container is scrolled by one row without the finger: 500 is in the middle, with no `input`. The finger then goes up by 2 rows: 502, with one `change`. **(d)** The page changes the CSS zoom at 42 while the finger goes on by 3 rows: 42, with one `change`, where the engine tells the page its zoom | Browser rows with dispatched touches. (a) and (b) fail at `20ec0fcae`, as the probes read. Not run yet, and due: the end of (c) fails there too, its first part fails when a write doesn't hold the field under a finger at all, and (d) fails when the finger's move ends the hold after a zoom too. S27 has the disabled field |

**Mutations for the implementer's report:** the hint's transfer left out (S18), the placing at the first box removed (S3), `change` fired from each `scrollend` (S9), the value calculated by adding steps (S1), `overscroll-behavior` removed (S2), the prevented default of Escape removed (S7), the refusal by the range of numbers alone (S6), each of the two rules of S16, the wait without a glide (S17), each of the two conditions of [_After production's readings_](#after-productions-readings) (S17), the end of the field's own way at a leap (S17), the old count of the hook's hosts (S10), the rows drawn again around the value (S14), the update of the names at focus (S8), the second selection (S6), each least width (S11), and those that S23 to S29 name.

**Visual rows,** drafted: the three sizes; the first value of a list; the typed field; a disabled field in both modes; an error; keyboard focus in both modes; a high field; forced colors. The pull request opens with `record-baselines`.

## Work

On `material-x/scroll-field-1`, which first merges `proto/scroll-field-1` with P1's code and records, and then `main` with the units that production waits for. P1's code is the start and owes what its report lists as [missing](prototype-p1.md#missing). Then:

1. `src/scroll-field/`: the element, its template and styles, and its hooks in `hooks/`. **The rows are `<div>` elements,** at the owner's wish. A row is a box and a drawing, hidden from assistive technology. `<i>` means text in another voice, and needs a style that takes its slant away. P1 has `<i>`, and no reading depends on it. **The last step after a wheel is [(b) of Q7](#what-b-is-in-production) in every field.** The prototype's switch between (a) and (b) goes, and so does the story that compares them. The probes of the wheel then read a story of the element. The scrolling hook moves to a shared place when the second element (#957) uses it, and not before.
2. `files.json`, `react.ts` and the exports through the usual build.
3. The rows, the visual rows, and the suites that list elements.
4. **`scroll-field.mdx`:** when to use a slider, a text field or a time picker instead; the page's button and its two lines of code; several fields with labels; the unit in the name or in `aria-valuetext`; `error` with the page's message; long lists and `step`; the width and the height; what `enterkeyhint` does, and that it changes how the key looks and not what Enter does, in the words of `text-field.mdx`; and the known limits. The attribute has no accessor and no type of its own. The field's entry on the site leaves the attribute out of its variants, as the text fields' entry does.
5. `architecture.md`: the controlled principle's paragraph names the scroll field, or the rule that replaces its list covers it ([the check](#who-owns-what-the-user-changes)). The category _Native control_ and the list of components name it too. `RD-125`'s list of exceptions gets the read of the nearest `lang` (Q5). The kind _composite_ isn't this unit's: `repo:RD-226` has a documentation unit of its own.
6. **The site's part,** by [_The scroll field on the site_](#the-scroll-field-on-the-site).
7. A report here, and the status sentences of `RD-225`, `RD-262`, `RD-264` and `RD-258`'s second amendment once the pull request has its number.

**The implementer stops and returns to the architect if** a list that ends can't rest on its last value in an engine, one movement can't be told from two, an engine closes the dialog on a prevented Escape, the scrolling hook needs to know a number, the time picker's stand-in needs something of the field's shadow tree, the field can't draw its number in the middle before the script in one of the engines, or doing so needs the site to know the element.

## The scroll field on the site

Decided 2026-12-27, and recorded here on 2026-12-28. [`repo:RD-262`](../decisions/RD-262.md) has the decision, and [`repo:RD-258`](../decisions/RD-258.md) the category. In #956's pull request, with the element. The branch has #1180 at `b63ece60c` by a merge, and #956's pull request merges after #1180:

1. **The component:** `RD-262` property 1's rule, `components/scroll-fields` in `categories.ts` and in `icons.ts`, and `mx-scroll-field` in `elements.ts`.
2. **The content entry** `content/scroll-fields.ts` (`repo:RD-172` property 12): `mx-scroll-field` as the subject, with a name; `mode` as a control whose default is `scroll`; `enterkeyhint` and `required` left out; the token set `md.comp.scroll-field`; and the accessibility notes. **The preview and the playground have a value that isn't among the first of its list,** because a field at the start of its list hides the defect below. The value that a visitor dials isn't in the code, as with a slider's handle.
3. **The story's title** `Selection/Scroll field`, which production has at `858ed3117`. The build reads every story file in `src/scroll-field/` (`RD-258` property 4).
4. **The site's rows** that say 36 or take the components from the _Components_ page's text: CP1, CP4, RM5 and RM7, SP12's two, and `tests/support/categories.ts`.

### Before the upgrade

**The site draws each element from HTML before its script runs, and the drawing must not change when it does** (`repo:RD-143` property 3). The field's number is in the middle because the script scrolls to it, and HTML holds no scroll position.

**Read** with the prototype's sheet and the rows that its script writes at rest, in a page of its own, in Chromium, Firefox and WebKit ([probe](probes/before-upgrade.ts.txt), [output](checks/before-upgrade.txt)):

| Field                | Before the script | After          |
| -------------------- | ----------------- | -------------- |
| 0 to 100 at 40       | Empty             | 39, **40**, 41 |
| The same with `loop` | Empty             | 39, **40**, 41 |
| 0 to 100 at 0        | **0**, 1          | The same       |

**So the element has to draw its number in the middle without its script.** That belongs to the element and not to the site, and `RD-143` already asks for it, so it needs no decision. It can be done in the element's sheet: with one rule for `:host(:not(:defined))` that places the rows without the scroll position, the numbers were at the same places before and after in the three engines. The implementer chooses the form. **Production has such a rule** at `858ed3117`, with a row that compares the drawing before and after the upgrade.

**Not read:** the element itself in the site's build, the text field of `mode="input"` before the upgrade, and the sizes of a preview in its tile.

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

**Answer, 2026-12-22: (a)** and final. The order is the field's own `lang`, then the nearest ancestor's, then the browser's language, which he named again on 2026-12-25. P1 does this in the three engines ([output](checks/interrupted.txt)). One more reason: a page can replace the text that the slider draws, through `valuetext`. The scroll field draws the neighbouring numbers itself, so a page couldn't correct them.

### Q6 — What kind of component is the time picker now?

Your list of five kinds decides which element is the box and where the focus goes, and a component that fits none comes to you. With the scroll field, `mx-time-picker` is made of other components, but it also has the AM and PM buttons of its own, and its own box, because it names the group.

- **(a) Recommended: widen the kind _composite_,** which is the split button's today: its host may be the box when it carries a role, and it may have native controls of its own beside the components.
- **(b) A sixth kind** for components like this one. The split button's kind stays exact, and the list grows for one component. The date pickers may be the second.

**Answer, 2026-12-22: (a)** and final, with an order of the questions that he approved, and a check of the existing components that he asked for. [`repo:RD-226`](../decisions/RD-226.md) records the decision and the check. No component changes its kind, but the FAB menu would have, so the rule has one condition more than he read: a component whose focus stops include the page's own elements is no composite.

### Q7 — How does the field end after a notch of a mouse's wheel?

You felt a little less inertia than you expect. The field goes as far as a page does with each notch. Then it stops between two numbers for about a quarter of a second, and mostly goes a little back to the nearest one ([readings](#the-wheel-in-the-three-engines)). **You need to answer only after you have felt both side by side,** in the prototype's story **Wheel**, and until then (a) is built.

- **(a) Recommended until you have felt (b): to the nearest number, after a short stop,** as in the prototype that you accepted. One notch goes 2 numbers in Chromium and Firefox, and 1 in WebKit, so a single number is easier to reach.
- **(b) On to the next number, without a stop and never back,** as Chromium's own snapping does. It should feel as if the wheel carries on. One notch then goes 3 numbers in Chromium and Firefox, and 2 in WebKit, whose notch is about half as long. It rests sooner, so slow notches give a page more `change` events: 12 notches 500ms apart gave 9 in Chromium, and 1 in (a). Each has the right number.

**Answer, 2026-12-25: (b),** after he tried the story _Wheel_. His reason is that it is closer to how scrolling with a finger feels. [What (b) is in production](#what-b-is-in-production) settles what the prototype left inexact.
