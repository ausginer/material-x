# #677's feature proof: components' summaries, and inline Markdown in Storybook

The reviewer's feature proof of pull request #677 (`Fixes #676`). It reviews branch `material-x/doc-summaries-1` at **`886f976c3`**, from `main` `f5b0ee879`, against [#676 r1](https://github.com/ausginer/material-x/issues/676). The body names no decision. The owner answered Q1 with (a): a page shows the summary alone.

**Verdict: accepted at `886f976c3`.** The owner merges it, because it changes `.storybook/`.

- **`verify` 48534419181 passed on that head.**
- One finding, `reviewer-1`, tier C, which doesn't block. No row holds property 1's description for an element other than `mx-link-card`, so a description left in an `@description` tag passes every row. `mx-snackbar` on #673 has one.
- Nothing is routed to the architect.

## Scope

- **Read:**
  - the diff: the class JSDoc of 33 elements; `.storybook/docs/InlineMarkdown.tsx`, `SummaryOrWarning.tsx` and `ApiTables.tsx`; the two new rows of `tests/manifest-exports.node.test.ts`;
  - the implementer's [report](../../doc-summaries-1/report.md), its [manifest reading](../../doc-summaries-1/checks/manifest-witness.txt) and its [page reading](../../doc-summaries-1/checks/docs-read.txt).
- **Runs, in slot e at `886f976c3`, after `aube exec nx run-many -t build`:**
  - `tests/manifest-exports.node.test.ts`, 44 passed;
  - the rows on the 33 sources' JSDoc as at `f5b0ee879`, and two mutations ([`checks/mutations.txt`](checks/mutations.txt));
  - the moved JSDoc compared with the base's, file by file ([`checks/jsdoc-moved.txt`](checks/jsdoc-moved.txt), [probe](probes/jsdoc-moved.ts));
  - Storybook built with `nx run @ydinjs/material-x:docs:build`, served under `/material-x/`, and every docs page read in Chromium ([`checks/read-pages.txt`](checks/read-pages.txt), [probe](probes/read-pages.ts)). The same reading was made of a build whose two Storybook components are as at `f5b0ee879` ([`checks/read-pages-base-components.txt`](checks/read-pages-base-components.txt)).
- **Engines.** The unit's rows are node rows, and no browser row tests what it changes, so no mutation is repeated in Firefox or WebKit. The pages were read in Chromium. Storybook renders the same React elements in each engine, and the properties are about which elements it renders. `verify` 48534419181 on `886f976c3` passed:
  - `chromium` 149110236653: 334 files passed; 11148 rows passed and 27 were skipped. `manifest-exports.node.test.ts` passes with 44 rows in its node project, which runs only in this job;
  - `firefox` 149110236862: 233 files passed and 1 was skipped; 8680 rows passed, 1 is an expected fail and 383 were skipped;
  - `webkit` 149110236848: 232 files passed and 2 were skipped; 8447 rows passed, 3 are expected fails and 614 were skipped.
- **Not read:**
  - the API site, `docs-api.ts`, which the unit doesn't change;
  - whether the published `.d.ts` files keep the text before `@tag`, which #676 leaves unread too;
  - the dev server, `docs-dev`.
- **Baselines:** no proposal, and the unit changes what no visual row draws.

## Property 1: one paragraph of summary, and the rest is the description

**The rows are #676's witness.** One fails when an element's `summary` has a blank line. The other fails when `mx-link-card`'s `description` doesn't start with its first paragraph, _"The card's native `<a>` is its box"_. With the 33 sources' JSDoc as at `f5b0ee879`, both fail, and the first lists the 15 tags of _What happens_. Both pass at the head ([`checks/mutations.txt`](checks/mutations.txt)).

**No text was lost or changed beyond the move** ([`checks/jsdoc-moved.txt`](checks/jsdoc-moved.txt)). For each of the 33 files, the probe compares the class JSDoc that holds `@tag` at the base and at the head, with each paragraph's whitespace collapsed. In all 33:

- the head's `@summary` is the base's first summary paragraph;
- the text before the first tag is the base's other summary paragraphs, then its `@description` text, in that order;
- no `@description` tag remains;
- every other tag, `@tag`, `@attr`, `@slot`, `@csspart`, `@cssprop` and `@event` among them, is unchanged.

**In the built manifest,** 42 declarations have a `tagName`, and none has a blank line in its `summary`. Nine have an empty `description`: `mx-button`, `mx-icon-button`, `mx-link-button`, `mx-link-icon-button`, `mx-split-button`, `mx-button-group`, `mx-fab`, `mx-link-fab` and `mx-list`. Their JSDoc has no text beyond the summary. No source under `packages/*/src` has an `@description` tag.

## Properties 2 to 4: the pages

[`checks/read-pages.txt`](checks/read-pages.txt) reads the 37 docs entries of the build, 35 of which have a _Summary_ heading. Under _Summary_, the probe checks each `<p>` against the manifest's summaries. It checks each API table's description cell against the manifest's member descriptions. It looks for each paragraph of 40 characters or more of every manifest `description` in the page's text.

- **Property 2.** On every component page, each summary is its own `<p>`, and its text is the manifest's summary less the code spans' backticks. Its `code` elements are the summary's code spans, in order, and no backtick is shown under _Summary_.
  - The interactive card has two `<p>`s, `mx-link-card`'s and `mx-button-card`'s, then the page's own paragraph.
  - `mx-card` and `mx-link-fab` have one `<p>` each, and the link FAB's `mx-fab` is a `code` element.
  - The 13 pages that #676 names are among them: the badge, the card, the interactive card, the two progress indicators, the connected button group, the divider, the icon, the loading indicator, the top app bar, the link FAB, the link icon button and the search bar.
  - The dialog's and the search page's _Summary_ has the page's own paragraph after the summary. The shape page has no component, and its _Summary_ is its own text.
- **Property 3.** 514 API cells are a manifest description, and 101 of them have a code span. In each, the `code` elements are the description's code spans, in order, and no cell shows a backtick. On `mx-button`'s page, `type`'s _Defaults to `"submit"`…_ has `"submit"` as a `code` element. `--md-button-press-duration`'s cell has `prefers-reduced-motion: reduce` as one.
- **Property 4.** No page renders a declaration's `description`. The probe found four description paragraphs in pages' text, and each is the page's own MDX text: `card.mdx` lines 76 and 86, `circular-progress-indicator.mdx` line 70 and `linear-progress-indicator.mdx` line 69. `cem.ts` reads no `description`, and no MDX page reads one.
- **The reading discriminates.** On a build whose `ApiTables.tsx` and `SummaryOrWarning.tsx` are as at `f5b0ee879`, the same probe reports 140 problems. No page's summary is a `<p>`, API cells show backticks, and 0 of 413 matched cells have a `code` element for a code span.

**Inline Markdown changes no text.** No summary or member description in the manifest has `*`, `_`, `[`, `]`, `<`, `>`, `\`, `#`, `&`, `|`, `~` or a list marker outside its code spans. So `forceInline` Markdown renders each one's words as they are, which the probe's exact comparison confirms on every page.

## Findings

### reviewer-1: no row holds the description for an element other than `mx-link-card`

- **Tier C, doesn't block.** Every element has its description at the head. The gap is in what the rows would catch next.
- **Current behaviour.** The second row reads `mx-link-card`'s `description` only. With `src/dialog/dialog.ts` as at `f5b0ee879`, whose description is in an `@description` tag, `mx-dialog`'s manifest `description` is empty, and all 44 rows pass ([`checks/mutations.txt`](checks/mutations.txt)).
- **Why it is a problem.** #676 property 1 says that when the JSDoc has text beyond the summary, that text is the declaration's `description`, for each element. Its witness names `mx-link-card` alone, so the rows meet the witness as written. `mx-snackbar` on #673 puts its description in an `@description` tag, which the implementer's report notes. Whichever of #673 and #677 merges second leaves `mx-snackbar` with an empty `description` on `main`, and no row fails.
- **Required property.** A row fails when an element's class JSDoc has text beyond its summary and its manifest `description` is empty.
