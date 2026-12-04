# `mx-badge` — plan

**Status: decided as [`repo:RD-98`](../decisions/RD-98.md), with no question open. Ready for an implementer.** Written by the architect on 2026-12-03, on the coordinator's task for #481, on `material-x/badge-1` from `origin/main` at `67ec4a685`. It is unit N1 of the navigation report (`.plan/navigation-1/navigation-report.md` on `material-x/navigation-1`), and #420's badge. Where the decision and this plan differ, the decision governs. Size: small.

**A unit of its own, on its own branch and pull request.** N2, the navigation bar (`repo:RD-99`, on `material-x/navigation-1`), places the badge, and writes its badge rows after this unit merges. Nothing here waits for N2.

## Readings

- **The page** [`components/badges`](https://m3.material.io/components/badges/specs), in the spec copy at release `2026-11-19_06-20-01`:
  - _Overview_: two variants, small and large. Anchor badges _"inside the icon bounding box, at the upper trailing edge of the icon"_. Limit content to four characters, including a **+**.
  - _Measurements_:
    - small: 6dp, 3dp radius;
    - large: 16dp tall, 8dp radius, 16dp wide with one digit, 16×34dp at the maximum count;
    - _"Large badge padding between badge and text container"_: 4dp;
    - the offsets from the icon, which the host uses (`RD-99`).
  - _Container_: _"Small badge with no text"_, _"Large badge with text"_. _"As the number count increases for large badges, their width expands, but keeps the same placement."_
  - _Label text_: _"Truncate badge labels as needed"_ is the page's guidance to the product. The text it shows is at most four characters.
  - _Accessibility_, _Labeling elements_: _"The accessibility label for a badge item will be read after its navigation destination. Any numerical badges will have their number read, while non-counting badges will simply announce **New notification**."_
  - _Visual indicators_: badges keep at least 3:1 contrast with the default colours.
- **The store's set** `md.comp.badge`, 13 tokens, none deprecated:
  - `size` 6px, `shape` and `large.shape` `corner.full`;
  - `color` and `large.color` `error`;
  - `large.size` 16px;
  - `large.label-text.*` `label-small`, and `large.label-text.color` `on-error`.
- **material-x at `67ec4a685`:**
  - `top-app-bar/` reads slotted content with `useHasSlottedPolyfill`;
  - `icon/icon.ts` hides an icon's text from the accessibility tree;
  - `tests/support/input-commands.node.ts` emulates forced colors;
  - `SwitchCore.browser.test.ts` reads an accessible name with `toHaveAccessibleName`.

## The element

|  |  |
| --- | --- |
| Tag, entry | `mx-badge`, `badge/badge` in `files.json`, typed in `react.ts` |
| Attribute | `label`: the text it announces in place of its visible text |
| Slot | The default slot, for the badge's text |
| Custom state | `large`, while it has text. A page styles a small badge as `mx-badge:not(:state(large))` |
| CSS properties | `--md-badge-color`, `--md-badge-label-text-color` |
| Parts, events, methods | None |

**The JSDoc and the page say** that the colours keep 3:1 contrast, and that the text is at most four characters. They say that a host places the badge, and that a small badge needs `label` to be announced.

## Required properties and their witnesses

Each row compares rendered values with tproc's as the `test-visual-contract` skill says, or with a literal that cites the official page. The rows name no engine.

| # | Property (`RD-98`) | Witness |
| --- | --- | --- |
| B1 | **The variant follows the text.** An empty badge, and one with only white space, is small. One with `3` is large. Setting and removing the text switches it, and so does a text node added later. | Browser rows on the `large` state and the rendered size. They fail if the variant reads only at connection, or treats white space as text. |
| B2 | **Small:** `size` square, a full radius, `color`. | A spec row. |
| B3 | **Large:**<br>• `large.size` tall, and as wide as that with `3`;<br>• with `999+`, the inline padding is 4px on each side, the text is on one line, and `scrollWidth` ≤ `clientWidth`;<br>• radius full, `large.color`, and the label's type and colour from `large.label-text.*`. | A spec row for `3`, and one for `999+`. They fail with wrapping, clipping or another padding. The 4px is a literal that cites _Measurements_. |
| B4 | **No position of its own.** In a static flow, the badge is laid out in flow: its `position` is `static`, and it has no offsets or transforms. | A browser row. |
| B5 | **What it announces.** An anchor that holds the text `Inbox`, then a badge:<br>• with `3`, its name is `Inbox 3`;<br>• with `3` and `label="3 unread"`, it is `Inbox 3 unread`;<br>• with no text and `label="New notification"`, it is `Inbox New notification`;<br>• with no text and no `label`, it is `Inbox`.<br>The badge's host has no role. | Browser rows with `toHaveAccessibleName`. They fail if the visible text is read beside `label`, or `label` isn't read. |
| B6 | **Forced colors.** Under emulated forced colors, each variant has an outline or border of non-zero width whose colour isn't transparent. | A spec row with the existing emulation command. The witness is that it fails with the edge removed. |
| B7 | **The CSS properties.** `--md-badge-color` and `--md-badge-label-text-color` set on the badge change the fill and the label's colour. | A spec row. |

**Witnesses for the implementer's report, in Chromium:**

- the variant read once at connection: B1 fails;
- the slot not hidden from the accessibility tree when `label` is set: B5 fails;
- the forced-colors edge removed: B6 fails;
- `nowrap` removed: B3 fails.

**Engines.** B5 reads the accessibility tree across a shadow root, and the browsers build it differently, so the unit asks for a feature proof.

**Note on B5's witness, 2026-12-04, by the architect,** on the [feature proof](../reviews/badge-1/feature-proof-claude.md)'s reviewer-2. The witness cell above claims too much. `toHaveAccessibleName` computes the name in page script, with `ivya`, and doesn't read the engine's own tree. So B5's name rows fail when the slot isn't hidden or `label` isn't read, in each engine. They can't fail for a defect that only an engine's own tree has. WebKit has one: it ignores `aria-hidden` on an element whose `display` is `contents`. With the slot's `display` removed, WebKit's own tree reads `Inbox 3 3 unread` ([probe](../reviews/badge-1/b5-engine-names.ts), reading 3: the `contents` rows of [`b5-engines.txt`](../reviews/badge-1/checks/b5-engines.txt)), and every name row passes.

- **The gate holds the mechanism,** as it does for `mx-icon`'s slot (`IN-2` and `IN-5` in [`00-index.md`](../00-index.md), under `RF-137`). The row _should give its slot a box_ fails when the slot's `display` is `contents`, in every engine. Its witness is the slot's `display` removed.
- **The row expects any value but `contents`,** not `inline` as `mx-icon`'s row does. The host is `inline-flex`, so the slot is a flex item and its `display: inline` computes to `block`. The property is that the slot has a box, and any value but `contents` gives it one. A row that expected `block` would fail when the host's own `display` changed, while the property still held.
- **Firefox's and WebKit's own trees aren't read by the gate,** because the repository's rows can't read them. The probe above and its reading 3 are the evidence that B5 holds in those trees, at `b967d8bcf`. Chromium's own tree was read by the implementer's [CDP probe](probes/cdp-name.browser.test.ts).

**Ruling on owner-1, 2026-12-04, by the architect.** The owner found the large badge's digits set high in the proposed baselines. The [report](badge-report.md)'s fix is `text-box: trim-both cap alphabetic` on the slot, and it needs no decision and no question for the owner.

- **It is within the floor.** Before 1.0.0, material-x uses any feature that is Baseline today, newly or widely available (`CONTRIBUTING.md`, _Language and platform_; `repo:RD-20`). `text-box` became Baseline newly available with Firefox 154, after Chrome 133 and Safari 18.2, as web.dev's roundup of August 2026 and caniuse give it. The test engines' Firefox 159 and WebKit report it supported.
- **It changes no property.** `RD-98` and this plan state the badge's height, padding, width and one line, and nothing about where the digits sit in the line. The report reads those measurements as unchanged. The centring is a rendering correction. V1 and V2 hold its pixels, in the engine that the visual project runs, and their baselines #493 recorded at `0938d0d7a`, with the fix.
- **The gate holds the trim in every engine,** as it holds B5's mechanism. The trimmed slot is shorter than its line and centred in the badge, and the untrimmed slot is as tall as the badge, so the slot's box tells the two apart. A browser row in `badge.browser.test.ts`, _should trim its text's line to the cap height and centre it_, on a large badge with `3` and one with `999+`:
  - the slot's height, read with `getBoundingClientRect()`, is less than its computed `font-size`. A box from the cap height to the alphabetic baseline is shorter than 1em in any font, and the untrimmed slot is the line, which `large.label-text.line-height` sets above the font size;
  - the gap from the badge's border box to the slot's box above and the gap below differ by at most 1px.
  - **Its witness is M14,** the slot's `text-box` removed: the height fails in each engine. The gaps' witness is `align-items: flex-start` on the host, in the report's Chromium run.
- **Corrected 2026-12-04, by the architect,** on recheck-1 of #492's recheck at `b6602c134` (`.plan/reviews/badge-1/recheck-claude.md`, its readings 2 and 5). The second bullet ended _"No layout row can hold it, as the report says."_ The report's reason, that the untrimmed slot fills the line box and is centred too, describes the untrimmed slot only. Trimmed, the slot is 7.2px to 8px tall and 4px to 4.4px from each edge in the three engines, and untrimmed it is 16px with no gap. Without a row, M14 failed V1 and V2 alone, which run in Chromium. The ruling had no third bullet.

## Visual rows

`tests/badge/badge.visual.browser.test.ts`, which adds two baselines and changes none. The pull request opens with `record-baselines` once the rows are in.

- **V1:** a small badge, a large badge with `3`, and one with `999+`, on `surface`.
- **V2:** V1 in forced colors.

## Rows by layer

| Layer | File | What |
| --- | --- | --- |
| node | `tests/support/visual-contracts.node.ts` and its test | `badge` registered from `badge/styles/tokens.ts`'s exported signal |
| spec | `tests/badge/badge.spec.browser.test.ts` | B2, B3, B6, B7 |
| browser | `tests/badge/badge.browser.test.ts` | B1, B4, B5, and the trim of the ruling on owner-1 |
| visual | `tests/badge/badge.visual.browser.test.ts` | V1, V2 |
| suites that list elements | `tests/axe.browser.test.ts`, `traits-baseline.browser.test.ts`, `preflight-restore`, `package-entries.node.test.ts`, `manifest-exports.node.test.ts` | `mx-badge`, as each suite lists the others. It is no press target |

## Documentation pages

**`src/badge/badge.mdx` and `badge.stories.tsx`:**

- the two variants, by text;
- the four-character limit;
- `label`, with a small badge's `"New notification"` given in the page's language;
- that a host component places the badge, and the navigation item is the first;
- the CSS properties, with the 3:1 contrast that Material asks for.

The stories show the badge on its own and on an `mx-icon`, in a wrapper whose style the story states. That wrapper is the story's, and the page says the host's slot is the supported place.

## Work

1. `src/badge/badge.ts`, `badge.tpl.html`, `styles/tokens.ts`, `styles/main.styles.css`.
2. `files.json`, the package's exports through the usual build, and `react.ts`.
3. The rows, the visual rows, and the documentation pages.
4. A report in this directory: the witnesses' failing rows, the size reading for `badge/badge` and `complete`, and `verify`'s state on the head.
5. `RD-98`'s status sentence once the pull request has its number.

## Size

No limit applies before the first release (`repo:RD-24`). The report gives Brotli by composition (`CONTRIBUTING.md` §15).

## Stopping boundary

The implementer stops and returns to the architect if any of these happen:

- an engine reads the visible text beside `label`, or doesn't read `label`, and no template fixes it;
- the variant can't follow a text change without polling;
- a row needs an engine condition.
