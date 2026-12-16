# #777's recheck: property 6, proof-2's rows and the merge of `main`

**Files were read at:** `b4ac1d715`, the head of `material-x/notched-outline-1` and of PR #777, in slot e, clean and equal to `origin`. **Change reviewed:** `497901ff6..b4ac1d715`, after the [feature proof](feature-proof-claude.md) at `497901ff6`.

**Governing records:** #748 r5, decisions at `8c71f1c87`; the architect's [ruling](../../notched-outline-1/content-width-ruling.md) on proof-1; the implementer's [report](../../notched-outline-1/notched-outline-report.md).

**Verdict: #777 is accepted at `b4ac1d715`.** proof-1 and proof-2 are closed.

- **Property 6 holds in Chromium, Firefox and WebKit, also beside a counter alone,** where the implementation leaves out the ruling's rule.
- **What r5 changed in properties 3, 4 and 5 holds** in the three engines.
- **The merge of `main` is sound,** and `verify` passes on the head.
- **One new finding, proof-3, tier C:** the pull request's description gives a wrong distance for the select's arrow. It needs no commit and doesn't hold the acceptance.

## The counter alone

**Property 6 holds there in each engine.** My probe compares 12,800 outlined fields that have a counter and no supporting text with the filled ones, in each engine. None is higher, narrower, or wider by more than its label, and each counter has as many lines as the filled field's.

- **The cases go past the ruling's probe:** labels from two letters to one longer than most values, counters that can wrap, prefixes and suffixes longer than the label, and ten kinds of container. Those are a flex row and column, an inline block, a float, an absolute box, an auto grid column, `max-content`, right-to-left, zoom, and a taller input line.
- **In a container only 1px, 15px or 60px wider than the filled field needs,** 1920 more cases, none is higher or narrower.
- **While the user types 28 characters,** with the counter's text changing at each, the field stays 76px high and the counter 16px.
- **Why the rule isn't needed,** as I read the grid: the label alone sizes the `0%` column, and the value's remaining width goes to the two other columns. The counter spans one of those and not the label's, so it never counts on room that the laid-out field doesn't have. The supporting text does span the label's column.

With a supporting text, with both texts and with neither, 14,000 more cases in each engine give the same result.

## proof-1 and proof-2

| Finding | Result |
| --- | --- |
| proof-1 | Closed. The rows of property 6 fail in the three engines without the rule, and the row without the texts fails when the rule has no condition |
| proof-2 | Closed. Mutations G and K, which passed every row at `497901ff6`, now fail one row each for both text fields, in the three engines |

The select's row of property 6 fails by its width, 197px against the filled one's 220px, and the text fields' rows by their height. Both are property 6's.

## Properties 3, 4 and 5 as r5 has them

- **Property 3's exception:** beside a prefix and _Supporting text_, the value starts 2px after the prefix, and 9px after it in the filled field. Without the text, both are 2px. It is the same at 300px, at 200px and at the content's width.
- **Property 4:** the new rule moves nothing in an element with a width of its own. Of 4104 elements 300px, 200px and 120px wide, no part's box differs with the rule and without it.
- **Property 5:** the label at rest ends inside the element in all 339 cases that the property covers. Beside a leading icon and a supporting text, which r5 leaves to #784, it ends past that place in 21 of 117, by up to 74px, as the ruling says.
- **`RD-143` 2 to 4 hold with the two texts,** which the fixture's page doesn't have. With a section of such fields added to it, the rows on the layout at the upgrade and on the notch pass in the three engines. Two fields with the same texts and labels of two lengths have the same bytes. The added section fails the row on the same bytes, as expected, because that row counts the page's fields and compares all of a kind.

## Finding

### proof-3: the description says that the arrow moves 3px to 4px, and it moves by up to 61px

- **Tier:** C. The drawing is right and is property 3's. **Recipient:** the implementer, in the description only.
- **Current behavior:** the description says that an outlined select without a value has its arrow _"where the filled one has it, 3px to 4px from before"_. The first half holds in all 56 cases read. The distance depends on the label. In a select 300px wide with neither an icon nor a supporting text, in Chromium:

  | Label | Arrow's column on `main` | On the branch |
  | --- | --- | --- |
  | Name, Fruit | 40 | 40 |
  | A label here | 48 | 40 |
  | Email address | 52 | 40 |
  | First and last name | 62 | 40 |
  | A label that is as long as the whole field | 101 | 40 |

- **Why it is a problem:** the description is what the owner reads to know what changes in the drawing, and an ordinary label such as these moves the arrow by 8px to 22px.
- **Two smaller errors in the same text:**
  - In the table, the two cells with 140 under _with neither text_ are 139.
  - _"A counter alone adds its own room and changes nothing else"_ holds for a value no longer than the label. With _Ann Smith-Jones_, the counter adds 39px in place of 50px, and with a value of 42 characters nothing.
- **Required property:** the description's distances and widths are those that the branch draws, or it gives none.
- **Evidence:** [`checks/recheck-readings.txt`](checks/recheck-readings.txt), sections 1 and 2.

The rest of the description agrees with the readings, the columns for `main` and for a supporting text included.

## For the architect: two sentences of property 6 that are wider than the drawing

Neither is a finding against the unit. `main` draws both the same, and no witness reads them.

- _"a value that is shorter than the label at rest doesn't widen it"_ doesn't hold beside a prefix longer than the label. With _Email address_ and a prefix of 24 characters, _Ann_ takes the field from 241px to 270px, because the prefix has already used the label's room.
- _"It is as high as the filled one"_ doesn't hold with `--md-text-field-input-line-height: 30px`. The outlined element is 3px lower, with and without the texts, because the filled one adds its focus padding to that line. The texts have the same lines.

## The merge

`42cd4d5de` merges `325b52aae`. Merged again by git, it differs only in the resolved conflict in `select.browser.test.ts`, where both blocks stay whole. `main` has two commits since, of records and of `docs-smoke`, and the branch merges with them without a conflict.

## Scope and runs

- **The mutations repeated in Chromium, Firefox and WebKit:** R, without the rule; U, the rule for every outlined element; G, the prefix without its minimum; K, the label over its own column only. They are the implementer's four, so **none is read from the implementer's record alone** ([`checks/recheck-mutations.txt`](checks/recheck-mutations.txt)). The first review's other mutations weren't repeated, because their mechanisms didn't change.
- **CI:** [`verify` run 49536218317](https://github.com/ausginer/material-x/actions/runs/49536218317) passes on the head, in its first attempt, and the affected files pass in its `firefox` and `webkit` jobs. The forced colors spec is skipped in WebKit.
- **Locally, unmutated in Chromium:** 17 files of material-x with 1410 rows passed, and the site's `snapshot-fixture.node.test.ts` with 45. The run of the 17 files overlapped one of the site's.
- **The probes:** [room](probes/recheck-room.browser.test.ts.txt), [arrow](probes/recheck-arrow.browser.test.ts.txt), [own width](probes/recheck-own-width.browser.test.ts.txt) and the fixture's [section](probes/recheck-fields.astro.txt). The first ran in Chromium and Firefox in a scratch worktree at the same commit, which is removed, and everything after that in slot e. The source was restored after each patched run.
- **Baselines: none owed.** The branch changes no image, the `chromium` job passes the visual rows, and there is no proposal.
- **Not covered:** Safari; the visual rows locally; vertical writing with property 6; a container with less room than the filled element needs, beyond the ruling's reading at 100px; #755's own change, which merged by its own pull request, apart from the affected files' rows.

**Next:** the implementer corrects the description. The architect accepts #748 for closure at the head.
