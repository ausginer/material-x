# PR #1314, the recolor bar on Home has ordered lines at each window width (#1278): feature proof

**Files were read at** `ded84db8f`, the head of `repo/recolor-bar-1`, against the merge base `cef71505a`. The mutations changed only the built sheet in the worktree, and it was restored.

**Governing record:** [#1278](https://github.com/ausginer/material-x/issues/1278) revision 3, whose body names no decision. The implementer's [note](../../recolor-bar-1/recolor-bar-note.md) and the pull request's description were read as claims. The owner accepted the look, so this review doesn't judge it.

**Verdict: the four properties of #1278 hold in Chromium, Firefox and WebKit. There is one tier C finding, on the pull request's description, and nothing blocks.**

## Findings

### The description says more of the rows than they show (`reviewer-1`, tier C)

- **Current behavior:** the description of #1314 says that the 16 new rows "fail on the old sheet and on four mutations".
- **Why it is a problem:** 12 of the 16 fail on the old sheet, and each mutation fails between 1 and 11 of them. A reader of the description takes the four rows at 320, 480, 1200 and 1280px for witnesses of the defect. They are guards of what was right before.
- **Evidence:** [readings](checks/readings.txt) §3. The implementer's note and [witnesses](../../recolor-bar-1/checks/witnesses.txt) say it correctly.
- **Required property:** the description claims for the rows only what the record shows.

## What holds

Each reading is in the three engines unless it names one, and the engines agree at every width.

- **Property 1.** At each 1px from 320 to 1440px, the bar is on one line, or the label is alone on the first line and each line under it begins at the start edge, in the page's order. This was read with one selection of each variant, and _Vibrant_ changes its lines at other widths than the other two. With each of the 12 selections it holds at 16 widths, most of them beside a change of the lines.
- **Property 2.** In the same readings, the text is at the end edge when the bar is on one line. Otherwise it begins its line or is 24px after the switch.
- **Property 3.** No width has more lines than the one before it. It also holds from 590 to 610px and from 1190 to 1210px with 12, 15 and 17px less room, as a classic scrollbar takes it, and at each width in Chromium with its own scrollbar.
- **Property 4.** From 320 to 494px and from 1200 to 1920px, the bar and its parts have the same boxes as with the rules of `cef71505a` at each 1px, in both schemes. The label's and the swatches' containers are wider and paint nothing. The pixels are the same at the nine widths that were compared.
- **The widths in the contract's recommendation** are right: four lines or fewer from 369px, three from 705px, two from 1026px and one from 1200px.

The contract lists a larger text size as not read. In Chromium, a root font size of 125% or 150% leaves the bar's lines as they are, because its text has sizes in pixels.

## Affected files

`home.node.test.ts` has the new rows, and `picker.node.test.ts` tests the bar. Both ran here from a fresh build, one engine at a time.

| Engine   | Pass | Skipped | Fail |
| -------- | ---- | ------- | ---- |
| Chromium | 215  | 0       | 1    |
| Firefox  | 215  | 1       | 0    |
| WebKit   | 199  | 13      | 0    |

**The failure isn't this unit's.** `picker.node.test.ts:1908`, the row with a stored theme, reached its limit of 30 seconds once in Chromium. It runs at 1280px, where the unit changes no box and no pixel. It then passed 10 times of 10 with the unit's sheet and 10 of 10 with the old one, in under 4 seconds each, and it passes in Firefox, in WebKit and in `verify`. Other sessions were using the machine, but I didn't establish the cause. No open issue names this row.

`verify` passes on this head in [run 52816090990](https://github.com/ausginer/material-x/actions/runs/52816090990), in Chromium alone.

## Mutations

**Repeated in the three engines.** The same rows fail in each engine.

| Mutation | Rows of 16 that fail |
| --- | --- |
| `old`: the rules of `cef71505a` | 12 |
| `no-label-line`: the label has no line of its own (property 1) | 11 |
| `end-margin-always`: the text's automatic margin at each width (property 2) | 11 |
| `no-swatch-line`: the swatches have no line of their own under 600px (property 3) | 1, the count of lines |
| `label-always-alone`: the label's own line from 1200px too (property 4) | 2 |
| `no-end-margin`: no automatic margin from 1200px | 2 |
| `wide-from-1100`: the wide rules begin at 1100px | 2 |
| `swatch-line-always`: the swatches' own line at each width | 2 |
| `centered-lines`: the lines are centered under 1200px | 11 |

`no-label-line` and the last three are this review's. **Read from the implementer's record alone:** none.

## Outside this unit

With a scrollbar of 15px, the variants' buttons go a few pixels into the bar's end padding in windows from 362 to 367px. The boxes are the same with the old rules, and the page doesn't scroll sideways.

## Not covered

- Safari itself, a real tablet and a browser's zoom.
- Firefox and WebKit with a scrollbar of their own. The room that one takes was emulated there.
- `verify` in Firefox and WebKit, which a pull request doesn't run.
- Images. The site has no visual rows, so the unit has no baselines proposal.
- The rows on a merge with `main`. Git merges the branch with `94a3538c4` without a conflict.

## Evidence

[Readings](checks/readings.txt), the [probe](probes/probe.ts.txt), the [mutations](probes/mutate.mjs.txt) and their [configuration](probes/rows.config.ts.txt).

## Recheck at `1a53e6030`

**Files were read at** `1a53e6030`. Since `ded84db8f` the branch has the merge of `main` at `223dbc631` (`572ed7dbc`), which moves Home to `/material-x/`, and one changed line: the rows of #1278 open `material-x/`.

**Verdict: the unit holds on the merged head in Chromium, Firefox and WebKit, and there is no new finding.** `reviewer-1` is closed: the description now says that 12 of the 16 rows fail on the old sheet, and that each of four mutations fails 1 to 11 of them.

**No row or text of the unit has an old address that breaks it.**

- **Rows:** each row of `home.node.test.ts` that opens Home uses `material-x/`, or a path from `CONTENT_PAGES`, which has the new addresses.
- **Description:** it says to open `/material-x/`, which is right.
- **Styles, note and issue:** the unit's rules and the note name no address of the site. #1278 links only to files on GitHub.
- **Probes:** the implementer's two probes and this review's open the server's root, which is a redirect to Home now. `rule-lines.ts` still gives its recorded lines in the three engines. This isn't a finding, because each record names the commit that it was read at.

The changed line has no witness of its own: with the old address the 16 rows also pass in the three engines, through the redirect. The new address is still right, because the rows then don't depend on the redirect.

**The affected file,** `home.node.test.ts`, whole and from a fresh build: 125 rows pass in Chromium and 125 in Firefox. In WebKit 123 pass and 2 are skipped, as before. `verify` passes on this head in [run 52845006815](https://github.com/ausginer/material-x/actions/runs/52845006815), in Chromium alone, with `picker.node.test.ts`.

**Mutations repeated in the three engines:** `old`, `no-label-line`, `end-margin-always`, `no-swatch-line` and `label-always-alone`. Each fails as many rows as in the table above. The other four are read from this review's first run, because the built sheet has the same name.

**Not covered:** `picker.node.test.ts` in Firefox and WebKit on the merged head, `bar-lines.ts` and this review's probe after the move, and the commits of `main` after `223dbc631`.

The readings are in [§7](checks/readings.txt), with the [configuration for the old address](probes/old-address.config.ts.txt).
