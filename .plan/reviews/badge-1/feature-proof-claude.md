# PR #492 — feature proof of `mx-badge` (`repo:RD-98`, #487)

**Files read at:** `b967d8bcf`, the head of PR #492 (`material-x/badge-1`), from `origin`, checked out detached in worktree h. The branch's base is `6f55b885d`. The branch is unchanged.

**Subject:**

- [`repo:RD-98`](../../decisions/RD-98.md), the decision;
- [the plan](../../badge-1/badge-plan.md), with its required properties B1 to B7 and visual rows V1 and V2;
- [the implementer's report](../../badge-1/badge-report.md), with `checks/witnesses.txt` and `checks/cdp-name.txt`;
- the change from `6f55b885d` to `b967d8bcf`: 28 files.

The browsers are Playwright 1.65's Chromium, Firefox and WebKit, headless, on Linux.

**Verdict: findings.** The badge meets RD-98 in the three engines, and B5's names hold in each engine's own accessibility tree. `verify` fails on the head, and four findings concern the rows and the record:

- reviewer-1 (B): a B3 row fails in WebKit, in CI and locally;
- reviewer-2 (B): B5's rows can't fail in WebKit for the defect that the slot's `display: inline` prevents;
- reviewer-3 (B): B3's `fontFamily` row passes without the badge's `font-family`;
- reviewer-4 (C): the committed `package.json` has no `./badge/badge.js` export.

## `verify`

Run [47321147748](https://github.com/ausginer/material-x/actions/runs/47321147748) on `b967d8bcf` (`pull_request`), the full run:

- passed: `scope`, `static`, `system-deps` (3), `docs` and `measurements`;
- skipped: `records` and `deploy`;
- **`chromium` failed:** 2 failed, 7796 passed, 16 skipped. The two failures are V1 and V2: _No existing reference screenshot found._ The baselines are on `baselines/material-x/badge-1`, proposed as PR #493 into this branch and not merged. Every other row passed, the badge's affected files included.
- **`webkit` failed:** 1 failed, 6199 passed, 7 expected fail, 307 skipped. The failure is reviewer-1's row.
- **`firefox` passed:** 176 files passed and 1 skipped, 6220 rows passed. The skipped file is `axe.browser.test.ts`, which runs in Chromium only (`describe.runIf(server.browser === 'chromium')`).
- **The affected files in CI's `firefox` and `webkit` jobs:** every affected file passed in Firefox, except the axe suite, which runs in Chromium only. In WebKit, `badge.browser.test.ts` passed 20 of 20, `badge.spec.browser.test.ts` failed the one row and skipped B6's 2, and every other affected file passed.
- **`verify` failed** on the head, so nothing is accepted until a run on a later head passes.

**Which B5 readings come from CI.** CI's `firefox` and `webkit` jobs run B5's rows, which assert with `toHaveAccessibleName`. That matcher computes the name in page script, with `ivya`, `@vitest/browser`'s copy of Playwright's role utilities, so in CI the engine provides the DOM and the computed styles, but not its accessibility tree. The readings of each engine's own tree are this review's probe, run locally (reading 3).

## Readings

1. **The affected files, unmutated, in Chromium:**
   - `tests/badge/badge.browser.test.ts`, `badge.spec.browser.test.ts`, `axe.browser.test.ts`, `traits-baseline.browser.test.ts`, `preflight-restore.browser.test.ts`, `preflight-restore.node.test.ts`, `support/visual-contracts.node.test.ts`, `manifest-exports.node.test.ts` and `package-entries.node.test.ts`;
   - 9 files, 228 of 228 passed;
   - `badge.visual.browser.test.ts` is CI's.

   The badge's two files ran in Firefox and WebKit too, to give the mutations their unmutated base. Firefox passed 43 of 43. WebKit failed one row (reviewer-1), passed 40 and skipped B6's 2.

2. **Mutations, repeated in the three engines.** The badge's browser and spec files, one engine at a time, with [`mutate.py`](mutate.py) applying each mutation to `src/badge` and `git checkout` restoring it ([transcript](checks/mutations.txt)). In WebKit, reviewer-1's width row fails under every mutation. The table counts it only where Chromium fails it too, and WebKit's sets then equal Chromium's. B6's rows are skipped in WebKit, and the row says why: _"Playwright emulates forced colors in Chromium and Firefox, not WebKit."_

   | Mutation | Property | Chromium | Firefox | WebKit |
   | --- | --- | --- | --- | --- |
   | M1: the `MutationObserver` removed (the report's W1) | B1 | 19: B1's 6 large rows, 13 large rows of B3 and B7 | the same 19 | the same 19 |
   | M2: `characterData` left out of the observer's options | B1 | 2: the two rows that change a text node's data | the same 2 | the same 2 |
   | M3: the constructor's own `updateVariant()` call removed | B1 | 1: _large with text in its markup when it upgrades_ | the same 1 | the same 1 |
   | M4: the slot not `aria-hidden` while `label` is set (W2) | B5 | 1: _should read its label in place of its text_ | the same 1 | the same 1 |
   | M5: `slot { display: inline; }` removed | B5 | **none** | **none** | **none** |
   | M6: the forced-colors outline removed (W3) | B6 | 2: both B6 rows | the same 2 | skipped |
   | M7: `white-space: nowrap` removed (W4) | B3 | 1: the narrow `overflow-wrap: anywhere` row | the same 1 | the same 1 |
   | M8: the small badge's `inline-size` and `block-size` removed | B2 | 1: _a square of the tokenized size_ | the same 1 | the same 1 |
   | M9: `position: relative` and a 4px offset on `:host` | B4 | 2: both B4 rows | the same 2 | the same 2 |
   | M10: `padding-inline: 4px` removed | B3 | 2: the padding row and the width row | the same 2 | the same 2 |
   | M11: `--md-badge-color` left out of the small badge's fill | B7 | 1: the small badge's `--md-badge-color` row | the same 1 | the same 1 |
   | M12: the label's text not written to `span.label` | B5 | 2: _label in place of its text_, _label of a small badge_ | the same 2 | the same 2 |
   | M13: the large badge's `font-family` removed | B3 | **none** | **none** | **none** |

   **Read from the implementer's Chromium record:** W1 to W4. This review repeated each of them as M1, M4, M6 and M7, in the three engines, and the Chromium counts agree with `checks/witnesses.txt`. No mutation is taken from the record alone.

   No mutation is caught in one engine and missed in another, except M6 in WebKit, whose row states the reason. M5 and M13 survive in every engine: reviewer-2 and reviewer-3.

3. **B5 in each engine's own accessibility tree** ([probe](b5-engine-names.ts), [reading](checks/b5-engines.txt)). The probe bundles the built `badge/badge.js` into a page of seven links. It reads each link's name as the list-roles probe does (`.plan/list-roles-1/probes/list-roles.ts`): Chromium through CDP's `Accessibility.getPartialAXTree`, WebKit through the inspector's `DOM.getAccessibilityPropertiesForNode`, and Firefox through Marionette's `GetAccessibilityPropertiesForElement`. It compares the names with white space collapsed, and prints them as the engine gave them.

   | Link | B5 | Chromium | Firefox | WebKit |
   | --- | --- | --- | --- | --- |
   | `<mx-badge>3</mx-badge>` | `Inbox 3` | `Inbox 3` | `Inbox 3` | `Inbox 3` |
   | `<mx-badge label="3 unread">3</mx-badge>` | `Inbox 3 unread` | `Inbox 3 unread` | `Inbox 3 unread` | `Inbox \n3 unread` |
   | `<mx-badge label="New notification"></mx-badge>` | `Inbox New notification` | the same | the same | `Inbox \nNew notification` |
   | `<mx-badge></mx-badge>` | `Inbox` | `Inbox ` | `Inbox` | `Inbox` |
   | `label` removed after definition | `Inbox 3` | `Inbox 3` | `Inbox 3` | `Inbox 3` |
   | `label` set as a property after definition | `Inbox 3 unread` | `Inbox 3 unread` | `Inbox 3 unread` | `Inbox \n3 unread` |
   | `label="3 unread"` over `<span>3</span>` | `Inbox 3 unread` | `Inbox 3 unread` | `Inbox 3 unread` | `Inbox \n3 unread` |

   **At the head, every engine gives B5's names.** WebKit puts a line break, not a space, before text that comes from `span.label`. That is white space, and the words and their order are B5's. Chromium keeps a trailing space after an empty badge, as the implementer's CDP reading says.

   **The same page with each slot's `display` set back to `contents`,** which is M5's effect, gives B5's names in Chromium and Firefox. **WebKit reads `Inbox 3 3 unread`** for the four links with both text and `label`. The comment in `main.styles.css` says that WebKit ignores `aria-hidden` on an element without a box, and this reading confirms it.

   **With `aria-hidden` removed from each slot,** M4's effect, the three engines read `Inbox 3 3 unread` for the same four links.

4. **The proposed baselines,** on `baselines/material-x/badge-1` at `c5b8ae164` (PR #493). `badges-chromium-linux.png` shows a dot, a round `3` and a pill `999+`, in the error colour on `surface`. `badges-forced-colors-chromium-linux.png` shows the same three shapes as outlines, with the text in the foreground colour. Both match V1 and V2. A visual row is CI's, and this reading only looked at the images.

## Findings

### reviewer-1 — Tier B: B3's width row fails in WebKit

- **Finding:** _should be as wide as 999+ and its padding_ (`badge.spec.browser.test.ts:145`) fails in WebKit, at the head, with no mutation.
- **Current behaviour:** the badge's `getBoundingClientRect().width` is `34.875`. The row expects `34.86279296875`, the text range's width plus 8, with `toBe`. The two differ by `0.0122`, less than WebKit's layout unit of 1/64 px.
- **Why it is a problem:** the badge has the width that B3 requires, within WebKit's layout rounding, and the row fails anyway. `verify`'s `webkit` job fails on it, so the head can't be accepted. The same row fails in WebKit under every mutation, so it gives no evidence for M2 to M13 there.
- **Evidence:** CI run 47321147748, job `webkit`: _AssertionError: expected 34.875 to be 34.86279296875_. Reproduced locally with `MX_TEST_ENGINES=webkit`, that file only, with the same values (`checks/mutations.txt`, `webkit clean`).
- **Required property:** B3's width row passes in the three engines when the badge is as wide as its text and its padding, and fails when the padding or the text's width is missing.

### reviewer-2 — Tier B: B5's rows can't fail for the defect that the slot's `display: inline` prevents

- **Finding:** with `slot { display: inline; }` removed (M5), WebKit's accessibility tree reads the visible text beside the label, `Inbox 3 3 unread`. Every row passes in the three engines.
- **Current behaviour:** B5's rows assert with `toHaveAccessibleName`, which computes the name in page script with `ivya` and doesn't read the engine's tree. No row reads Chromium's tree either: the implementer's CDP reading is a probe in the record, not a row.
- **Why it is a problem:** the plan says that B5's rows _"fail if the visible text is read beside `label`"_, and that the browsers build the tree differently across a shadow root. The rule that this review follows names the accessibility tree as a mechanism that engines implement differently. The defect occurs in WebKit's tree only, and the rows can't observe that tree. B5 holds at the head (reading 3), and nothing in the gate keeps it.
- **Evidence:** reading 3, the `contents` rows of `checks/b5-engines.txt`; M5 in `checks/mutations.txt`, with no failure in any engine.
- **Required property:** an instrument that the repository runs fails when an engine's accessibility tree reads the visible text beside `label`, or doesn't read `label`, in each engine that the plan's question is about.
- **Routing:** which instrument reads Firefox's and WebKit's trees in the gate is a test-architecture question. It goes to the architect. The plan's stopping boundary covers an engine that misreads with no fix, and the template has a fix, so the implementer had no reason to stop.

### reviewer-3 — Tier B: B3's `fontFamily` row passes without the badge's `font-family`

- **Finding:** with the large badge's `font-family` removed (M13), _should set its text in the tokenized fontFamily_ passes in the three engines. Under M1 it also passes while every other `large.label-text.*` row fails.
- **Current behaviour:** `tests/support/browser-setup.ts` gives the test body `font-family: Roboto`. `large.label-text.font` resolves to `md.ref.typeface.plain`, which is Roboto, so the inherited family equals the token.
- **Why it is a problem:** RD-98 property 3 requires the label in `large.label-text.*`, and the plan's B3 requires the label's type from those tokens. This row can't fail for the family.
- **Evidence:** M13 and M1 in `checks/mutations.txt`.
- **Required property:** the row fails when the large badge doesn't set `large.label-text.font`.
- Other components' spec rows read the font family against the same body font. This review didn't check whether they discriminate.

### reviewer-4 — Tier C: the committed `package.json` has no `./badge/badge.js` export

- **Finding:** the head adds `"badge"` to `package.json`'s `files`, and not `./badge/badge.js` to its `exports`.
- **Current behaviour:** `aube exec just build-prepare build-lib` at the head writes the missing `./badge/badge.js` entry into `package.json`, and nothing else. PR #343 committed `mx-divider`'s export together with its `files` entry.
- **Why it is a problem:** each build on `main` leaves `package.json` modified, until someone commits the entry. The report's table says that `package.json` carries the badge's export. The release workflow builds before it packs, so the published manifest has the entry, and a consumer sees no difference.
- **Evidence:** `git diff` after that build, at `b967d8bcf`. The diff was reverted with `git checkout`.
- **Required property:** the committed `package.json` is the one that the build writes.

## The reported deviations

- **`label` as a reflected property through `BadgeLike`:** accepted. Every attribute of the package is a trait accessor, as `DividerLike`'s `inset` and `orientation` are. RD-98 property 1 rules out parts, events and methods, and a reflected property is none of these. The traits baseline only adds rows.
- **B3's one-line row with `overflow-wrap: anywhere`:** accepted. The row is stronger than the plan's, and M7 fails it in the three engines. The plan's plain row, _should keep 999+ on one line_, can't fail, because `999+` has no break opportunity. That row is redundant, and isn't a defect.
- **A `MutationObserver` for child list and character data:** accepted. RD-98 property 2 requires the variant to follow the text, and the plan only rules out polling. A text node's data changed in place dispatches no `slotchange`. M2 removes `characterData`, and the two rows for that case fail in the three engines. M3 removes the constructor's own read, and the upgrade row fails in the three engines.
- **Extra rows for B1, B5 and the node contract:** accepted. Each one passes at the head, and each catches a mutation in the table.
- **`large.label-text.type` left out:** accepted. Rendered, the composite gives five `--_large-label-text-type-*` declarations that nothing reads. The styles read `large.label-text.font`, `weight`, `size`, `line-height` and `tracking`. A node row asserts that the composite is absent.

## Other observations

- **B6 has an engine condition.** Its rows are skipped in WebKit, because Playwright can't emulate forced colors there. The plan's stopping boundary names _"a row needs an engine condition"_, and the report doesn't mention it. The plan also names _"the existing emulation command"_, and the divider, loading-indicator and progress-indicator spec files skip their forced-colors rows in WebKit in the same way. This is the standing limit of that command, and not a separate finding.
- **WebKit's line break** in names that come from `span.label` (reading 3) doesn't break B5. N2's navigation item reads the badge in its own name, and might compare that name exactly.
- **A text node's white space:** `trim()` also removes non-ASCII white space such as U+00A0, so a badge whose only text is `&nbsp;` is small. RD-98 says _"only white space"_ and doesn't say which white space. This review records it and doesn't report it as a finding.

## Scope

**Covered:**

- the source, styles, tokens, template, documentation page and stories of `src/badge`, and the change to `files.json`, `package.json`, `react.ts` and `preflight-restore.css`;
- the affected files in Chromium; the badge's two files in Firefox and WebKit;
- M1 to M13 in the three engines;
- B5 in the three engines' own accessibility trees, at the head and with M4's and M5's effects;
- `verify`'s run on the head, and the two proposed baselines as images;
- the PR's description: `Closes #487`, `Refs #481`, no session link.

**Not covered:**

- the visual project (CI's);
- a screen reader: the names were read from the accessibility trees, not spoken;
- the size readings, which the report gives and this review didn't repeat;
- whether other components' font-family rows discriminate (reviewer-3).

**Left behind:** the material-x, core and tproc build outputs in worktree h, which are ignored by git.
