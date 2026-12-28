# PR #1162, the playground's code in a narrow window: feature proof

**Files were read at:** `bfe39d9b2`, the head of `repo/site-narrow-code-1` and of PR #1162. **Change reviewed:** from `b29dc48bf`.

**Governing records:** #1149; [`repo:RD-255`](../../decisions/RD-255.md) and the notes in `RD-172` and `RD-245` on the branch; the [plan](../../site-narrow-code-1/site-narrow-code-plan.md), with the rows NC1 to NC5. The [report](../../site-narrow-code-1/site-narrow-code-report.md) was read as a claim.

**Lens:** feature proof.

**Verdict: the six properties of `RD-255` hold in Chromium, Firefox and WebKit, and no finding asks for a change of behavior. Acceptance waits for `verify`, which failed on this head.** The failure is a time limit of the row SH1 that this unit doesn't cause (feature-3). The other findings don't block.

## Scope

- **Read:** the whole diff, the decisions' notes, the plan, its probe and the report.
- **The affected files, unmutated, locally in the three engines:** `narrow-code`, `highlight`, `components` and `code-card`.

  | File | Chromium | Firefox | WebKit |
  | --- | --- | --- | --- |
  | `narrow-code` | 63 of 63 | 63 of 63 | 63 of 63 |
  | `highlight` | 59 of 59 | 59 of 59 | 59 of 59 |
  | `code-card` | 24 of 24 | 24 of 24 | 24 of 24 |
  | `components` | 224 of 224 | 221, 2 skipped, 1 failed (feature-4) | 222, 2 skipped |

- **`verify`:** run `51984271506`, Chromium only, has one failure in 17527 tests, SH1. `narrow-code` passes there, 63 of 63.
- **Pictures read:** the code of Navigation rail at 412px in WebKit and at 1280px in Chromium, Bottom sheets at 412px in dark in Chromium, and Tabs at 360px in Firefox.
- **Baselines:** no visual row changes, and no proposal is recorded. No inspection is owed.
- **Not covered:** a real phone, assistive technology, print, and the head merged with `main`. The merge with `main` at `8c5457c5d`, which has #1146, has no conflict in Git. Nothing was run on it.

The runs used a copy of the tree, one engine at a time. Other sessions loaded the container, with load averages from 6 to 54.

## The properties

| Property | What was observed | Result |
| --- | --- | --- |
| 1, the lines | NC1 passes on the 29 pages. The first character of a line is at its column in Chromium and Firefox, and at most 0.09 of a character off in WebKit, at any depth | holds |
| 2, a long line | A probe read 35 widths from 360 to 598px on each page: no character is past the edge. A row that starts deeper than its line fails NC1 | holds |
| 3, from 600px up | NC2 passes at 600 and 1280px. `.code-block` and the pieces' classes are only in a component page's playground, so the site's other code can't change | holds |
| 4, the text and the copies | NC1, NC2 and NC4 pass. No row reads the last sentence, on a selection below 600px. A probe did: on each page the selection has the markup's characters, with line breaks in Chromium and WebKit and spaces in Firefox, as the decision says | holds |
| 5, the script's start tag | NC3 passes, and SH6 on every page | holds |
| 6, without scripts | NC5 passes | holds |

The report's size is right: 30 bytes more with gzip on average, and 56 at most.

## The two changes from the plan

- **The `>` without an element or a rule: right.** After an attribute, which is a block, the `>` has a line of its own in any case. Without attributes it stays beside the name. With the plan's element and rule put back into the built pages, no character moves, on 29 pages at 360, 412 and 599px in the three engines. The new witness, a `>` joined to the last attribute, fails NC1, NC3 and NC5 in each engine.
- **The test with a word of 80 characters: right, and needed.** Without it, no row reads that a long word wraps: with `overflow-wrap` removed, the 29 pages pass in Firefox and WebKit too, and this test alone fails, in each engine.

## The mutations

The [output](checks/mutations.txt) has the counts. NC1's count includes the long word.

| Mutation | Whose | Engines | Fails |
| --- | --- | --- | --- |
| An attribute's indentation removed | The plan's | three | NC1, NC3, NC5 |
| The `>` joined to the last attribute | The report's | three | NC1, NC3 on Cards, NC5 |
| The letter spacing left out of the indentation | The plan's | three | NC1 on 10 pages in Chromium and Firefox, on 23 and the long word in WebKit, and NC5. NC3 too in WebKit |
| The wrapping of long words removed | The plan's | three | NC1's long word |
| The styles applied at every width | The plan's | three | NC2 on 29 pages |
| The script's start tag without the pieces | The plan's | three | NC3 on Divider, SH6 on 24 pages |
| A `>` that the script always gives its own line | The plan's | three | NC3 on Cards |
| The button copying the selection's text | The plan's | three | NC4 |
| The layout only where scripting is enabled | This review's | three | NC5 |
| The later rows of a line deeper than its first | This review's | three | NC1, NC3, NC5 |
| The layout at 600px too; the layout not at 599px | This review's | Chromium | NC2 on 29 pages; NC1 on 29 pages |
| The code's whitespace kept | This review's | Chromium | NC1, NC3, NC5 |
| The rule of the texts removed | This review's | Chromium | **none** (feature-1) |

- **WebKit catches the letter spacing on more pages** because its indented lines are already 0.09 of a character to the left. The row's limit is a quarter of a character, so no page that is right is near it.
- **Read from the implementer's record alone:** NC5's witness as the plan has it, the pieces added by the script and not by the build. The scripting mutation above removes the same mechanism.

## Findings

### Finding feature-1: the rule that draws a text as a block changes nothing

**Tier C, on the plan and the code. Not blocking.**

- **Current behavior:** `components.styles.css` draws `.playground-text` as a block. What stands beside a text is always a start tag, an element's content or an end tag, each a block, so a text has a line of its own without the rule. The report removed the `>`'s element and rule for the same reason and kept this one.
- **Why it is a problem:** no row can protect the rule. Without it, each text's `<span>` in the pages serves only the selector of NC1's long-word test. The comment above the rules gives the reason for the `>` alone, so a reader takes the texts' rule for a needed one.
- **Evidence:** with the rule removed, 63 of 63 tests pass in Chromium. With the texts drawn inline, no character moves on the 29 pages at 360, 412 and 599px in the three engines.
- **Required property:** each piece and rule of the layout has an effect that a row reads, or the record says why it stays without one.

### Finding feature-2: the plan still has the `>`'s element and a witness that can't fail

**Tier C, on the plan. Not blocking.**

- **Current behavior:** the plan's _Approach_ lists the `>` among the pieces, and NC1's witnesses include _"the `>` left inline"_. The code has no such element, and that mutation passes every row, because it draws the same lines. Only the report says so.
- **Why it is a problem:** a later reader of the plan looks for a piece that isn't there, and repeats a witness that proves nothing.
- **Evidence:** the section on the two changes above.
- **Required property:** the plan's pieces and witnesses are those of the unit, or the plan says at that place what replaced them.

### Finding feature-3: SH1 reaches its time limit in `verify`, on this head

**Tier B, an unsound instrument. Not caused by this unit. It blocks the merge until `verify` passes.**

- **Current behavior:** SH1's test of the code blocks parses and walks all 115 built pages in one test with a limit of 30 s. In run `51984271506` it timed out.
- **Why it is a problem:** the test is near its limit on every branch, so it fails pull requests and entries of the merge queue whose code is right.
- **Evidence:** in seven other runs of the same day it took 17.4 to 29.5 s. The slowest was on `repo/documents-1`, which changes no file of the site. Here it passes in 4.0 s in Chromium, 5.4 s in Firefox and 4.8 s in WebKit. This unit adds 0.3% to the elements that it walks, and no processor time that the probe could tell from its own variation ([readings](checks/readings.txt)).
- **Required property:** the test passes on a site that is right, on the slowest processor that CI gives it, with room for the site's growth.
- **Not read:** whether #1124's jobs of the site's own give it that room.

### Finding feature-4: a row of CC4 can fail in Firefox on a busy machine

**Tier B, an unsound instrument. Not caused by this unit. Not blocking.**

- **Current behavior:** _"should draw as selected only the tab of the section shown in each frame of a load of #accessibility-title that arrives in parts, with the script held"_ failed once in Firefox. The row asks for a frame drawn during a fixed pause of the server, and that load had none.
- **Why it is a problem:** it is the weakness of #1075 in other rows. That issue names the rows of `serveInParts` under _Not read_.
- **Evidence:** one failure in the run of the whole file. Then the row and its two neighbors passed 15 of 15, at load averages of 16 to 22. The unit doesn't change the section bar, its script or the row. The base wasn't run.
- **Required property:** the row passes on a page that is right, however late the engine draws.

The [readings](checks/readings.txt) and the [probes](probes/) are beside this report.
