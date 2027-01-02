# Quiet set names in the component pages' token tables, and code colors that don't depend on the build's speed: report

By the architect on 2027-01-01, by the [plan](quiet-token-names-plan.md), for #1324 ([`repo:RD-289`](../decisions/RD-289.md) property 5) and #1367 r0. The pull request is #1380. The code is `c2661b812`, from `origin/main` at `10490b1bb`.

**Status: implemented.** The [feature proof](../reviews/quiet-token-names-1/feature-proof-claude.md) accepted `88ff3abef`, and the owner has looked at the built pages and accepts them. What followed is [at the end](#after-the-feature-proof).

## What changed

- **`BreakableCode.astro` takes `set`,** the name of a token set, and puts that part of the text in a `<span class="token-set-part">`. The page gives it to the first column alone. The color is the spec pages' rule in `spec.styles.css`, which didn't change.
- **The line breaks are as they were:** the same `<wbr>`s stand between the same characters.
- **`readTokens` gives Shiki `tokenizeTimeLimit: 0`,** with a comment that says why.

## The rows

- In `components.node.test.ts`, the group _The set's part of a token's name_ has four rows: the part on every component page, its color in each scheme, and a selected name.
- In `highlight.node.test.ts`, the row of #1367 is the finding's witness, with the playground of _Button groups_.

## What ran, in Chromium

| What | Result |
| --- | --- |
| `components.node.test.ts`, `highlight.node.test.ts` and `spec-rendering.node.test.ts`, on a fresh build | 398 of 398 pass |
| The group of the set's part, CC8 and the rows of #851, after the row on a selected name got its last form | 20 of 20 pass |
| The six mutations ([mutations.txt](checks/mutations.txt), [probe](probes/mutate.ts.txt)) | Each fails the rows that it should |
| Format, lint and typecheck of `packages/site` | Pass |

- **Each token name begins with its set's name and a dot** in the 39 sets that the content entries name, 1,380 tokens in all. `BreakableCode` relies on it, and the first row compares each drawn name with the store's.
- **The drawn colors** on _Buttons_ and _Dialogs_: the quiet part is `rgb(117, 121, 108)` on `rgb(249, 250, 239)` in the light scheme, and `rgb(143, 146, 133)` on `rgb(18, 20, 14)` in the dark one.

## Not read

- The site's other row files, Firefox and WebKit. The review and the merge queue run them.
- `main` after `10490b1bb`, which has a new component page, _Date pickers_ (#1178). It merges with no conflict, and the rows read every component page, so the merge queue reads that one too.
- A whole build on a machine slow enough to pass Shiki's limit. The finding's witness stands for it.

## After the feature proof

By another architect on 2027-01-01, on the review's two findings. #1367 is at r1, whose property 1 asks the same of this unit as r0 did.

- **reviewer-1, accepted and repaired:** the comment in `highlight.ts` now says that colors would be missing or wrong. No code changed. #1367's own text was corrected too.
- **reviewer-2, accepted as a finding of its own, #1395:** the property holds for the API reference too. A real clock on a busy core changes the colors of an example there ([readings](checks/api-reference.txt), [probes](probes/api-reference)).
- **Checked:** format, lint and typecheck of `packages/site`. No test was run again, because only a comment changed.
