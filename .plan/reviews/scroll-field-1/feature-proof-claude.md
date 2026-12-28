# Feature proof of the scroll field (repo:RD-225, repo:RD-262, repo:RD-264, #956, #1205)

**Verdict at `d027aed9d`: not accepted.** Three findings of tier A and one of tier B are open. `proof-1` is the serious one: under some zooms the field draws no number at all and changes its value by itself. At a zoom of 1, everything that the task asked to prove first holds, with [one limit](#what-holds) that the decision doesn't name.

**The images: the 8 of #1206 at `55eede46c` match their rows,** and no other component is drawn in them or changed by them. The `baselines` pass approved 7 and held one, and [my reading of that one](#the-images-1206) finds no defect. #1206 can merge as it is. A repair of the findings isn't expected to change what the rows draw, and if it does, the images are recorded again.

**Read at** `d027aed9d`, against the merge base `4ee302904` with `repo/site-categories-1`. **Contract:** [`RD-225`](../../decisions/RD-225.md), [`RD-262`](../../decisions/RD-262.md), [`RD-264`](../../decisions/RD-264.md) and the [plan](../../scroll-field-1/scroll-field-plan.md) with its rows S1 to S22. The [report](../../scroll-field-1/production.md) was read as a claim.

**Scope.** The unit's own diff, the package's sources and its built files in the three engines, a real wheel in Chromium and Firefox, the form, the change in core, the site's rows, and the images. **Not covered:** a real phone or trackpad, a real screen reader, Safari, the deployed site, and the branch after its merge with `main`.

## Findings

### proof-1 (A): under a zoom, the field can be empty, change its value by itself, and go to a wrong number

One finding, because the four parts have one subject. The decision, the plan and the report don't name a zoom.

**Current behavior.**

|  | Case | Engines | What happens |
| --- | --- | --- | --- |
| a | A CSS `zoom` of 0.8 on an ancestor, or a page zoom of 80% | WebKit | A list of 0 to 10000 and one with `loop` draw **no number**. In a list of 0 to 100, the number is 32px (CSS) or 40px (page) from the middle. |
|  | The same, when the zoom changes while the field is drawn | WebKit | **The value changes,** with `input` and `change`: 40 to 39, 40 to 31 with `loop`, and 9000 to 8830. |
| b | A CSS `zoom` that changes while the field is drawn, at each of the 9 factors read | Firefox | The number leaves the middle, by 208px to 2080px in a list of 0 to 100. With `loop`, nothing is drawn at 8 of the factors, and at 0.5 the value goes from 40 to 19 with both events. In a list of 0 to 10000 the value goes from 9000 to 10000 at each factor below 1. |
| c | A press on the next number below 40, under `zoom: 2` or `transform: scale(2)` | All three | It goes to 42 and not 41. |
|  | The same under `zoom: 0.5` or `scale(0.5)` | All three | Nothing happens. |
| d | One notch of a wheel under a CSS `zoom` | See below | The field goes farther than the browser scrolls, or stands still on the way. |

**(a) isn't one unlucky factor.** Of the 251 factors from 0.50 to 3.00 in steps of 0.01, 12 draw no number in a long list, all of them between 0.51 and 0.80. There a row's `offsetHeight` is 51 or 53, and its box is 52px high within 0.03px. The distance grows with the number of rows. I read a page zoom at Playwright's WebKit only, and not which steps Safari offers.

**(d) in numbers.** With Playwright's wheel of 120px at `zoom: 0.8`, a plain scroll container goes 2.9 rows in each engine, and the field in Chromium goes 6 numbers. At 0.5 the container goes 4.6 rows, and the field in Chromium goes 7. With a real wheel, 10 runs each, a stop between two numbers of about 250ms comes in every run at `zoom: 2` in Chromium and Firefox. At `zoom: 1` it came in none.

**Why it is a problem.** Property 6: _"The field shows its value whenever it is drawn"_, and a wheel _"goes as far as the browser takes it from there"_. Property 11: `input` is for a change _"by the user"_. In (a) and (b) a form submits a number that nobody chose. The repository counts these environments elsewhere: `RD-125` calls a page's zoom of a container _"an ordinary case"_, and `RD-113` holds its view under a CSS `zoom`.

**Evidence.** [`probes/zoom.ts`](probes/zoom.ts) with [Chromium](checks/zoom-chromium.txt), [Firefox](checks/zoom-firefox.txt) and [WebKit](checks/zoom-webkit.txt), [the factors in WebKit](checks/zoom-factors-webkit.txt), the presses and Playwright's wheel in `checks/mixed-input-*.txt`, and the real wheel in `checks/real-wheel-*.txt`.

**What holds.** The page zoom of Chromium and Firefox, five steps each way, before and after the field is drawn. A CSS `zoom` that is there before the field in Chromium and Firefox. Any zoom that changes in Chromium. The arrow keys at each factor read, where the field is drawn.

**Required property.** At any zoom that a user or a page sets, and through its change, the field shows its value in the middle, keeps it until the user changes it, and a press goes to the number that is pressed. **For the architect:** whether `transform` belongs to it, and how much of (d) does.

### proof-2 (A): a wheel that the page prevents still changes the value

**Current behavior.** A page listens to `wheel` on the field or an ancestor and calls `preventDefault()`. The browser doesn't scroll, and the field goes to another number by itself 200ms later: 40 to 43 at one notch, and one number at a step of 3px, with `input` and `change`. This is so in the three engines, and with a real wheel in 10 of 10 runs in Chromium and Firefox. A plain scroll container stays where it is.

**The same with Shift.** A notch of a real wheel with Shift held doesn't scroll a plain container down in Chromium and Firefox, and the field goes from 40 to 43. WebKit scrolls both, read with Playwright's wheel.

**Why it is a problem.** Property 6: the wheel scrolls the field as it scrolls the page, and goes as far as the browser takes it. Here the browser takes it nowhere. A page that keeps the wheel for its own use, such as for a zoom of a map or a canvas around the field, can't keep it from the field.

**Evidence.** `PREVENTED`, `SHIFT` and `PLAIN` in `checks/mixed-input-*.txt`, _a notch that the page prevents_ in `checks/real-wheel-*.txt`, and `checks/shift-wheel-*.txt`.

**Required property.** A wheel that the browser doesn't scroll the field by doesn't change its value.

### proof-3 (A): a field that the page disables during a wheel's movement still changes and fires events

**Current behavior.** The page sets `disabled` in the first `input` of a wheel's movement. The value then goes on, with `input` and `change` from the disabled field: 42 to 43 in Chromium, 42 to 47 in Firefox and 41 to 43 in WebKit. After a key, only the `change` of the same movement follows, and after a swipe in Chromium too.

**Why it is a problem.** `disabled` is the page's (property 13), and property 11 gives the events to the user's changes. A page that locks its form at the first change ends with a value that it didn't get before it locked, and whose events come from a control that no longer takes part in the form. It is the smallest of the three, because a movement lasts well under a second.

**Evidence.** `DISABLED BY LISTENER` in `checks/mixed-input-*.txt`.

**Required property.** Once the field is disabled, no movement changes its value. **For the architect:** whether the field rests on the number that it had, and whether the `change` of the movement so far still fires. The decision says neither.

### proof-4 (B): four mutations take a property away, and no row fails

The first two change what a user gets in the three engines, and the third in WebKit ([readings](checks/survivors.txt)). No row fails in any engine.

- **S14, a number that grows once.** With the rows drawn again around the value at each scroll event, the chosen number is at 57px at once and never grows. Without the mutation it goes from 45px to 57px. The plan says that S14 fails _"if the rows are written again around the value"_. The row checks that the number doesn't shrink and ends at 57px, and not that it grew. The report says that each mutation that the plan names fails a row, and its [record](../../scroll-field-1/checks/production-mutations.txt) has none for S14.
- **S8, the name.** Without the update at focus, a field whose `aria-labelledby` names an element that the page adds later has no name at focus. With it, it has. The slider has a row for this case, and this field has none.
- **The whole number is selected in a dialog.** Without the second selection in `useTyping.ts`, a field in `input` that gets the focus from `showModal()` in WebKit has nothing selected, so a typing doesn't replace the number. The code has a comment for this case, and no row opens such a dialog after the field is in it.
- **The least width for three digits** (property 12). Without it, the list to 999 is about 117px wide in Chromium with that system's sans-serif font, and not 120px. The row takes the larger of the token and the digits' width, and in the font of the tests the digits are wider. It is the smallest of the four.

**Why it is a problem.** The code is right today. A later change can take each of these away with every row green, and the report's sentence on the mutations says that S14 can't.

**Required property.** A row fails with each of the four mutations.

## What holds

**(a) The number after any mix.** 8 series of 14 rounds in each engine mix a wheel, small steps, keys, presses, a page's writes, typing, scrolls by a script and, in Chromium, a finger. They are in lists with `loop`, decimals, negative numbers and 1,000,001 numbers, with reduced motion, and right to left with a comma. At rest, the value, the number in the middle, its size and the range agree in every round. The check marks one round in Firefox and WebKit, and that is the check's own mistake: `Escape` had taken the typing before it back, which gives an `input` without a `change`. With a real wheel, 40 more rounds in Chromium and Firefox, and in WebKit with Playwright's, give no wrong number.

- **Never back:** 0px in 20 notches, in 8 notches and in one notch, 10 series each in each engine, and in 40 more series of 20 notches in Chromium and in Firefox. The rows where a scroll goes back are the ones that ask for it: a key up, a turn of the wheel, a write.
- **No stop between two numbers,** in 8 notches and in one notch. In 20 notches with a real wheel it came in 3 of 50 series in Chromium and in 2 of 50 in Firefox, for 221 to 249ms, on a busy machine. That is `RD-225`'s known limit. The plan read it in 2 of 760 series and in Chromium alone, so **it is more frequent here, and Firefox has it too**. None of the plan's three signs of a new defect came: no stop after a single notch, no way back and no wrong number. One more series in Chromium stood still for 4 seconds between two numbers. The field goes on by itself after 200ms, so I take that for a stop of the machine, and I didn't see it again. In WebKit, Playwright's wheel gives pauses of up to 196ms.
- **Two fingers, and a write under a finger,** in Chromium: right.

**A limit that the decision doesn't name, and no defect of the field:** when a page writes a value and a notch arrives within some milliseconds of it, Chromium can lose the write. The field then rests at 43 after a write of 500 at 40, with the events. It came in 3 of 10 runs of one series and in none of 100 others. A plain scroll container that a script scrolls loses it too, in 2 of 80 runs, so the browser goes on from the old position. In 1 of 20 other runs the numbers went back to 42 for about 250ms and then on to 503, the right number. ([Readings](checks/write-and-notch-chromium.txt), and `checks/real-wheel-*.txt`.) **For the architect:** whether `RD-225` names it.

**(b) Its place in the page.** A new size at rest and during a movement, a field as high as its container, a field that is hidden, moved, moved by `moveBefore`, disabled from outside or given another mode during a key, a scroll and a wheel: each ends on the right number, and no movement gives a second `change` for one number. Right to left and reduced motion are part of the mixes. `zoom` is `proof-1`.

**(c) The form.** The rows of S5, S9, S10 and S18 pass in the three engines, and each mutation of them fails its row: value, reset, validity and its message, `<fieldset>`, restoration, the name from a `<label>`, and `enterkeyhint`.

**(d) The published build.** The probes load the built package and not its sources, and it draws its numbers. S21's and S22's rows pass.

**(e) The change in core.** `useImplicitSubmission` counts a host only while its typed element is shown. Its own file passes in the three engines (24 of 24 each), and so does the text field's, the only other component that uses the hook. With the old count, S10's row fails in each engine.

**(f) The site.** The site's three files of rows ([output](checks/site.txt)): 362 passed and 1 failed in Chromium, 360 and 0 in Firefox, 354 and 0 in WebKit.

- **The one failure isn't this unit's.** It is SP13, the site's search for _modality_, which had no answer in its time while the machine's load was over 40. It passes alone, and in CI on this head.
- **CC4, the section bar, passed in the three engines.** An earlier run had three failures there. #1075 is open for these rows on a busy machine, and I had no failure to read a cause from.
- **By eye, on the built site:** the page has its stamps, facts and links and lies between _Radio button_ and _Sliders_, the tile draws 39, 40 and 41, and the page looks the same with scripts off. The rows read the map, the category and the numbers in the sections that aren't open.
- **Seen and not this unit's:** on `/components/`, the preview in the tile _App bars_ is drawn over the site's own header when the page is scrolled past it. The unit doesn't touch it, and I found no issue for it.

**Owner's acceptance.** What the plan and `RD-225` keep from the accepted prototype is read above: the numbers follow the scrolling, a notch goes on without a stop and never back, and the field rests with a number in the middle. I found nothing in the readings at a zoom of 1 that takes back what he accepted, and I didn't compare the two by hand.

## The images (#1206)

The `baselines` pass read the 8 images at `55eede46c` against their rows and against the pages _Scroll fields_ of the spec copy. I looked at all 8 too.

- **Approved by the pass:** disabled, ends, focused-input, focused-scroll, forced-colors, typed and widths.
- **Held by the pass:** `scroll-field-high`. At 240px the outermost numbers, 38 and 42, touch the edge and aren't cut, and Material's guidelines say to _"Visually crop inactive values to indicate that more values are available by scrolling"_. **I don't confirm it as a defect.** The row's 240px is a height that a page chose (property 12), and at the field's own height the numbers are cut, as the other images show. The image is what the row asks for. The component's page could say that a height which cuts a number shows that there are more. That is a suggestion and no finding.
- **Forced colors don't leak into another file.** The proposal has no image of another component. Each visual file that turns forced colors on, 15 of them with this one, turns them off after each of its rows.

## Tests, mutations and engines

- **`verify`** fails on this head, as expected ([run 52240704174](https://github.com/ausginer/material-x/actions/runs/52240704174)): the only failures are the 8 visual rows, _"No existing reference screenshot found"_. Its site, docs, static, Windows and measurement jobs pass. Firefox and WebKit are skipped there, as for every pull request. **Nothing is accepted until it passes.**
- **Unmutated, one engine at a time:** the package's test files that the unit changes, except the visual one, with `text-field`: 2,075 passed and 2 skipped in Chromium, 1,882 and 195 in Firefox, 1,658 and 419 in WebKit. Core's file: 24 in each. None failed.
- **Mutations repeated in the three engines:** the 35 of [`checks/mutations.json`](checks/mutations.json), with [their results](checks/mutations.txt), for S1 to S18 and the field before its script. 31 fail their row in each engine that runs it, and the four that survive are `proof-4`'s. WebKit has no forced colors, so S13's mutation of the edge runs in the other two.
- **Read from the implementer's record alone:** the site's five for S19 to S21, the rows that wait for a box, the one for S22, and S6's refusal by the number range alone.

## The merge with `main`

`main` at `994d493ea` conflicts in ten files: `RD-169`, `RD-172` and `RD-258`, and seven of the site: `categories.ts`, `status.ts`, `pages/components/index.astro`, the rows `components`, `roadmap` and `spec-page`, and `tests/support/categories.ts`. They come from #1180, whose earlier commits the branch holds. What has to come out is `main`'s table with `components/scroll-fields` in _Selection_, and 37 components in the counts.

- **Git merges two more files by itself that both sides changed:** `forwarded-slots.browser.test.ts` of #1175 and `useSliderARIA.ts` of #1166 and #1193. The slider's change isn't this unit's, so the result must equal `main`'s.
- **No source that the field uses changes in `main`.** So the merge needs the site's three files of rows and `forwarded-slots` again, and not this review of the field.
