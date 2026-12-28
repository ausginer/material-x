# The scroll field for production

The implementer's report on `mx-scroll-field` (#956), 2026-12-28, by the [plan](scroll-field-plan.md) and [`repo:RD-225`](../decisions/RD-225.md), on `material-x/scroll-field-1`. The prototype's report is [prototype-p1.md](prototype-p1.md).

**Status: everything but the site's part is done.** That part is _What to build_ of `repo:RD-262`, with its rows S19 to S21, and waits for #1180 on `main`. Until then the site's row RM6 fails, because the site doesn't classify the element.

## What is built

| Part | Where |
| --- | --- |
| The element, its value and its form | `packages/material-x/src/scroll-field/scroll-field.ts` |
| The scrolling, which knows no number | `hooks/useScrolling.ts`, and `rows.ts` for the drawn rows |
| The typing | `hooks/useTyping.ts` |
| The keys and an assistive technology's adjustment | `range.ts` |
| The list and the reading of a typed text | `utils.ts` |
| The documentation | `scroll-field.mdx`, `accessibility.md`, `architecture.md`, the package's `README.md`, and `repo:RD-125`'s seventh exception |
| The rows | `packages/material-x/tests/scroll-field/`, and the suites that list elements |

## What the code decides that the plan doesn't

- **A scrolled field doesn't count as a text field of its form.** `useImplicitSubmission` of `@ydinjs/core` submits a form without a submit button only when the form has one single-line text field. The scroll field is a host of that hook in both modes, so a scrolled one stopped Enter in the page's own text field from submitting. A host whose target is `hidden` no longer counts. This changes core, with a row of its own there.
- **A disabled field's scroll container is `inert`.** With both controls disabled, the shadow root delegated the focus to the scroll container.
- **A prerendered field draws its number before its script** (`repo:RD-143` property 3, `repo:RD-262`). Nothing scrolls the container then, so a rule for `:host(:not(:defined))` moves the rows to the middle by `--_middle`, which the script writes into the serialized root. A row compares what it draws with the field after its upgrade.
- **In forced colors, the numbers are clipped 1px inside the edge.** The backplate that Chromium draws behind a number covered the edge.
- **The token rows name Material's tokens** through `resolveMaterialTokens`, so the registry of token contracts has no entry for the field.
- **The suite of the elements' shapes leaves `lang` out for this field,** because its sample values are no language tags, at which the field throws (`repo:RD-225`, _Known limits_).

## Readings

**Rows.** In Chromium: 171 rows of the field's behavior, 13 of its tokens, the suites that list elements, 24 of core's `useImplicitSubmission`, and the package's 610 Node rows. After the merge of `main` at `afc77c186`, the package's whole `browser` and `spec` projects had 3 failed rows and 11,107 passed: one of the sortable list's state layer and two of the navigation rail's FAB, none of them this unit's. Alone, the two files passed one of two runs. The other failed another row of the state layer, whose opacity was read on its way. The other engines and the visual rows weren't run. The visual rows have no baselines yet: the pull request's label `record-baselines` proposes them. I looked at an image of each.

**Mutations.** Each of the ten that the plan names, and three more, fails a row of the suite that holds its property ([output](checks/production-mutations.txt)).

**Two notches 350 to 460ms apart** ([output](checks/production-second-notch.txt)): 96 runs in the three engines, and none loses a notch. In Chromium 2 of 8 runs at 350ms went 5 numbers, because the second notch came before the last step of the first and the two were rounded together. The others went 6, or 4 in WebKit.

**Notches of a real wheel** ([output](checks/production-going-on.txt)):

- One notch goes 3 numbers in Chromium and Firefox, and 2 in WebKit.
- 8 runs of 8 quick notches: the longest pause after the last one is 36ms in Chromium and 35ms in WebKit. **In Firefox one run of the 8 has 63ms, above the plan's 60ms.** The other seven have at most 59ms.
- **20 notches 165ms apart went back once, by 74px, in one of 3 runs in Chromium.** The plan expects no way back. Firefox and WebKit had none.

**The way back in Chromium** ([output](checks/production-way-back.txt)). 14 more series had none. With ten busy loops beside the browser, 2 of 30 series went back, by 25px and 36px. In both traces the field made no scroll of its own within 220ms of it: a notch lands after an earlier smooth scroll, and Chromium draws its position behind the last one for a frame or two. So the field's code has no step to leave out there. Why Chromium does it wasn't read. The field rested on a number at or after the place that the wheel asked for in every series.

**Flings of a finger in Firefox** ([output](checks/production-firefox-finger.txt)): one, two and three flings, and one on a busy page, end where the scrolling ends, with one `change` each and no jump back.

**Size,** Brotli, by `just size`: 7,496 bytes for `scroll-field/scroll-field`, and 64,108 for `complete` with it. P1 had 6,478 and 60,326, on an older `main`. The growth of `complete` without the field wasn't read.

## The probes

`probes/going-on.ts`, `probes/second-notch.ts` and `probes/firefox-finger.ts` now read the production stories, and no longer change the script on its way. P1's variants of them are in the branch's history, at `452326641`. `probes/way-back.ts` is new.

They need a Storybook on the port that they get, from `packages/material-x`:

```sh
aube exec just docs-prepare
aube exec storybook dev --config-dir ../../.storybook -h 0.0.0.0 -p 6137 --ci
```

## For the architect

- Whether the way back in Chromium and the one pause of 63ms in Firefox join `repo:RD-225`'s known limits. **Answered 2026-12-28 by the architect:** neither does. The way back is a defect of the field's code, so the paragraph above that finds no step to leave out doesn't hold, and the pause is none. The [plan](scroll-field-plan.md#after-productions-readings) has the readings and what is owed. [`repo:RD-264`](../decisions/RD-264.md) decides the change in core.
