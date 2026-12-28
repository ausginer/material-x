# PR #1162, the playground's code in a narrow window: recheck

**Files were read at:** `1d335015b`, the head of `repo/site-narrow-code-1` and of PR #1162. **Changes reviewed:** since `bfe39d9b2`, which the [feature proof](feature-proof-claude.md) read: the merge `01e26de20` of `main` at `58ebc6642`, and the repair `1d335015b`.

**Governing records:** #1149, [`repo:RD-255`](../../decisions/RD-255.md) and the [plan](../../site-narrow-code-1/site-narrow-code-plan.md).

**Lens:** feature proof, limited to these changes and what they can affect. The rest of the feature proof stands.

**Verdict: accepted at `1d335015b` in Chromium, Firefox and WebKit.** Both tier C findings are closed, and `verify` passed on this head. No finding of this unit is open, and nothing keeps #1149 from closing when the pull request merges.

## The findings of the feature proof

- **feature-1, the rule of the texts: closed.** The rule, the element and the kind `text` are gone from the build, the styles and the row. Each rule that is left has an effect that NC1 reads, in each engine (_The mutations_).
- **feature-2, the plan: closed.** The plan names the pieces that are there, says why a text and the `>` have none, and has the witness that fails, a `>` joined to the last attribute.
- **feature-3, SH1's time limit: closed by `main`.** The site's tests now have a job of their own (`repo:RD-254`). There SH1's test took 1.5 s, with a limit of 30 s.
- **feature-4, a row of CC4: it is #1075, and this unit doesn't cause it** (_Failures outside the unit_).

## What the repair changes on a page

- **The lines are the same.** On the 29 pages at 360, 412 and 599px, no character changes its row and no block its height, against the same page with each text in an element that is a block. In Chromium and Firefox no character moves at all. In WebKit, the characters of a text are up to 0.8px from where they were, less than a tenth of a character. NC1 allows a quarter.
- **Property 2 holds:** no character is past the block's edge at 35 widths from 360 to 598px.
- **Property 4 holds:** the block's text is the markup, and a selection at 412px has the markup's characters, on each page.
- **The report's new size is right:** 22 bytes more with gzip on average, and 49 at most.
- **The long word's test still finds its text.** Without the wrapping of long words, that test alone fails, in each engine.

The merge has no conflict in `packages/site`, and the unit's difference from `main` there is the unit's own.

## Runs

**The affected files, unmutated:** `narrow-code`, `highlight`, `code-card` and `components`, on one full build.

| File | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| `narrow-code` | 63 of 63 | 63 of 63 | 63 of 63 |
| `highlight` | 59 of 59 | 59 of 59 | 59 of 59 |
| `code-card` | 24 of 24 | 24 of 24 | 24 of 24 |
| `components` | 224 of 224 | 221, 2 skipped, 1 failed | 221, 2 skipped, 1 failed |

**This run had the three engines at once,** and not one at a time as the rule says. The later runs had one engine at a time. Other sessions loaded the container throughout, with load averages from 15 to 56.

**`verify`:** run `52015395708` passed on this head, in Chromium only. `narrow-code` passes there, 63 of 63.

## The mutations

Each changes one rule of the built stylesheet, and was repeated in the three engines. The counts are the same in each.

| Mutation | Whose | Fails |
| --- | --- | --- |
| The wrapping of long words removed | The plan's | NC1's long word |
| The end tag drawn inline | The report's | NC1 on 12 pages, NC5 |
| What an element holds drawn inline | This review's | NC1 on 26 pages and the long word, NC3, NC5 |
| The start tag drawn inline | This review's | NC1 on 3 pages |
| The attribute drawn inline | This review's | NC1 on 28 pages and the long word, NC3, NC5 |

**Not repeated:** the feature proof's other mutations, because the repair doesn't touch what they remove. Its [output](checks/mutations.txt) has them in the three engines. No mutation is read from the implementer's record alone.

## Failures outside the unit

**Rows of CC4 that load a page in parts fail on a busy machine, in Firefox and in WebKit.** #1075 has these rows since its amendment 1, so this is evidence for it and not a new finding.

- **The base fails too.** I ran the 14 rows four times in each of the two engines, with this head's site and with the site built from `main`'s sources, in turns. The base had 4 failures and the head 3, all in runs at load averages from 38 to 52. At loads under 35, the head failed in 3 of 21 runs, and the base in none of its 5, which is too few to compare. The unit doesn't change the section bar, its script or the rows.
- **WebKit fails as Firefox does.** #1075 has one failure, in Firefox, and says that no engine was run after it.
- **It can still stop this pull request in the merge queue,** which runs both engines. #1075 found no such failure in 34 jobs of each on CI.

## Not read

- The head merged with `main` after `58ebc6642`.
- A real phone, assistive technology and print, as in the feature proof.
- **Baselines:** no visual row changes, and no proposal is recorded. No inspection is owed.

The [readings](checks/recheck-readings.txt), the [mutations' texts](probes/recheck-mutations.json) and the [probe](probes/recheck-text-element.ts.txt) are beside this report.
