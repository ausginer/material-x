# What the placeholder stands for — plan

**Status: decided on 2026-12-07 as [`drag:DRD-74`](../decisions/DRD-74.md), on the owner's answer (a) to Q1. #289 is its unit, at revision 1, for an implementer.** Planned on 2026-12-07 by the architect, on `drag/placeholder-footprint-1` from `main` at `614c22266`, for [#289](https://github.com/ausginer/material-x/issues/289) (`drag:DRF-57`), on the coordinator's task. The entry's text on `main` was revision 0 of #289's contract. This plan has the readings that the entry listed as _not read_, the architect's ruling on a visual that isn't the item, and the owner's question, kept as it was asked. The decision holds the properties, the answer and the ruling on P1, and #289's body holds the witnesses. This plan holds no property of its own. _(Until the decision, the status said: "planned … Q1 is the owner's and is open. The decision is minted as a `DRD-` once he answers, and nothing is implemented before then.")_

## Readings

A probe of the first frames, in Playwright's Chromium, Firefox and WebKit, with the source at `614c22266` ([probe](probes/footprint-probe.browser.test.ts.txt); readings for [Chromium](checks/footprint-chromium.txt), [Firefox](checks/footprint-firefox.txt) and [WebKit](checks/footprint-webkit.txt)). Rows animate for an hour, so a change of 1 px or more in a row's center between two frames is a jump. Each list runs with the library's placeholder (_bare_) and with a rule `[data-drag-placeholder] { <the visual's margins> }` (_mirror_). The rule draws what a placeholder with mirrored margins would draw. Six cases a list: a key move down and up committed at once, a key move rejected, the first frames of a pointer lift, a committed pointer drop, and `Escape` at rest. There is no landing, because a landing moves the visual and not the rows.

1. **Mirrored margins collapse as the item's margins did.** In a block column with `margin: 8px 0` on each row, the mirrored list has no jump in any of the six cases, in the three engines. The bare list jumps 8 px at `Escape`, and its pointer drop fails the suite's geometry oracle, which `DRI-14` places outside `y()`'s term. The mirrored list doesn't fail it.
2. **Margins in a grid, and in the other lists:** every list whose rows have margins and whose visual is the item jumps when bare and holds when mirrored, in the three engines: 20 of 36 bare cases jump, and none of the 42 mirrored cases, counting the visual with margins of its own in 3. The jump is the margin, 8 or 16 px, at a lift, a key move, a drop and `Escape`. It happens with one-sided margins in a block column and in a one-column grid, with margins on both sides in a flex column, and with `xy()` in a wrapping flex list. A multi-column grid whose tracks have a fixed size absorbs the margins, and holds either way.
3. **A visual that isn't the item leaves the item in the list as a box.** The placeholder goes beside the item, so the list has one box more for as long as the visual is lifted. Mirrored margins don't change that:
   - **An item with a footprint of its own** (6 px of padding) jumps by that footprint where the consumer's commit moves it: 12 px on a key move and on a drop in a block column. The first frames of a pointer lift hold there, because the placeholder and the item's padding take the item's old space together.
   - **A gap** adds one more gap beside the extra box, so a pointer lift, a drop and `Escape` jump 8 px in a flex column or a wrapping list with `gap: 8px`. This holds even for an item with no size of its own.
   - **A grid** gives the extra box a cell, so the next rows move to the next cells: 240 to 360 px at a lift, a key move, a drop and `Escape`, in the three engines, also with no size of its own.
   - **WebKit, with `xy()`,** in a wrapping list with a gap: 80 to 306 px, where Chromium and Firefox jump 8 to 32 px. Whether this is the item that keeps its width in WebKit, which `DRD-72`'s last note mentions, wasn't read.
   - **A visual with margins of its own, in an item with no footprint,** jumps by those margins when bare and holds when mirrored. So the margins to mirror are the visual's, whether or not the visual is the item.
4. **The pointer drag's first frames after the lift,** which the entry left unread for a visual that isn't the item: they hold in a block column, and they jump by the gap or by a cell in the lists of 3.

**The cost of mirroring,** from two trial edits that were measured and reverted ([reading](checks/size-trials.txt)). Brotli, against `main`:

| Composition | Trial in sortable only | Trial in the lift |
| --- | --- | --- |
| `sortable + y` | +45 | +37 |
| `sortable + xy` | +48 | +38 |
| `complete` | +40 | +34 |
| `draggable + lift`, `freeDrag` and the examples that lift | 0 | +29 to +33 |

The lift already reads the visual's computed style at the grab. By reading, a read placed before that one, with no write between them, costs no second style recalculation. That wasn't measured. Neither trial is a design.

## What the placeholder stands for

**The lifted visual, and never the item.** The placeholder has the visual's border box today, and with Q1 (a) also its margins. With a visual that isn't the item, the item stays in the list, holds the visual and keeps its box, its cell and its gaps. No form of the placeholder removes that box. Only a style on the consumer's item could, and none is adopted:

- **Hiding the item** (`display: none`) hides the lifted visual with it.
- **`display: contents` on the item** gives it no box, and the item keeps focus through a key move (`DRI-12`). An element with no box loses its focus and, in some engines, its role.
- **Moving the item in place of the placeholder** is a write to the consumer's order, which `DRI-14` leaves to the consumer.

**The architect's ruling, which holds with either answer to Q1.** It answers the entry's required property in its second branch: the contract says which lists the property doesn't hold for, and why. With a visual that isn't the item, the rows are drawn without a jump only where the item takes no space without its visual and adds no gap. That means no padding, border or size of its own, in a list with no gap, and not a grid. Elsewhere the rows jump at a lift, a key move, a drop and a release, by the item's footprint, by a gap, or by a grid cell. In a grid, that is a row to the next cell. `DRI-22`'s limit and the README's item _Row animations and the placeholder_ say so, together with the remedy: make the item the visual, or give the item nothing of its own outside the visual.

## Q1, for the owner — who gives the placeholder the rows' margins?

The placeholder has the size of the lifted visual and no margins. In a list whose rows have margins, every lift, key move, drop and release moves the rows by the margin: 8 to 16 px in the lists read, in the three engines. A rule `[data-drag-placeholder] { margin: … }` that matches the rows removes every one of those jumps. The question is whether the library writes those margins or the consumer does.

- **(a) The library, recommended.** At the grab, the library reads the visual's computed margins and writes them inline on the placeholder with its size. It does so on the default placeholder and on a factory's.
  - **Cost:** about +40 to +48 B of Brotli in each sortable composition, and nothing in `freeDrag` or `draggable` (the trial in sortable only). One more computed-style read at activation, which shares the lift's style recalculation.
  - **The placeholder's margins are no longer the consumer's.** A consumer who wants other margins on the placeholder needs `!important`. Nothing in the repository sets them today, and `@ydinjs/drag` is unreleased.
  - **Gains:** every margin case read holds without the consumer's CSS. `y()`'s term for a block column with collapsing margins holds by default. The README's instruction goes, and so does the limit's margin half.
- **(b) The consumer, as today.** It costs 0 B. The rule gives the same rendering (it is the probe's _mirror_), and the README and `DRI-22` keep the instruction. A list that leaves it out jumps 8 to 16 px at every lift, key move, drop and release. A block column with collapsing margins also stays outside `y()`'s term, where a pointer resolution can disagree with a fresh measurement.

**Why (a).** Rows with margins are an ordinary list, and in such a list the library's default draws a jump at every operation. The fix is the library's own term: `DRI-14` already names the placeholder's margins as what makes a collapsing column meet `y()`'s term. For about 45 B, the default draws what the consumer's rule draws, and a consumer who has read the README gains nothing it lacked before. `mx-sortable-list` needs neither, because its rows have no margins. Choose (b) if the owner holds that one CSS line in the consumer's sheet is the better price.

## After the answer

- **The decision** is minted with the next `drag:DRD-` number from `.scripts/next-id.sh`, recording the answer, the ruling above and the costs. It names #289, and #289's body takes the finding form at revision 1: it names the decision's properties and holds their witnesses.
- **Witnesses,** in drag's browser suite, run in the three engines, with displacement composed and no `[data-drag-placeholder]` rule. The lists are a block column with `margin-bottom: 8px`, a block column with `margin: 8px 0`, and a wrapping `xy()` list with `margin: 4px`. Each reads that no row moves 1 px or more between two frames in a key move committed at once, the first frames of a pointer lift, a committed pointer drop, and `Escape` at rest. With (a), each fails before the repair. With (b), the rows carry the consumer's rule and guard the rendering, and no row witnesses a repair.
- **The texts that the implementing unit amends:** `DRI-22`'s limit (the ruling above, and with (b) the margin instruction), `DRI-14`'s _Geometry_ paragraph on collapsing margins with (a), the README's item _Row animations and the placeholder_, `y()`'s JSDoc in `sortable/y.ts`, and with (a) the size ceilings by the bench's reading.
- **Size of the work:** with (a), a change in `sortable` and its rows, small. With (b), the texts and the guard rows, small.

## Not read

Safari, touch and a pen. A factory's placeholder with margins of its own. Rows whose margins differ from one another: with (a), the placeholder has the dragged visual's margins, which is what the dragged row took with it. Right-to-left lists and other writing modes, transformed ancestors, a scrolling list. Why WebKit's `xy()` jumps are larger. A form of (a) smaller than the trials.
