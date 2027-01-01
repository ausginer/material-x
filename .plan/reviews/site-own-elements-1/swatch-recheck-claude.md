# PR #1342, the repair of swatch-1: recheck

**Files were read at:** `755fc365c`, the head of `repo/site-own-elements-1` and of PR #1342. The repair is its one commit after `a7afa9343`, where the unit was accepted.

**Governing records:** the finding swatch-1 in the [feature proof](swatch-proof-claude.md), by another reviewer, and the author's [answer](../../site-own-elements-1/swatch-report.md#the-answer-to-the-feature-proof).

**Verdict: swatch-1 is repaired, and there are no new findings.** The unit is accepted at this head once `verify` passes there. In [run 53180277293](https://github.com/ausginer/material-x/actions/runs/53180277293), every job that ran has passed, `site-chromium` and `static` among them, except `chromium`, which was still running.

## Only comments and records changed

The commit changes `Swatch.astro`, `swatch.styles.css` and the unit's report. Without their comments, both code files are equal to those at `a7afa9343`, apart from white space. So the feature proof's runs, mutations and pictures in the three engines hold for this head, and none was repeated.

## Both comments are true

| Claim | Result |
| --- | --- |
| The bar and the popover have `surface-container-high` | True: `home.styles.css`, line 145, and `picker.styles.css`, line 18 |
| The sheet mixes the line from the color | True: `.swatch::before` in `swatch.styles.css` |
| The color itself may have less than 3:1 with them | True: 8 of the 16 swatches have 2.59:1 to 2.82:1 in the light scheme |
| `#333333` doesn't meet the condition in the dark scheme | True: its line has 1.49:1 |
| The answer's claim that each project's seeds meet the condition | True: 3.36:1 or more in the light scheme and 3.71:1 or more in the dark one, over each project's 12 schemes |

The numbers are [computed and not drawn](checks/swatch-recheck-contrast.txt). The row _"should have a line at 3:1 or more with the panel in each scheme"_ of `project-colors.node.test.ts` reads each seed's line on the panel of its own theme. The computation also takes the panels of the project's other seeds, which a swatch that isn't chosen lies on.

## The condition is enough for whoever gives another color

- **It names both measures:** 3:1 between the color and white, and 3:1 between the line and `surface-container-high` in both schemes. The second is what swatch-1 asked for, and the comment on the line now claims its 3:1 only for a color that meets it.
- **The example names the scheme that matters.** Of 79,814 colors with 3:1 or more with white, none has a line under 3:1 in the light scheme of the starting theme, and 34,371 have one in the dark scheme. Each of those is dark, with 5.87:1 or more with white.
- **No condition was lost:** the 3:1 with white, and its reason, are still in the JSDoc.

## Comments

The agent `comments` has no findings. It read `Swatch.astro`, `swatch.styles.css`, `ThemeControls.astro`, `seeds.ts` and `projects.ts` whole, and `schemes.ts`, `picker.styles.css` and `home.styles.css` in part. The growth report, as printed:

```
No JSDoc of an exported declaration or its member changed.
```

## Scope

- **Not run:** the rows in any engine, because no code changed.
- **Baselines:** the pull request has no proposal, and the site has no visual rows.
- **swatch-2** isn't this unit's, and this recheck didn't read it.
