# #839 (Closes #838 r1): the feature proof's recheck

**Files read at `eb3b91c3b`**, the head of `repo/spec-page-width-1` and of #839, in slot g. The review that it rechecks is [feature-proof-claude.md](feature-proof-claude.md), at `a8e91a93e`.

Written by the reviewer on 2026-12-19, on the coordinator's task.

**Governing record:** [#838](https://github.com/ausginer/material-x/issues/838) revision 1, read with `node .scripts/finding.ts 838 r1`.

**Verdict: #839 is accepted at `eb3b91c3b`.** `reviewer-1` is repaired: `/spec/` with its notice open is no wider than the window from 320px up, in the three engines. The new rows fail without the repair in Chromium and WebKit, the two engines that had the fault. The description is true. No new finding.

## Scope

- **Read:** the remediation `31942da4f..eb3b91c3b`: the declaration on `.spec-index` in `spec.styles.css`, the three new rows and the changed helper in `spec-page.node.test.ts`, section 5 of `.plan/spec-page-width-1/checks/repair.txt`, and the pull request's description. `.spec-index` is the class of `/spec/`'s `main` and of no other page.
- **From CI:** `verify` run [50471816531](https://github.com/ausginer/material-x/actions/runs/50471816531) on this head. It passed. `spec-page.node.test.ts` passes with 48 of 48 rows in each of the `chromium`, `firefox` and `webkit` jobs, the three new rows among them.
- **Ran locally,** one engine at a time ([transcript](checks/recheck.txt), [script](probes/recheck.sh.txt)):
  - `spec-page.node.test.ts` whole in Chromium, 48 of 48 rows;
  - the review's [range probe](probes/range.ts.txt) on `/spec/` with its notice open, at each width from 320px to 420px, in the three engines, with and without the repair;
  - the repair's mutation in the three engines, and the review's _before_ mutation in Chromium ([script](probes/recheck-before.sh.txt)).
- **Looked at:** `/spec/` with its notice open at 320px in Chromium ([image](checks/recheck-notice-open-320-chromium.png), [script](probes/recheck-shot.ts.txt)).
- **Not read again:** the other 79 pages. The remediation changes no style of theirs, and the review read them at `a8e91a93e`. Not read either: a real phone, Safari and the _Markdown_ view.
- **No baselines proposal is owed:** the unit changes no visual row.

## `reviewer-1`: repaired

- **Behavior.** With the notice open, `/spec/` is no wider than the window at any width from 320px to 420px, and the window doesn't scroll sideways at 320px, in Chromium, Firefox and WebKit. No word of `.spec-index` ends past the text column. In Chromium the address breaks inside `by/4.0/`, as `break-word` allows.
- **The property.** Property 1 of #838 holds on `/spec/` with its notice open. The title stays 32px under 600px and 45px at 600px and 840px, as property 2 says.

## The witness

The mutation removes the repair's declaration, `overflow-wrap: break-word` on `.spec-index`, and its comment. It is the one that removes the mechanism of the repaired property, and line breaking is a mechanism that engines implement differently. So it is repeated in the three engines:

| Engine | The three `/spec/` rows without the declaration | The range probe without the declaration |
| --- | --- | --- |
| Chromium | 320px fails: `documentOverflow` 16, the word `4.0` past the column. 600px and 840px pass | 1px to 16px too wide from 320px to 335px |
| WebKit | The same as Chromium | The same as Chromium |
| Firefox | The three pass | Never too wide |

Without the declaration the probe reads the fault of the review again, to the pixel, in Chromium and WebKit. **Firefox passes because it has no fault:** it breaks the address after a slash, as _What happens_ in #838 says. The row doesn't catch the mutation in Firefox for that reason, so this isn't a finding. The rows at 600px and 840px pass without the declaration in each engine, because the fault was only from 320px to 359px.

**The changed helper.** `readWords` now takes the column that it reads. With the review's _before_ mutation, the styles of `c71a1d9f7` in the article, the six earlier rows still fail in Chromium. The three `/spec/` rows also fail, by the title's size alone, because those styles also remove the smaller titles. The other mutations of the review are read from its [record](checks/rows.txt) at `a8e91a93e`: the remediation doesn't change the styles or rows that they read.

**A limit of the new rows:** they read each word against the right edge of `.spec-index`, which is the text column at 320px and 600px. At 840px the _For agents_ card is beside the text, so that edge is wider than the text column. The fault doesn't exist at 840px, and the range probe reads against the text column.

## The pull request's description

It is true. _"Every page of the site's spec section now fits the window from 320px up"_ now holds for `/spec/` with its notice open. The row fails without the notice's break at 320px in Chromium, as it says, and also in WebKit. The probe reads `/spec/` no wider than the window from 320px to 420px in Chromium, as it says, and also in Firefox and WebKit.
