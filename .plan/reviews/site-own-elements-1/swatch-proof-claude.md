# PR #1342, one swatch of the color choice as an Astro component: feature proof

**Files were read at:** `8cd380dc3`, the head of `repo/site-own-elements-1` and of PR #1342, against `main` at `123f97c75`, the merge base.

**Governing records:** [`repo:RD-285`](../../decisions/RD-285.md) as amended, properties 1 to 3 and 7, its [plan](../../site-own-elements-1/swatch-plan.md), and #1279 r1. The implementer's [report](../../site-own-elements-1/swatch-report.md) was read as a claim. The [proof of `site-seeds`](feature-proof-claude.md) beside this one is history.

**Verdict: accepted in Chromium, Firefox and WebKit.** One finding, of tier C, is a comment that claims more than the swatch asks of its color (swatch-1). It changes nothing that a visitor meets. A second observation isn't this unit's and would outlive it (swatch-2).

| Property | Result | Evidence |
| --- | --- | --- |
| #1279, property 1 | Holds | Without a project's shape in what the picker loads, that project's row alone fails, for each of the four, in each engine |
| `RD-285` 1 | Holds | `Swatch.astro` names no seed, project, theme or `data-` attribute. The list stays in `ThemeControls.astro` |
| `RD-285` 2 | Holds | An Astro component, with no script |
| `RD-285` 3 | Holds | A native radio in the page, the sheet in a file of its own that only Home and the picker's module load, and SW-2 and SW-3 with their mutations |
| `RD-285` 7 | Holds | The rows, the pictures and the readings below, in each engine |

## Findings

### The comment on the line is true of the seeds and not of every color that the swatch accepts (swatch-1)

**Tier C, for the implementer.** The agent `comments` found it, and the numbers are the review's.

- **Contract:** a comment is true of the code beside it, and `RD-285` property 1: the swatch knows nothing of which colors there are.
- **Current behavior:** `swatch.styles.css`, lines 66 and 67: _"The line is at least 3:1 with the bar and the popover, and the color itself may not be (#1071)."_ The only condition on the color is in `Swatch.astro`: _"The color, at least 3:1 with white"_. In the dark scheme that isn't enough. `#333333` is 12.6:1 with white, and its line is 1.5:1 with the dark panel `#282B24`. `#4a148c` gives 11.9:1 and 1.6:1. On `main` the comment spoke of the seeds, for which it is true.
- **Why it is a problem:** whoever gives the swatch another color reads one condition, meets it, and gets a swatch whose line can't be seen in the dark scheme. Today's colors are safe: the row on the line's 3:1 reads each project's four.
- **Required property:** the swatch's condition on its color is enough for what its comments say of the line, in both schemes.

### PC1 fails at times in WebKit on a busy machine, without this unit too (swatch-2)

**Tier B, not this unit's. For the architect, as a proposed issue.**

- **Current behavior:** _"should draw a page whose HTML pauses just before `</main>` only after the pause"_ of `page-change.node.test.ts` ended in _"Test timed out in 30000ms"_ in 3 of 16 runs in WebKit: 2 of 6 on the suite's build, 1 of 5 on the build of `main`'s sources, and 0 of 5 on the other build of the head.
- **Why it is a problem:** a row that fails on unchanged code can remove an entry from the merge queue.
- **Not established:** the cause. The machine's load was 25 to 80 in these runs. #1075 is about other rows, in `components.node.test.ts`.

## What the task asked to judge

- **Nothing of `site-seeds` is left.** No tracked file outside `.plan/` names it. In `packages/`, the branch differs from `main` in nine files: the two new ones, `ThemeControls.astro`, `controls.styles.css`, `picker.ts`, Home's page, the project page of the tests, and the two files with rows. `package.json`, the lockfile and `tests/support/` are `main`'s.
- **No script changes, apart from the sheet in the picker's module.** Of the 41 scripts and sheets of the build, the picker's module and Home's sheet alone differ.
- **SW-3 and the snapshot: the implementer is right, and the row is sound.** Without the snapshot, the upgrade moves the page. The swatch goes 555px to the left and 370 to 510px up under the held pointer, which is then over a heading, and a press that ends elsewhere picks nothing in any browser. With the snapshot it doesn't move at all. So the row fails there for the page's layout and not for the radio. `MX_SNAPSHOT=off` is set only by the recipe `fonts` and by the tests' own builds, so no visitor gets such a page.
- **The merge with #1360.** It reached `main` as `55b8f56d5` during this review. The branch merges with it, and with `main` at that commit, without a conflict. All picker rows of the merge with #1360 pass in each engine, on the head's build.
- **SW-3 needs what #1360 brought.** The row polls the colors of the first pick, and at this head it has Vitest's limit of 1 s. With `schemes.json` 1.5 s late it fails in each engine. It also failed once in WebKit under load, in the run without `autocomplete`, and passed in the next four such runs. That failure's message wasn't kept, so its cause isn't established. Merged with `main`, it has the file's limit of 15 s and passes with 1.5 s and with 10 s, in each engine. The merge queue tests the merged tree, so nothing is left to repair. A run on this head alone can fail there.
- **FN3** wasn't run.

## The proof that a visitor sees and hears no change

Two builds were compared, of `main`'s sources and of the head, in the three engines ([readings](checks/swatch-readings.txt)):

- **The look:** the 28 pictures of the implementer's probe are equal, byte for byte, in Chromium, Firefox and WebKit.
- **What a visitor meets:** the 40 readings of the earlier proof's [probe](probes/parity.ts) are equal in each engine: the accessibility trees, the focus, the ring and the texts after each step with the pointer and the keys, the closing, the bar with scripts off, and the bar in forced colors.
- **The HTML:** beside the hashes of file names, only the custom property's name differs, on 243 pages.
- **`swatch-owner`,** the build that the owner looks at, is this form. Its HTML differs from the review's build only in the number of GitHub stars.

## Runs

- **The affected files in each engine:** `picker`, `project-colors`, `home`, `back-forward-cache`, `scheme`, `output`, `page-change` and `snapshot` in `tests/rows/`. Chromium has 389 passes of 389. Firefox has 374 passes and WebKit 356. Three rows failed in both only because the review's configuration skips the builds that they read, and they pass in Chromium with those builds. WebKit's fourth failure is swatch-2.
- **`verify`** passes on this head, in Chromium, in [run 53077363010](https://github.com/ausginer/material-x/actions/runs/53077363010).
- **Mutations repeated in the three engines** ([output](checks/swatch-mutations.txt)): the four shapes of SW-1, the sheet imported by `Swatch.astro` for SW-2, and the replaced radios for SW-3. Each fails its own row alone. None is read from the implementer's record alone.
- **Mutations of the review:** the picker without the sheet, Home without it, the swatch without its color, and the radio without `data-color`, in Chromium, and the radios without `autocomplete` in the three engines. Rows of `main` fail for each.

## Comments

The agent `comments` read `Swatch.astro`, `swatch.styles.css`, `ThemeControls.astro`, `seeds.ts` and `project-page.astro` whole or nearly so, and `picker.ts`, `controls.styles.css`, Home's page and the two files with rows in part. It has one finding, which is swatch-1. The unit rewrites no JSDoc of a declaration, and `Swatch.astro`'s is new. The growth report, as printed:

```
No JSDoc of an exported declaration or its member changed.
```

## Scope

- **Baselines:** the pull request has no proposal and no `record-baselines` label, and the site has no visual rows.
- **Not read:** a screen reader, Safari itself and a real phone. Properties 4 to 6 of `RD-285` are the code card's.
