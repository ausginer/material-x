# Ruling on the feature proof of the scrollable tabs' first position

Ruled 2026-12-28 by an architect who didn't write [`repo:RD-270`](../decisions/RD-270.md), on [the feature proof](../reviews/tabs-scroll-1/feature-proof-claude.md) of #1214, read at `7f106dc37`, on the coordinator's task. The contract was #1173 r1 and #1174 r1. Revision 2 of each has the answers, and this record restates none of their properties.

**The four findings are right, and property 2 of `RD-270` stands.** The unit owes a repair in the tabs' code, two new rows, a change of one row and a format.

| Finding | Ruling | Where it is |
| --- | --- | --- |
| `reviewer-1`, tier A: a selected tab that the page adds before the first frame stays out of view | Accepted. The code is repaired | `RD-270` property 2, which now says it in words, and #1174's witnesses of properties 1 and 2 |
| `reviewer-2`, tier B: the row for an appended tab requires the opposite of property 2 | Accepted. The row does its steps after the first frame | #1174's witness of property 4 |
| `reviewer-3`, tier C: `scroll.astro` isn't formatted | Accepted. It is formatted | — |
| `reviewer-4`, tier C: the rail's guard fails in WebKit too | Accepted. The witness names no engine | #1173, _What happens_, property 1 and _Evidence_ |

## `reviewer-1`: which item the first frame shows

- **Correct use reaches it.** An application whose tabs change their layout with the window opens a new tab, selects it, and gets a bar without a selected tab when the window narrows. The later jump comes when the page closes the former tab.
- **The cause is one variable with two meanings.** `shown` is the place that the indicator's next motion starts from, and it rightly stays the former tab after the page deselects it. The first position needs another item: the one that is selected in that frame.

**The approach: the first position asks which item is selected when the frame is drawn, and `shown` stays the indicator's.** Two shorter repairs were tried, and each breaks something ([readings](checks/feature-proof-ruling.txt), [probe](probes/feature-proof-ruling.browser.test.ts.txt), the same for both elements and in the three engines):

| State of the source | Former tab deselected in the task that adds the new one | Former tab deselected a frame later | The page selects a tab and then deselects the former | The indicator's motion after the page deselects the former tab, adds an unselected one and selects another |
| --- | --- | --- | --- | --- |
| `508dbd585` | out of view | out of view | in view | from the former tab |
| A: `shown` is read again when it isn't selected, the review's experiment | in view | **out of view** | in view | **none** |
| B: the first selected item, for each scroll | in view | in view | **720px out of view** | from the former tab |
| C: `shown` while it is selected, and else the first selected item | in view | in view | in view | from the former tab |

- **A isn't enough,** because the container reads its items when the new tab joins, and not when the page deselects the former one. It also takes away a motion that the code has without it, which `RD-160` property 8 asks for.
- **B breaks property 1** while two tabs are selected. A page that selects the new tab first passes through that state, and no row read it.
- C shows that one read can meet all four. The code is the implementer's, and C isn't a draft of it.

**After the repair, a bar at its end still moves when the page removes a tab.** With the review's experiment, its case `m` goes from 1093 to 1026, because the content gets shorter and the browser limits the position. The selected tab stays in view and the element scrolls nothing, so it isn't against property 4.

## `reviewer-2`: the row, or property 2

**Property 2 stands, and the row changes.** The row is from before the unit, when a bar had no first position, and it reads that an appended tab isn't taken for one that the page selects. Before the first frame nobody has seen the bar, so it has no position to keep, and a tab bar that opens without its selected tab is what #1174 is about.

- **The row's own subject holds after a frame has drawn the bar:** the same steps leave the bar at 0 in the three engines, also with C. They move it to 1093 when an appended tab counts as a new selection (state D), so the row keeps its witness.
- **The two other rows of the group stay unchanged.** They pass with the review's experiment.

**Rejected: a narrower property 2,** which leaves out an item that the page adds before the first frame. It would keep `reviewer-1` as the rule, and the later jump with it.

## `reviewer-4`: the rail in WebKit

The row and its mutation don't change. The witness now names no engine, and _Evidence_ has the review's readings: with the former marking, the rail moves on the fixture in Chromium and WebKit, and on the site in Chromium alone. In Firefox it moves on neither, so the mutation fails no row there, and that isn't a finding. Why WebKit differs between the two pages wasn't read.

## What the implementer owes

1. **The repair of `reviewer-1`,** by the approach above. It leaves the start of the indicator's motion as it is in each case that the table names.
2. **Three rows,** for each of the two elements, as #1174 r2 states them:
   - property 2: the former tab stays in the bar and is deselected a frame after the new one joins;
   - property 1: the page selects a tab and then deselects the former;
   - property 4: the existing row for an appended tab, after a frame has drawn the bar.
3. **Their mutations,** in Chromium: `508dbd585` and state A for the first, state B for the second, state D for the third. The report and its transcripts get them.
4. **`scroll.astro`,** formatted with `just fmt`. Then the format, lint and types of the changed files, because `verify` stopped before the last two.

A recheck follows, as the feature proof says.

## Not this unit's

**The indicator's motion starts at the wrong tab after the page adds a selected one.** The page deselects the former tab, appends a selected one, and later selects a third: the third's indicator moves from the first tab's place, not from the appended one's (section 4 of the readings, in the three engines). `RD-160` property 8 asks for the place of the item that was selected. The lines of `shown` are the same on `main`, so it is older than this unit. It is proposed as a finding of its own.

## What ran

- **Run:** the probe, in five states of `TabsCore.ts` and in the three engines. The format check of the unit's changed files, which fails for `scroll.astro` alone.
- **Read only:** the review's readings and transcripts, those of the rail among them, the unit's source and its rows.
