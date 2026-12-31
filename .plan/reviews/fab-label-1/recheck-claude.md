# #918 (Closes #914 r1): recheck of the feature proof

**Files read at `067819338`**, the head of `material-x/fab-label-1` and of #918, in slot e. The change read is `11905f7ae..067819338`.

Written by the reviewer on 2026-12-22, on the coordinator's task.

**Governing records:** [#914](https://github.com/ausginer/material-x/issues/914) revision 1, the [feature proof](feature-proof-claude.md) at `a66b797a4`, the architect's [ruling](../../fab-label-1/review-ruling.md) on `reviewer-2`, and section _The repair after the feature proof_ of the [report](../../fab-label-1/fab-label-report.md).

**Verdict: #918 is not accepted at `067819338`, for one new finding in the tests.** `reviewer-1` and `reviewer-2` are resolved, the four properties of #914 r1 hold, and `verify` passed on this head. The new WebKit command leaves out that WebKit ignores an element, so its rows pass for a FAB that no assistive technology gets (`reviewer-3`, tier B, to the implementer). The command's use of Playwright's private session is sound and needs no decision.

## Scope

- **Read:** the whole change, the texts of #914 r1 property 4, and every other line about a name in `packages/material-x/src/fab` and the site's FAB entries.
- **From CI:** `verify` run [50993467658](https://github.com/ausginer/material-x/actions/runs/50993467658) on this head passed. The seven files of `tests/fab/` pass in its `chromium`, `firefox` and `webkit` jobs. `fab-label` has 140 rows in each, with its 32 name rows skipped in Firefox.
- **Ran locally**, one engine at a time ([transcript](checks/recheck-runs.txt)): the behavior files of `tests/fab/` in Chromium, 182 of 182 rows; `fab-label` in Firefox and WebKit; the mutations below; the proof's probe of the [label's content](probes/label-content.browser.test.ts.txt), 70 of 70 rows in each engine; and a new [probe](probes/recheck.browser.test.ts.txt) of names and of the command, in Chromium and WebKit.
- **Not run:** the spec files and the other files that render a FAB, which are CI's. Firefox's names weren't read again: the proof's `nowrap` sheet is the rule as it is now, and gave the closed FAB's name in all its Firefox readings. Safari and a screen reader weren't read.
- **Baselines:** no proposal is recorded, and none is owed. No visual row changes, and `verify`'s `chromium` job passed.

## The findings of the proof

### `reviewer-1`: resolved

- **The name:** in WebKit, a FAB that isn't extended now has the closed FAB's name for a label of more than one text run, on both elements.
- **Other markup:** the implementer's probe has 14 labels, and mine adds 9 more, with elements that set their own `white-space`, blocks, inline boxes and a `wbr`. Each has the same name with `none`, without `extended` and while closed ([names](checks/recheck-names.txt)).
- **The rows show it:** without `white-space: nowrap` (N1), the rows of the two labels with more than one text run fail in WebKit, 12 of 12.
- **Property 1 still holds** with the text on one line, by the rows and the content probe in the three engines.

### `reviewer-2`: resolved

The four places that the ruling names say what #914 r1 property 4 asks. No other text of the FAB pages contradicts the `@slot` lines.

## The WebKit rows' private session

**It is sound for a test, and I report no finding about the dependence.**

- **It fails and doesn't skip.** With `toImpl` renamed in the command, as if a Playwright update removed it (K1), all 32 name rows fail in WebKit. A host or an element that doesn't exist throws, and the next reading works.
- **Only an edit changes it.** `playwright` is pinned to an exact version, 1.65.0, so a break appears in `verify` on the pull request that updates it.
- **It doesn't disturb the page.** Clicks through the provider before and after a reading arrive.
- **It stays in the tests,** and Safari's projects don't run the rows, whose condition names Chromium and WebKit.
- **The decisions already allow it.** `repo:RD-57` calls reading the browser's own tree past Chromium _"the better direction"_, and property 5 of `repo:RD-12` lets a row run only in the engines that have its instrument.

## The mutations

**Repeated in the three engines**, on `fab-label.browser.test.ts`:

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| N1: no `white-space: nowrap` | survives | survives | 12 name rows fail |
| M1: the rule removed | container and pixels fail, 36 + 36 | the same | the same |
| M2: `display: none` | 18 name rows fail | survives | 24 name rows fail |
| M3: no `overflow: hidden` | pixels fail, 36 | the same | the same |
| M5: `visibility: hidden` | 18 name rows fail | survives | 24 name rows fail |

- **N1 survives in Chromium** because its name doesn't depend on lines, as the comment above the rows says.
- **N1, M2 and M5 survive in Firefox** because the name rows don't run there, as the comment says.
- **In WebKit alone:** K1, above. **In WebKit and Chromium:** K2, in `reviewer-3`.

**Read from the record only:** M4 of the implementer's report, and M6 of the proof. The change doesn't touch what they show.

## Findings

### reviewer-3 — tier B — The WebKit command reports a role and a name for an element that WebKit ignores

- **Finding:** `readWebKitAccessibility` returns `role` and `label` from the inspector and drops `ignored`. For a FAB that WebKit hides from an assistive technology, it returns the same value as for one that it exposes.
- **Current behaviour / contract:** the command's documentation says that it gives _"What WebKit exposes for the first element"_, and `readAccessibility` in `fab-label.browser.test.ts` says _"Every button or link that the engine exposes for the mounted FAB"_. In a frame with `aria-hidden="true"` or `inert`, the command returns `{"role":"button","name":"Create file"}`. The inspector's own answer for a button in such a frame has `"ignored": true`.
- **Why it is a problem:** a WebKit row can't fail when the FAB is no longer exposed, and Chromium's can. With `aria-hidden="true"` on the frame that the rows mount (K2), 32 of 32 name rows pass in WebKit and 32 of 32 fail in Chromium. The command is shared support for later tests, which would take its documentation at its word. No product behaviour is wrong: the FAB is exposed in both engines.
- **Evidence:** [K2](checks/recheck-runs.txt), the [controls and the inspector's answers](checks/recheck-names.txt), and the probes for [the command](probes/recheck.browser.test.ts.txt) and [the inspector](probes/webkit-hidden.mjs.txt).
- **Required property:** a reading of an element that WebKit ignores differs from the reading of one that it exposes, so the name rows fail in WebKit with K2, as they do in Chromium.
- **Route:** the implementer. No decision is needed.

## Notes

- **A closed FAB can lose spaces in WebKit too,** when an element in the label sets its own `white-space`: `<span style="white-space: normal">Create <b>file</b></span>` names it `Createfile`, and an open one `Create file`. The FAB that isn't extended has the closed one's name, which is what #914 asks. This change doesn't touch the closed FAB's rule. No finding.
- **The story _Link FAB_** still sets an `aria-label` equal to the label while the FAB isn't open (`link-fab.stories.tsx`). The ruling allows a page to do so, and the name is the same. No finding.
