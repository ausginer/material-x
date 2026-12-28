# The scroll field for production

The implementer's report on `mx-scroll-field` (#956), 2026-12-28, by the [plan](scroll-field-plan.md) and [`repo:RD-225`](../decisions/RD-225.md), on `material-x/scroll-field-1`. The prototype's report is [prototype-p1.md](prototype-p1.md).

**Status: done, with the [site's part](#the-sites-part)** (`repo:RD-262`), on #1180's branch, in #1205. The feature proof is owed, and the visual rows have no baselines yet.

## What is built

| Part | Where |
| --- | --- |
| The element, its value and its form | `packages/material-x/src/scroll-field/scroll-field.ts` |
| The scrolling, which knows no number | `hooks/useScrolling.ts`, and `rows.ts` for the drawn rows |
| The typing | `hooks/useTyping.ts` |
| The keys and an assistive technology's adjustment | `range.ts` |
| The list and the reading of a typed text | `utils.ts` |
| The documentation | `scroll-field.mdx`, the package's `README.md`, and `repo:RD-125`'s seventh exception. The texts for `accessibility.md` and `architecture.md` are [below](#texts-for-the-projects-documents) |
| The rows | `packages/material-x/tests/scroll-field/`, and the suites that list elements |

## What the code decides that the plan doesn't

- **A scrolled field doesn't count as a text field of its form.** `useImplicitSubmission` of `@ydinjs/core` submits a form without a submit button only when the form has one single-line text field. The scroll field is a host of that hook in both modes, so a scrolled one stopped Enter in the page's own text field from submitting. A host whose target is `hidden` no longer counts. This changes core, with a row of its own there.
- **A disabled field's scroll container is `inert`.** With both controls disabled, the shadow root delegated the focus to the scroll container.
- **A prerendered field draws its number before its script** (`repo:RD-143` property 3, `repo:RD-262`). Nothing scrolls the container then, so a rule for `:host(:not(:defined))` moves the rows to the middle by `--_middle`, which the script writes into the serialized root. A row compares what it draws with the field after its upgrade.
- **In forced colors, the numbers are clipped 1px inside the edge.** The backplate that Chromium draws behind a number covered the edge.
- **The token rows name Material's tokens** through `resolveMaterialTokens`, so the registry of token contracts has no entry for the field.
- **The suite of the elements' shapes leaves `lang` out for this field,** because its sample values are no language tags, at which the field throws (`repo:RD-225`, _Known limits_).

## Readings

**Rows.** In Chromium: 176 rows of the field's behavior, 13 of its tokens, the suites that list elements, 24 of core's `useImplicitSubmission`, and the package's 610 Node rows. After the merge of `main` at `afc77c186`, the package's whole `browser` and `spec` projects had 3 failed rows and 11,107 passed: one of the sortable list's state layer and two of the navigation rail's FAB, none of them this unit's. Alone, the two files passed one of two runs. The other failed another row of the state layer, whose opacity was read on its way. After the repair below, the field's two files of behavior passed in Chromium, Firefox and WebKit. The package's whole projects weren't run again. Three rows on the Enter key's hint had failed in WebKit, because Playwright's WebKit on Linux has no `enterKeyHint`. They now read the attribute, and a row of its own reads the property where the engine has it. The visual rows weren't run in this pass. The visual rows have no baselines yet: the pull request's label `record-baselines` proposes them. I looked at an image of each.

**Mutations.** Each one that the plan names, and four more, fails a row of the suite that holds its property ([output](checks/production-mutations.txt)).

**Two notches 350 to 460ms apart** ([output](checks/production-second-notch.txt)): 96 runs in the three engines, and none loses a notch. In Chromium 2 of 8 runs at 350ms went 5 numbers, because the second notch came before the last step of the first and the two were rounded together. The others went 6, or 4 in WebKit.

**Notches of a real wheel** ([output](checks/production-going-on.txt)):

- One notch goes 3 numbers in Chromium and Firefox, and 2 in WebKit.
- 8 runs of 8 quick notches: the longest pause after the last one is 36ms in Chromium, 35ms in WebKit and 63ms in Firefox. **Firefox's pause is no defect,** by the [architect's readings](scroll-field-plan.md#after-productions-readings): row S17's limit is now four frames, 67ms. After the repair the longest is 35, 30 and 53ms ([output](checks/production-repaired.txt)).
- 20 notches 165ms apart went back once, by 74px, in one of 3 runs in Chromium. The next paragraphs have the cause and the repair.

**The way back in Chromium was a defect of the field's code** ([the readings before the repair](checks/production-way-back-control.txt)). When a notch comes during the field's own way, that way ends with a `scrollend`. The field took it for the end of the notch's glide and scrolled on at once, while the browser still had the glide to make. The next notch then came during that way too, and so on. **The stop of about 250ms after a notch was a second defect:** a glide whose last step was larger than 6px gave no sign, and the field waited for its 200ms.

**The repair,** in `useScrolling.ts`:

- The field goes on after a notch only within a row of the place that the notches asked for. Its own way ends a row or more before that place, so that end is no sign.
- A glide that has reached the place is over, however large its last step was.
- A scroll event that moves by a whole notch or more is a leap and no glide. This replaces the count of the scroll events since the last notch. With the second rule, that count would take two quick notches without a glide for a glide, when both scroll events come after both notches, and round them too early. The architect's trial had the count.

| Chromium, a real wheel, a busy machine ([output](checks/production-way-back-repaired.txt)) | Before, at the same time | Repaired |
| --- | --- | --- |
| 20 notches 165ms apart: series that went back | 1 of 50, by 99px | 0 of 130 |
| The same: series that stopped for more than 100ms after the last notch | 2 of 50 | 0 of 130 |
| One notch: runs that stopped for more than 100ms | 0 of 110 | 0 of 310 |

The stop after a single notch didn't show in today's 110 runs of the code before the repair, so today's readings of one notch don't compare the two. The architect read it in 8 of 450, and a browser row holds its cause.

**The two faults that the owner named in the prototype** didn't come back. The rows that hold a number to one growth (S14) pass in the three engines, and the row that compares a fling with a plain scroll container (S15) passes in Chromium, the one engine that takes a dispatched touch. In Firefox the flings of a finger end where the scrolling ends, with one `change` each ([output](checks/production-repaired.txt)). Nobody has tried the repaired field on a phone.

**A way back of 3px in Chromium without a glide.** With smooth scrolling turned off, 20 notches 165ms apart went back by 3px in the one run before the repair and in the one run after it. The cause wasn't read. The plan's readings are of a wheel with a glide, and don't cover it. **Answered 2026-12-28 by the architect:** it is a repair, by `repo:RD-225`'s second amendment of that day. The case is a step that the browser doesn't glide and not the setting, and it can be more than 3px ([readings](scroll-field-plan.md#steps-that-the-browser-doesnt-glide)).

**That repair,** in `useScrolling.ts`: the wheel listener notes whether a turn began on the field's own way, and a leap in such a turn ends that way with an instant scroll to the place that the step reached. The readings ([output](checks/production-step-in-own-way-repaired.txt)):

- `probes/step-in-own-way.ts`, 56 series in Chromium: none goes back.
- `probes/way-back-control.ts`, a real wheel in Chromium: 0 of 400 series of 20 notches and 0 of 200 of one notch go back. One of the 400 stopped for 248ms after the last notch, which the next paragraph is about.
- `probes/second-notch.ts`: no notch is lost in the three engines, 96 runs. Chromium and Firefox go 6 numbers in each, and WebKit 4.
- Without the instant scroll, S17's new row fails.

**Open: a rare stop of about 250ms after 20 notches is still there in Chromium.** The table above has it in 0 of 130 series, which was too few to show it. In alternating runs of today it came in 4 of 320 series without the second repair and in 0 of 320 with it, and once in the 80 series before them, with it. So the second repair doesn't cause it, and these counts are too small to say that it helps. In four of the five the glide ends 44 to 96px before the row that the field then goes to, and in the fifth, 120px. That fits a glide that ends short of the place that the notches asked for, so that the field finds no sign of its end and waits its 200ms. I didn't read the place asked for, so that cause is a guess. **Answered 2026-12-28 by the architect:** the cause is read and is this one, and the stop stays a known limit of `repo:RD-225` ([readings](scroll-field-plan.md#the-rare-stop)).

**Flings of a finger in Firefox** ([output](checks/production-firefox-finger.txt)): one, two and three flings, and one on a busy page, end where the scrolling ends, with one `change` each and no jump back.

**Size,** Brotli, by `just size` before the repair: 7,496 bytes for `scroll-field/scroll-field`, and 64,108 for `complete` with it. After it, `complete` is 64.12 kB. P1 had 6,478 and 60,326, on an older `main`. The growth of `complete` without the field wasn't read.

## The site's part

Scroll fields is in the category _Selection_, with its page, its tile and its place in the coverage map. The site knows nothing of how the element draws.

**The built site showed two defects of the element,** which no row of the package had:

- **In a published build the field drew no number at all,** also after its upgrade. The build renames private custom properties, and in a script only a string that is exactly such a name. `rows.ts` wrote `var(--_row-height)` inside a longer string. The script now writes the place of a number in `--_place`, and the style sheet has the `translate`. A row of `tests/css-properties.node.test.ts` reads the built files of the whole package for the same fault, and finds no other.
- **A field that is prerendered without a box had no numbers before its script,** such as the ones in the page's hidden section of variants. The field now draws its rows without a box, and only the scroll position waits for one.

**Two consequences of the second repair:**

- `value = 'x'` or `NaN` in a script throws a `TypeError` at the assignment also before the field has a box. With a box it threw before too, and a field without one threw later, when it was connected. An attribute `value="x"` doesn't throw. The baseline of the elements' shapes has the change, and now names an error without its message, which each engine words differently.
- 100 fields to their first frame, the median of 15, on a busy machine and from the sources: 573 to 632ms with the repair and 1,145 to 1,315ms without it when a script creates them, and 479 to 591ms against 857 to 1,218ms when they are parsed. Three alternating runs each. I didn't read why it is faster.

**Choices that `repo:RD-262` doesn't have:**

- The build refuses a category whose address has no component page in the copy, also when the address is of a page outside `components/`. **Decided 2026-12-28 by the architect:** `repo:RD-262` property 3 now says so.
- Rows of their own read that each field on the site has its number in the middle. The comparison of S21 passes on two empty fields.
- The row that finds a preview's cut content (CP6) leaves out what lies in a container that the user scrolls, and an empty `div` that paints nothing, such as the field's press target.

**Mutations,** each against rebuilt files where the change is in the element:

| Mutation | Fails |
| --- | --- |
| The components come from the _Components_ page alone (S19) | 5 rows |
| _All buttons_ gets a category (S19) | 2 rows |
| The refusal is removed (S20) | its 2 rows |
| Scroll fields has no category (S20) | 5 rows |
| The rule for a field before its script doesn't move the rows (S21) | 8 rows |
| The rows wait for a box | 4 rows of the site, and the element's own |
| `var()` in the script again | 6 rows of the site, and the one that reads the built files |

**Runs:**

- The package's whole suite in Chromium: 11,726 passed and 2 failed, on `--_place`, which the host didn't declare, and on the baseline above. Both are repaired, and their files pass in the three engines. The whole suite wasn't run again.
- The element's rows pass in Chromium, Firefox and WebKit.
- The site's whole suite ran in Chromium before the last repairs: 1,079 passed and 5 failed, all of them this unit's rows or CP6, and they pass now.
- The site's changed files in the three engines: 1,393 passed and 3 failed. The three are cases of one row of CC4, on the section bar while a page arrives in parts, 2 in Firefox and 1 in WebKit. Alone, all 48 cases of that row in the two engines passed. I didn't read their cause, nor whether they fail without this unit. After the merge of #1180's branch at `4ee302904`, `components.node.test.ts` ran again in the three engines: 743 passed, and none failed.

## The probes

`probes/going-on.ts`, `probes/second-notch.ts` and `probes/firefox-finger.ts` now read the production stories, and no longer change the script on its way. P1's variants of them are in the branch's history, at `452326641`. `probes/way-back.ts` is new.

They need a Storybook on the port that they get, from `packages/material-x`:

```sh
aube exec just docs-prepare
aube exec storybook dev --config-dir ../../.storybook -h 0.0.0.0 -p 6137 --ci
```

## For the architect

- Whether the rare stop after a series of notches, under [_Readings_](#readings), is a defect to repair or a known limit. **Answered 2026-12-28 by the architect:** a known limit. The [plan](scroll-field-plan.md#the-rare-stop) has the reading.
- Whether the way back in Chromium and the one pause of 63ms in Firefox join `repo:RD-225`'s known limits. **Answered 2026-12-28 by the architect:** neither does. The way back is a defect of the field's code, and the pause is none. The [plan](scroll-field-plan.md#after-productions-readings) has the readings and what is owed. [`repo:RD-264`](../decisions/RD-264.md) decides the change in core.

## Texts for the project's documents

The owner merges `.agents/docs/`, so these texts go there in a pull request of their own and aren't on this branch.

**`.agents/docs/architecture.md`,** three places:

- _Native control_, before the sentence that lists the components: "`mx-scroll-field` has two controls and draws one of them at a time, its range or its text field. The drawn one has the part `impl` ([`repo:RD-225`](../decisions/RD-225.md))." There the link is `../../.plan/decisions/RD-225.md`. The list gets `mx-scroll-field` after `mx-slider`.
- _Every component is controlled_, point 1: "and the number of `mx-slider` and of `mx-scroll-field`", in place of "and the number of `mx-slider`".
- The list of what the component package contains gets "scroll fields" after "radios".

**`.agents/docs/accessibility.md`,** a section before _Search_:

```md
## Scroll Field

### Fulfilled requirements

- `mx-scroll-field` has one accessible control in each mode: a native `<input type="range">` while its number is scrolled, and a native `<input>` for text while it is typed. The other one is `hidden`. The control is the focus target and the one tab stop, and the scroll container with the numbers is `aria-hidden` (`src/scroll-field/scroll-field.tpl.html`, `src/scroll-field/hooks/useTyping.ts`, [`repo:RD-225`](../../.plan/decisions/RD-225.md)).
- The range reports its own value and bounds. Its keys are the field's own, because the number below is the higher one: `ArrowDown` and `ArrowRight` go to the next number in both text directions, and `Enter` or `Space` opens a typing (`src/scroll-field/range.ts`). An assistive technology's adjustment of the range fires `input` and `change`.
- The name comes from the first of these that is present: the host's `aria-labelledby`, the host's `aria-label`, a `<label>`. The host's `aria-describedby` describes the control. Both controls take them (`src/scroll-field/scroll-field.ts`).
- The host's other `aria-*` attributes are mirrored to both controls by `useARIA`, except `aria-valuenow`, `aria-valuemin` and `aria-valuemax`. `aria-valuetext` goes to the range alone.
- `error` gives both controls `aria-invalid="true"`. In forced colors, a typed field with an error has a dashed edge.
- `disabled`, the host's own or a `<fieldset>`'s, sets both controls' native `disabled`, and the scroll container is `inert`.
- Escape takes back a typing that a key opened, and leaves a dialog around the field open.
- A press on the number above or below has a target 48px high, which reaches outside the field.
- With `prefers-reduced-motion`, the field goes to its number and draws its size at once.
- `tests/scroll-field` reads the names, the keys, the tab stop, the events, the typing and Chromium's own tree through CDP. `tests/axe.browser.test.ts` runs axe on both modes.

### Missing requirements

- **An `aria-label` or an `aria-labelledby` on the host also names the host's own node,** as in the slider ([#148](https://github.com/ausginer/material-x/issues/148)). A `<label>` doesn't. `[Docs]`
- A unit is the page's, in the name or in `aria-valuetext`, which the page writes again at each `input`. `[Docs]`
- `error` draws nothing while the number is scrolled, and the field draws no message. The page writes it. `[Docs]`
- The field wasn't read with a screen reader.
```
