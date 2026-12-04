# Storybook's MDX fenced code blocks, always dark — feature proof

**Reviewed 2026-12-02 by the reviewer, in slot e, on `repo/mdx-code-dark-1`,** for #436, requested by the coordinator.

- **Files read at `4ad4dec26`,** the head of #436. Its base is `main` at `be07abc74`.
- **The contract:** #427, a work item with no `tier:` label. Its description and its `Record:` line, which is the explainer's reading on Storybook 10.6.7, are the contract. The owner chose (a): code is always dark.
- **The change:** `.storybook/docs/CodeMdx.tsx`, which is new, and `.storybook/preview.ts`.

## Verdict

**#427 is met in Chromium. The review found nothing.**

- **The six pages:** each has one multi-line fenced block. At `4ad4dec26`, each block renders as a dark `Source`, in both theme states. The background, plain text, token colours and wrapper are the same as the page's imported `.storybook/docs/Source.tsx` block.
- **Inline `code`:** it is the same as on `main`, on every page and in each theme state.

**`verify`: pending.** No run exists for `4ad4dec26`, because GitHub Actions has a major outage. No test covers `.storybook/`, so the Storybook probe below is the evidence.

## Scope

**Covered:**

- The implementer's reading of `@storybook/addon-docs` 10.6.7, against the installed source.
- The six pages, in the light and the dark theme state, at `4ad4dec26` and at the base.
- Whether any other page or docs block renders MDX `code` outside `parameters.docs.components`.
- `oxfmt --check`, `oxlint` and `eslint` on the two files.

**Not covered:**

- Firefox and WebKit. Storybook isn't part of the engine rule, and the change only passes a prop.
- The root typecheck, which is read from the PR's description.
- Visual rows, which are CI's.

## Evidence

**The installed source,** `node_modules/@storybook/addon-docs` 10.6.7:

- `dist/_browser-chunks/chunk-OATZR77O.js`: `DocsRenderer` renders MDX with `{ ...defaultComponents, ...docsParameter?.components }`, and `defaultComponents.code` is `CodeOrSourceMdx`.
- `dist/blocks.js`, `CodeOrSourceMdx`:
  - If `className` isn't a string, and the children aren't a string that contains a line break, it returns `<Code>` with the children only. `dark` doesn't reach inline code.
  - Otherwise it renders `Source` with `language`, `format: false`, `code` and `...rest`. `CodeMdx` spreads `dark: true` after the props, so `rest.dark` is `true`.
- **The `Markdown` block** has its own `overrides.code: CodeOrSourceMdx`, which `parameters.docs.components` doesn't reach. No MDX page and no `.storybook/docs` component uses `Markdown` or `Description`, so no page renders a code block that way.

**Fenced blocks in the repository:** only the six pages have a fence, one fenced `js` block each.

**The probe:** Storybook dev, one process, started in slot e with `aube exec storybook dev --config-dir ../../.storybook` from `packages/material-x`, after `just docs-prepare`. It was read by Playwright's Chromium, at `4ad4dec26` and again with `main`'s `.storybook/preview.ts`. The scripts are [`checks/probe-prism.mjs`](checks/probe-prism.mjs) and [`checks/probe-blocks.mjs`](checks/probe-blocks.mjs), and every reading is in [`checks/readings.txt`](checks/readings.txt).

The colours of a fenced block's `pre.prismjs`, the same on all six pages and in both theme states:

|  | Background | Plain text | Punctuation | Keyword | String | Wrapper |
| --- | --- | --- | --- | --- | --- | --- |
| Base | `rgb(39, 43, 33)` | `rgb(46, 51, 56)` | `rgb(57, 58, 52)` | `rgb(0, 0, 255)` | `rgb(163, 21, 21)` | `css-4x7loh` |
| Head | `rgb(39, 43, 33)` | `rgb(201, 204, 207)` | `rgb(237, 237, 237)` | `rgb(180, 116, 221)` | `rgb(146, 195, 121)` | `css-1kmfjs4` |
| Imported `Source` | `rgb(39, 43, 33)` | — | `rgb(237, 237, 237)` | `rgb(180, 116, 221)` | `rgb(146, 195, 121)` | `css-1kmfjs4` |

- **Base:** the light syntax theme is drawn on the background that `preview-frame.css` forces, as #427 describes.
- **Head:** every value equals the imported block's. The imported block has no untokenised text to read.
- **Inline `code`:** the count and each distinct colour, background, font family and font size are equal at the base and the head, on each page and in each theme state.

## Findings

None.

## Routing

Nothing to route. #436 can be accepted once `verify` passes on its head.
