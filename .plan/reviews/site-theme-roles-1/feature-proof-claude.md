# #862, the theme's title-small and label-medium (#847): feature proof

**Files read at `99702a359`**, the head of `repo/site-theme-roles-1` and of #862, in slot d. Written by the reviewer on 2026-12-19, on the coordinator's task.

**Governing records:** [#847](https://github.com/ausginer/material-x/issues/847) at revision 0 (`node .scripts/finding.ts 847 r0` accepts it); [`repo:RD-48`](../../decisions/RD-48.md) property 5, read at `68465196b`, where its text is the same as at `9b0fdc373`. The branch changes RD-48 only by its status sentence.

**Verdict: accepted at `99702a359`.** The review has no findings. `verify` [50480859257](https://github.com/ausginer/material-x/actions/runs/50480859257) passed on this head.

| Finding | Tier | Whose |
| ------- | ---- | ----- |
| None    |      |       |

## What holds

- **#847 property 1 and `RD-48` property 5.** `TYPESCALE_STYLES` has `title-small` and `label-medium`, and the built `dist/theme.css` sets their weight, size, line height and tracking. Each `--md-sys-` property that a `var()` names in the `.css` and `.astro` files of `packages/site/src` is set there: the row passes, twice ([output](checks/unmutated.txt)).
- **The texts of #847's table**, read once on `/components/buttons/`, `/spec/components/buttons/` and `/components/`, in each of the three engines ([readings](checks/computed.txt)):

  | Text | At the head | With the two roles taken out |
  | --- | --- | --- |
  | Table headings: elements and tokens on the component page, 37 on the spec page | weight 500 | weight 400 |
  | The tree's title and its current page | weight 500 | weight 400 |
  | The tree's groups | 14px, weight 500 | 16px, weight 400 |
  | The stamps | 12px, in a line of 16px | 16px, in a line of 24px |
  | The facts' names, and _Previous_ and _Next_ | 12px | 16px |
  | The counts of the Components page's filter | 12px | 14px |
  | The line on the formats in the agents' card | 12px | 16px |

  Each value at the head is the role's, and each value with the roles taken out is the one that #847 says is drawn. Chromium, Firefox and WebKit give the same values.

- **The witness.** `packages/site/tests/theme.node.test.ts` reads the `var()` names of the styles and the properties that `dist/theme.css` sets, and has no list of names of its own. It runs once, in the Chromium project of the site's rows, beside the other rows that read the builds (`.scripts/vitest-config.ts`). It reads only files, so no engine changes what it reads.
  - **It fails at `16b3ec282`'s theme and names the missing properties.** With `theme-css.ts` as at `16b3ec282`, it fails in its own project and names `title-small`'s size and weight and `label-medium`'s size and line height, with the style sheets that read each. `git diff 16b3ec282 68465196b -- packages/site/src/styles packages/site/src/theme` is empty, and the branch changes neither, so the styles are the same as at `16b3ec282`.
  - **It fails when any one type role that a style reads is taken out of the theme.** Styles read all twelve roles of `TYPESCALE_STYLES`. Each role, taken out alone, is missing from the built theme, and the row fails and names that role's properties: 12 of 12 ([output](checks/mutations.txt)).
  - **It reads pages as well as style sheets.** A `<style>` added to `pages/components/index.astro` with `var( --md-sys-typescale-label-small-size, 11px)` fails it, and names the property and the page. A colour role that the theme doesn't have, read in `chrome.styles.css`, fails it too ([output](checks/doubts.txt)).
- **`RD-48`'s status.** _"**Implemented** by #862 for property 5's `title-small` and `label-medium`"_ follows the status sentence, in a commit after the pull request opened, and names the part, as [`documentation.md` §6](../../../.agents/docs/documentation.md#a-decisions-status) asks.

## Engines

- **From CI, `verify` 50480859257 on `99702a359`:** the `chromium` job ran `rows/site tests/theme.node.test.ts`, and it passed. The `firefox` and `webkit` jobs passed: 273 files passed and 1 skipped, and 272 passed and 2 skipped. The skipped files are material-x's `axe.browser.test.ts` in both, and `forced-colors.spec.browser.test.ts` in WebKit. The row isn't in those engines' projects, by the configuration that the unit changes, and the site's other 15 row files passed in each.
- **Locally,** one engine at a time. Sessions in slots f and g were running other site rows meanwhile; nothing else of this review ran beside a run.
- **Repeated in the three engines:** the mutation that removes the mechanism of both properties, `theme-css.ts` as at `16b3ec282`. The texts change as the table above says, in Chromium, Firefox and WebKit. The row's reading of that mutation is the same in each engine, because it reads files from Node, and it runs only in Chromium's project.
- **In Chromium (Node):** the 12 roles taken out one at a time, and the two readers added in the doubts. None of their mechanisms is one that engines implement differently.
- **Read from the implementer's record** (the pull request's description): the row's failure before the fix, and `body-large`'s declarations removed from the built theme. This review repeated both, as the first mutation and as one of the 12.

## Baselines

No baselines proposal exists, and none is owed. The pull request has no `record-baselines` label. The site has no committed images: its snapshot rows compare builds of the same run with each other. material-x's visual rows draw tproc's default theme, which `RD-48` property 1 keeps apart from the site's.

## Scope

- **Read:** the diff from `68465196b` to `99702a359`: `theme-css.ts`, the new row, `.scripts/vitest-config.ts` and `RD-48`. The twelve declarations that read the two roles, in `components.styles.css` and `spec.styles.css`.
- **Ran in slot d:** the row unmutated in its project, twice; 13 mutations of the theme and 2 of the styles; the computed styles in the three engines, at the head and with the mutation. The probes are [here](probes/), and each reading names its command.
- **The token tables' swatches.** The row doesn't read a `var()` whose name `components/[name].astro` puts together at build time (`--swatch: var(${resolved.property})`), as the pull request says. #847 names the styles' properties, and its witness reads the names in the sources, so this isn't a defect of the row. Read once in the build at the head: the swatches name 27 `--md-sys-color-` roles, and `dist/theme.css` sets each ([output](checks/doubts.txt)). Whether a row owes those names too is a question for the architect, not raised as a finding.
- **Not covered:** `RD-48` property 5's font family, which the theme doesn't generate for any role. It is outside #847 and wasn't read. Line heights of the texts that the styles give only a size, such as the facts' names, which inherit 24px: #847 doesn't name them. Pages other than the three named.

## Handoff

The unit is accepted at `99702a359`. The architect's acceptance for closing #847 at revision 0 is next, and then the coordinator's arming.
