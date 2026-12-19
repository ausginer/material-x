# Feature proof: the two rows of the text fields and the select

- **Reviewed:** `c2692133434341ad3d23bcde30a35b54b2e80ecd`, on `material-x/field-columns-1` (#825), from `69d081abc`.
- **Contract:** #784 r2, which names no decision.
- **Verdict: #784 r2 is met in Chromium, Firefox and WebKit.** There are two findings outside its five properties. `proof-1`, tier A, is a change of two documented CSS parts that no record names, and it needs the architect's ruling. `proof-2`, tier C, is what the report and the pull request's description leave out.

## What was read

"Before" is the source of `69d081abc`. The [probe](probes/field-columns.browser.test.ts.txt) draws the three elements, filled and outlined, in both directions of text, with two widths of their own, sized by their content, and beside a paragraph in a flex row. [Its readings](checks/readings.txt) give the table's numbers, which are the same in the three engines unless it says otherwise.

| Required property | Before | At the reviewed head |
| --- | --- | --- |
| 1. The value doesn't change the two texts | 1296 of 9120 elements differ | Met: none. While 24 characters are typed, no field's supporting text or height changes (16 of 16 changed before) |
| 2. The two texts don't move the first row | 3008 of 8448 differ | Met: none. With and without the texts, the first row also paints the same pixels in 80 of 80 cases, the select's arrow included (36 of 80 before). A message that appears later moves nothing by more than 0.02px |
| 3. Room for an outlined element's label at rest | 42 labels end past the value's cell | Met: none |
| 4. An element with neither text draws as before |  | Met: none of 1344 differs. CI's visual rows pass with the committed images |
| 5. As wide as the wider of the two rows | 2648 of 4224 aren't, and 2344 in Firefox | Met: each is |

- **The witnesses.** Without the repair, the same 48 rows of #784 fail in each engine, and 15 pass, as the report says. Two of the 15 fail with no mutation: an outlined text field with a prefix and no leading icon, which r2 excepts.
- **The unmutated pass.** Chromium ran locally: 1884 rows pass and 4 are skipped, in the 23 files that test the changed source. Firefox and WebKit are from `verify`'s run [50039765793](https://github.com/ausginer/material-x/actions/runs/50039765793) on the reviewed head, where these files pass in both jobs. Both skip `axe.browser.test.ts`, and WebKit skips the forced colors file.
- **Baselines.** The run [50028688367](https://github.com/ausginer/material-x/actions/runs/50028688367), at `6b1084fb8`, opened no proposal, and the source hasn't changed since. No image was inspected.

## Right-to-left text

#766's behaviour stays, and one fault that #820's proof named is gone.

- **The rows of `field-rtl.spec.browser.test.ts`** pass in the three engines.
- **#820's [pixel probe](https://github.com/ausginer/material-x/blob/9067d79eb22bc50df3201a38906d1a34525ab25a/.plan/reviews/field-rtl-1/probes/field-mirror.browser.test.ts.txt), run again,** gives the same result in 124 of its 126 cases in Firefox, and in all of them in Chromium and WebKit. The two others are the prefix that Firefox painted 1px from its mirrored place. They now mirror exactly.
- **The architect's [prefix probe](probes/prefix-px.browser.test.ts.txt)** finds four such cases in Firefox before and none now. Its control, a padding of 16.5px with no text, still differs in each engine, so the probe can still see the fault.

## Assistive technology

Chromium's accessibility tree is the same before and after in 90 of 90 cases: each element with neither text, either and both, plain, disabled and with `error`, and with the host's own `aria-description` or `aria-describedby`. The new element has no role, name or node of its own there. Firefox's and WebKit's trees can't be read with the repository's tools. The rows that read the input's `aria-describedby` pass in both.

## Mutations

M0 to M8 were run in the three engines, and none was read from the implementer's record alone. Each fails the same rows in each engine ([readings](checks/mutations.txt)).

| Mutation | Failing rows in each engine |
| --- | --- |
| M0, the six source files as at 69d081abc | 48 |
| M1, `--_input-column-size: auto` beside a text | 25 |
| M2, `.texts` has the columns `1fr 1fr` | 4 |
| M3, `contain: inline-size` on `.texts` | 14 |
| M4, `.texts` without its inline padding | 4 |
| M5, the outlined label's column is `0px`, not `0%` | 11 |
| M6, `.input` has `inline-size: 0` and `min-inline-size: 100%` beside a text | 6 |
| M7, the counter without its gap | 4 |
| M8, `.texts` is `display: contents`, and the two texts span the field's own columns, which stay flexible | 11 |
| M9, the sheets don't unset `--_input-column-size` | 3 in `private-properties.browser.test.ts`, in Chromium only |

M1 to M6 repeat the implementer's six, and M0 is the repair's absence. M7 to M9 are added. M8 fails no row of property 1, because equal flexible columns don't follow the value either. Other rows fail with it.

## Findings

### proof-1, tier A: the text fields' `support` and `counter` parts have other boxes, and a page's padding on `support` acts differently

**Contract.** `support` and `counter` are documented CSS parts of `mx-text-field` and `mx-multiline-text-field` (`@csspart`), and `support` is one of `mx-select`. #784 r2 speaks of where the texts are, and not of the parts' boxes. The report, the pull request and r2's amendments don't mention the parts.

**Current behavior,** in an element 300px wide with _Supporting text_ and, in the text field, the counter _0/100_. The three engines agree within 0.1px:

| A page's rule | Reading | Before | Now |
| --- | --- | --- | --- |
| None | Box of the text field's `support` | 0 to 169px | 16 to 169px |
| None | Box of the text field's `counter` | 169 to 300px | 169 to 284px |
| None | Box of the select's `support` | 0 to 176px | 0 to 300px |
| `mx-text-field::part(support) { padding-inline-start: 0 }` | Start of the text | 0 | 16px |
| `mx-text-field::part(support) { padding-inline-start: 40px }` | Start of the text | 40px | 56px |
| `mx-select::part(support) { padding-inline-start: 0 }` | Start of the text | 0 | 0 |
| `mx-text-field::part(support) { display: none }` | Start of the counter | 250px | 141px |

**Why it is a problem.** A page that sets the part's padding, for example to align the supporting text with the field's edge, draws it 16px from where it did. It can't remove that padding, which is now on an element that isn't a part, and no public custom property sets it. The same rule still works on `mx-select`. A background on a part covers another area too.

**Required property.** The change of the documented parts is ruled on. Either the parts keep what a page could do with them, or the change is accepted and recorded where a user of the parts learns of it.

### proof-2, tier C: the report's and the pull request's account of what changes for users isn't complete

**Contract.** The task asks that the three other changes that the report names are the only ones, and that the pull request's description is true. Each number checked in both is right. Three things are missing or too broad, besides `proof-1`:

- **A single text has more room in some elements.** The report speaks only of two texts that both wrap beside an icon. In an `mx-select` 300px wide without a slotted icon, a long supporting text now wraps at 273px and did at 247px. In a text field, the same happens to a lone supporting text beside a suffix or a trailing icon. With every slot of the first row filled and 233px, such a text takes two lines and took three, and a lone counter takes one and took two.
- **An element beside a paragraph can also become higher.** The report and the description give only its width. A filled `mx-multiline-text-field` with _At least 8 characters_ and the value _Ann_ goes from 93px wide and 92px high to 33px and 140px, because the value wraps after each letter. Without a supporting text it is 104px high, before and after.
- **The description's first paragraph has no condition.** It says that a text that appears no longer moves the icons or the suffix. That holds for an element with a width of its own. In one sized by its content, a long word moves the trailing icon from 33px to 180px, because the element becomes wider, as property 5 requires.

**Why it is a problem.** The architect's ruling on the changes, in r2's second amendment, rests on this account. The rendering itself breaks no property.

**Required property.** The report and the description name each change that a user sees, with the condition under which it holds.

## Not covered

- **Safari.** WebKit here is Playwright's.
- **The accessibility trees of Firefox and WebKit,** as above.
- **The rest of the suite** wasn't run locally.
