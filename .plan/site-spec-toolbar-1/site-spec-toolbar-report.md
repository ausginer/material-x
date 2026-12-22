# The /spec/ toolbar's implementation report

**Written 2026-12-21 by the implementer,** on `repo/site-spec-toolbar-1` from `e238b7f2b`, for #891, from the [plan](site-spec-toolbar-plan.md), [`repo:RD-212`](../decisions/RD-212.md) and [`repo:RD-213`](../decisions/RD-213.md). The plan's work is complete, and none of its stop conditions was met.

**The unit builds (b) of [`RD-212` Q1](../decisions/RD-212.md#q1--which-colours-do-the-toolbars-buttons-have),** Material's toolbar colours with one emphasised action. The coordinator relayed that as the owner's answer during the work. _Copy as Markdown_ has `color="filled"`, and the choice, the download and _Original_ have no `color`. The architect records the answer in the decision.

## What changed

- **The page,** `src/pages/spec/[...address].astro`: the `<div>` is an `mx-docked-toolbar` named _Page tools_, and the choice is named _View_.
- **The sheet,** `src/styles/spec.styles.css`: the page rounds the toolbar and lets it wrap, and the space after the choice puts the actions at the inline end.
- **The entry,** `src/spec/spec-entry.ts`: it imports the toolbar.
- **The serializer,** `src/snapshot/page.ts`: it removes `tabindex="-1"` from each `<a href>` of a serialized root.

The toolbar [at 1280px](checks/unit-1280.png) and [at 360px](checks/unit-360.png). Its boxes at six widths are the prototype's ([`unit-widths.txt`](checks/unit-widths.txt)).

## Rows

TB1 to TB3 and TB5 are in `tests/rows/spec-page.node.test.ts`, and TB4 in `tests/rows/snapshot.node.test.ts`. The site's whole suite passed in Chromium at `ebdad94da`: 22 files, 747 rows. The rows of SP8, SP9, SP13, #838 and #850 are unedited.

- **TB1's roles are read in Chromium alone,** because they are the elements' internals' and only Chromium's accessibility tree gives them to a row. Its other row, on the built HTML, runs in each engine.
- **TB4's upgrade is read in both orders** of definition, the containers first and the items first.

## Witnesses

Each mutation was built and read by the TB rows in Chromium ([`witnesses.txt`](checks/witnesses.txt)), then reverted. The last two were read on 2026-12-22, with [TB2's added readings](#tb2s-added-readings-2026-12-22).

| Mutation | Rows that fail |
| --- | --- |
| The `<div>` in place of the toolbar | TB1, and TB2 at 1280, 360, 600 and 840px, TB3, and TB4's two upgrade rows |
| The toolbar without wrapping | TB2 at 320, 360, 600 and 840px, alone |
| The choice without the space after it | TB2 at 1280px, alone |
| Each action in an element of its own | TB3, and TB1, TB2 at 1280px, and three rows of TB4 |
| The serializer's rule removed | TB4, all five rows, alone |
| Another padding on the undefined toolbar | TB5, its four rows on the page of the copy, alone |
| The toolbar's import removed | No row runs: the build fails |
| The page's `border-radius` removed | TB2's row on the corners, at 1280px, alone |
| The page's `justify-content` removed | TB2 at 360, 600 and 840px, alone |

**Two results differ from the plan:**

- **The `<div>` and the wrapped actions don't fail their row alone.** Each takes away the element, or the toolbar's hold on its buttons, that the other rows also read. So no witness fails TB1 or TB3 alone.
- **The import isn't TB1's witness.** The snapshot refuses the build before any row, with _"mx-docked-toolbar.spec-toolbar is still undefined"_ for the pages of the copy.

## TB2's added readings, 2026-12-22

The [ruling on the feature proof](site-spec-toolbar-plan.md#ruling-on-the-feature-proof-2026-12-22) asked for both, on `e561fc5f5`, which has `main` at `a016182f9`. The change is in `tests/rows/spec-page.node.test.ts` alone, and no file under `src/` changes. Both readings hold on the unit's code.

- **The corners,** in a row of their own at 1280px: the computed radius of each of the toolbar's four corners is 32px.
- **The later rows,** in the rows at 360, 600 and 840px: in each row after the first, the space between one control's target and the next one's is 4px. Without the page's `justify-content` it is 51px at 360px, 43px at 600px and 27px at 840px.

Unmutated, the TB rows of `spec-page` and `snapshot` pass in Chromium, 23 rows, and so does the whole of `spec-page`, 73 rows.

## Measurement

The HTML of `components/navigation-rail`'s page, from builds of `e238b7f2b` and of this unit, gzipped with `gzip -9`:

|            | Raw       | Gzipped  |
| ---------- | --------- | -------- |
| Before     | 453,385 B | 47,258 B |
| After      | 457,006 B | 47,907 B |
| Difference | +3,621 B  | +649 B   |

## Open

- **#884** merged first, so TB4 is owed again on the component pages. `verify` on the head that has `main` and the added readings reads it.
- **A recheck** of the added readings, with their two mutations in the three engines, as the ruling says.
- **Not read:** Firefox and WebKit, which CI runs, and what the plan lists under _Not read_.
- **Found by the architect, not repaired here:** the example of `docked-toolbar.mdx` that does nothing, under _Found on the way_ in the plan.
