# Quiet set names in the component pages' token tables, and code colors that don't depend on the build's speed: plan

**Written 2027-01-01 by the architect, on `repo/quiet-token-names-1`,** from `origin/main` at `10490b1bb`, for [#1324](https://github.com/ausginer/material-x/issues/1324) and [#1367](https://github.com/ausginer/material-x/issues/1367) r0. The coordinator gave the architect the whole unit ([rule](../../.agents/docs/agent-workflow.md#one-architect-session-for-a-whole-unit)).

## What a reader sees

- **On a component page, in the section _Tokens_, the first part of each token's name is in the quieter color,** as on the spec pages. In the table of `md.comp.button`, that part is `md.comp.button.`.
- **The code examples look as they do today.** A slow build can no longer leave a line of one without its colors.

## Why one session does the unit

Both solutions exist, and `packages/site` is the only package that changes.

| Part | The existing solution | Its place |
| --- | --- | --- |
| #1324 | The class `token-set-part` on the set's part of a name, and its one color rule | `drawTokenName` in `src/spec/markdown.ts`, and `src/styles/spec.styles.css`, which the component pages already load |
| #1367 | Shiki's own option `tokenizeTimeLimit`, in the one call through which every code block goes | `readTokens` in `src/code/highlight.ts` |

## Properties and witnesses

The rows are in `packages/site/tests/rows/`: `components.node.test.ts` for the token names, and `highlight.node.test.ts` for the code.

| Property | Witness | Mutation that fails it |
| --- | --- | --- |
| [`repo:RD-289`](../decisions/RD-289.md) property 5, the part | For each built component page with token tables: in each table's first column, the quiet part is the name of the set in the heading above and a dot, and it is nowhere else on the page | The names in the column _Resolved_ marked too. The set's part without its dot |
| `RD-289` property 5, the color | In both schemes, the color of the quiet part on the _Buttons_ component page is that of the quiet part on the _Buttons_ spec page, and differs from the rest of the name's | `on-surface-variant` as the color on the component pages |
| `RD-289` property 3 | Each name's text is the store's, and a selection of it is whole. The row _CC8_ that presses the copy buttons stands as it is | The set's part left out of the text |
| #1367 property 1 | The finding's | No limit given to Shiki, as today |

The rows of #851, which let a name break only after a dot or a hyphen, stand as they are.

The first two rows are those that the [earlier plan](../spec-navigation-1/spec-navigation-plan.md#after-this-unit-the-component-pages) gives for #1324. It names a mutation in the column _Value_, and this one is in _Resolved_, because that column has whole names of other tokens in every color row.

## Approach

- **`BreakableCode.astro` takes the set's name and draws its part in the class.** It already divides a name at its dots for the line breaks, and the set's part ends at a dot, so the part is the first of those pieces and no break is lost. The page gives the set only to the first column.
- **No second definition of the color.** Both kinds of page use the one rule.
- **The time limit is off,** as the finding recommends and for its reasons. Nothing else gives the code to a highlighter: the spec copy has no fenced code, which Astro would highlight itself.

## Other units

#1358 (slot n) changes `src/pages/material-x/components/[name].astro` too, in other lines. #1349 (slot d) changes `components.styles.css`, which this unit doesn't touch.

## Work list

1. The quiet part, with its rows.
2. The time limit, with its row.
3. The mutations, and the report with the readings.
4. `RD-289`'s status sentence for property 5, once the pull request has its number.
5. A build for the owner: two component pages with a token table, in the light and the dark scheme.
