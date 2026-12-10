# #676 r1 — components' summaries and descriptions, and inline Markdown in Storybook

**Implemented on `material-x/doc-summaries-1`, on the coordinator's task for #676 r1, from `origin/main` at `f5b0ee879`.** Written by the implementer on 2026-12-10. The owner answered Q1 with (a): a page shows the summary alone.

## Outcome

- **The class JSDoc of 33 elements** in `packages/material-x/src` now starts with the description's paragraphs, before `@tag`. `@summary` keeps its first paragraph, word for word, and its other paragraphs moved up into the description. The text of a `@description` tag moved up too, without the tag. `@custom-elements-manifest/analyzer` 0.11.0 reads neither the text after `@summary` nor `@description` as the description. Those are the 15 tags of the finding, and 18 with a `@description` tag: `mx-switch-button`, `mx-switch-icon-button`, `mx-checkbox`, `mx-dialog`, `mx-menu`, `mx-menu-item`, the three navigation elements, `mx-radio`, `mx-search-bar`, `mx-search-view`, `mx-option`, `mx-select`, `mx-slider`, `mx-switch` and the two text fields. Their manifest `description` was empty, and property 1 makes it the text beyond the summary.
- **`.storybook/docs/InlineMarkdown.tsx`** renders a manifest text with Storybook's `Markdown` block, `forceInline`. `SummaryOrWarning` renders the summary in its own `<p>`, and `ApiTables` renders each attribute's, slot's, CSS part's, CSS custom property's and event's description through it. No page reads a declaration's `description` (property 4, Q1 (a)): `cem.ts` reads `summary` only, and no MDX page reads `.description`.

## Witnesses

1. **Property 1:** two rows in `tests/manifest-exports.node.test.ts`. One requires that no declaration with a `tagName` has a blank line in its `summary`, and the other that `mx-link-card`'s `description` holds its text. On a manifest built from `f5b0ee879`'s JSDoc, both fail ([output](checks/manifest-witness.txt)). The first lists the 15 tags. On the branch, both pass.
2. **Properties 2 to 4:** a review reading of the built Storybook (`just docs-build`), served under its base path `/material-x/`, in Chromium through Playwright: [probe](probes/read-docs.mjs), [what it read](checks/docs-read.txt).
   - The interactive card: the two summaries are two `<p>`s, followed by the page's own paragraph. The card and the link FAB: one `<p>` each, the summary alone. The card's seven paragraphs of description aren't on the page. The link FAB's `mx-fab` is a `<code>`, with no backtick shown.
   - `mx-button`'s API tables: the `type` attribute's _Defaults to `"submit"`…_ and `--md-button-press-duration`'s `prefers-reduced-motion: reduce` are `<code>` elements.

## Verification

- `just typecheck` in material-x, and `tsrs` at the root: clean. `fmt`, `lint-fix`, `fmt` and `lint` on every changed file: no error.
- `vitest run --project node`: 573 passed.

## Not done

- **`mx-snackbar`, on #673, puts its description in a `@description` tag,** which the manifest drops. #673 isn't on `main`, so this branch doesn't change it. Its summary is one paragraph, so the new rows don't fail on it after a merge.
