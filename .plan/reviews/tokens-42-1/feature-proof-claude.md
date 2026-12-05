# #476 feature proof — reviewer

Read at `51b9cc6e5` (`origin/repo/tokens-42-1`), in a detached scratch worktree made from slot c. Slot c's branch was left as it was. The plan is `.plan/tokens-42-1/tokens-42-plan.md`, ruling 2 amends `RD-28` property 4, and the unit is `992edea98` on `8a9efa988`. Nothing was committed.

## Scope

- **Covered:**
  - P1 to P5, each re-run independently;
  - the P1 witness, and six mutations of the field;
  - the selected value of every existing token, read in both stores;
  - two of the 19 pulls, re-run;
  - the PR description, the commit trailers and `RD-28`'s status line;
  - verify run 47173798417.
- **Not covered:**
  - Firefox and WebKit. material-x's built output is byte-identical, so no browser test file is affected. Their unmutated pass is verify's, which is still running.
  - The other 17 pulls, which weren't re-run. Their result is read from the committed copy, `m3-spec-check` and `m3-spec-fresh`.

## Findings

### review-1: verify's `static` fails on the committed update report — tier C, blocks the merge

- **What happens:** verify 47173798417 fails `static` at `just fmt-check`. Its root step, `oxfmt --check . '!packages/**'`, reports `.plan/tokens-42-1/checks/update-report.md`.
- **Why:**
  - the file ends with a newline;
  - oxfmt's form of a Markdown file has none, as `AGENTS.md`, the plan and `.plan/scroll-fields-tokens-1/checks/update-report.md` show;
  - running oxfmt on a copy changes only that.
- **The rule it breaks:** `handoff.md` says to format a repository-level file with `aube exec oxfmt <changed files>`. The transcript's step 8 formatted only tproc's five files.
- **What it costs:** static skipped `lint`, `typecheck`, `typecheck-declarations` and `m3-spec-check` on this head.
  - Locally at `51b9cc6e5`, all four exit 0, and `m3-spec-check` says _"The copy matches the store."_
  - So this is the only blocker that static would show.
- **What must hold:** the head passes `just fmt-check`.

No other finding.

## Proofs

### P1: the field

- `aube exec just test` in tproc: 14 files, 365 passed.
- **The witness holds.** With `scripts/convert.ts` at `8a9efa988`, the update exits 1 and leaves the store unchanged: `TOKEN_TABLE.484a63be03b01a17: md.comp.chips.filter.elevated.unselected.container.color: values.colorAndOpacity: is neither kept nor dropped`.
- **Mutations.** tproc's tests are node tests, so they don't depend on a browser engine.

  | Mutation | Failing rows |
  | --- | --- |
  | N1: the resolved literals accept the field | 1: _should refuse a resolvedValue with colorAndOpacity_ |
  | N2: the field's spec also takes `'opacity?'` | 1: _should refuse a colorAndOpacity value with another key_ |
  | N3: `toCSSValue`'s branch removed | 4: the three processToken and toCSSValue rows, and `selection.node.test.ts`'s literal row |
  | N4: `processToken` checks only `tokenName` | 2: _resolve … base token name_ (the warning) and _throw when … base token is missing_ |
  | N5: `baseTokenName` optional | 0 |
  | N6: `STORE_VERSION` back to 3 | 0 |
  - Each P1 row is caught by its own mutation.
  - N5 and N6 survive, but no P1 row names either property:
    - N5: the refusal of a missing required key is shared by every value field and is tested once, with `values.axisValue.tag: is missing`.
    - N6: no test reads `STORE_VERSION`. The manifest's `"storeVersion": 4` is proven by P2's re-run, which writes it.
  - Neither is a finding.

- **The resolved composite side of ruling 2 holds by construction.** `RESOLVED_CUSTOM_COMPOSITE_VALUE` reaches only `RESOLVED_LITERALS`, which has no `colorAndOpacity`.

### P2: the store

- **Re-run at head:** `update-tokens --release 2026-12-01_23-50-07` exits 0 with 0 conflicts. `git diff HEAD` is empty, so the store is byte-identical, and `fresh.ts` says _"No page of the copy changed."_
- **Re-run from the old store** (`packages/tproc/tokens` at `8a9efa988`):
  - the store comes out byte-identical to head;
  - the report is byte-identical (`cmp`) to the committed `checks/update-report.md`: 76 added, 0 removed, 18 deprecations added, 0 selected values changed.
- **The store's diff** against `8a9efa988` is `M manifest.json` and `A sets/md.comp.chips.json`. The manifest's diff is:
  - `storeVersion` 4;
  - the release and the database;
  - `md.comp.chips` first in the Chips row;
  - the new file's row.
- **Selected values, independently** (scratch script `compare-selection.ts`, reading both stores with `loadStore`):

  | Check | Result |
  | --- | --- |
  | Tokens of the old store compared | 6394 |
  | Selection changed (value, `resolvedValue`, `resolvedCustomCompositeValue` or context tags) | 0 |
  | `toCSSValue` result changed | 0 |
  | Tokens missing | 0 |
  | Tokens moved to another set | 0 |
  | Tokens added | 76, all in `md.comp.chips`, 18 of them deprecated |
  | `processToken` throws, over every token of the new store | 0 |
  | Tokens with a `colorAndOpacity` value | 1: `md.comp.chips.filter.elevated.unselected.container.color` |

  That token selects `{ colorAndOpacity: { baseTokenName: "md.sys.color.surface-container-low" } }`, and `processToken` gives that name. It resolves to the base token's own resolved color (0.9686, 0.9490, 0.9804, 1).

### P3: material-x

- `clean-build`, `build-prepare` and `build-lib` at `8a9efa988`, then at `992edea98`: 374 files, 58 of them `*.css.js`. `diff -rq` finds no difference.
- `MX_TEST_ENGINES=chromium aube exec just test-spec` at head: 28 files, 2234 passed, 1 skipped.
  - The implementer's 2220 is from before the merge of #467, which adds `button.override.spec.browser.test.ts`.

### P4: the copy

- **At head:** `m3-spec-check` says _"The copy matches the store."_, and `m3-spec-fresh` says _"No page of the copy changed."_
- **`m3-spec/manifest.json`, page by page:**
  - 83 pages before and after;
  - the 62 pages outside the 19 change only `sha256`;
  - 19 pages change their release, pull date and timestamps, and one of them also changes `tabs` (easing-and-duration's renamed address);
  - 2 pages don't change;
  - the four `leftOut` entries are equal before and after: navigation-drawer, segmented-buttons, easing-and-duration and transitions.
- **Release lines:** in the 62 other pages and in `index.md`, every changed line names a release.
- **No value and no gap changes:**
  - Every generated row (`| \`md.…\` |`, the set headings, _"Token values from tproc's store"_) is compared per file, with the release normalized: 80 files, 4416 rows, no difference.
  - Every inline `⟨store …⟩` annotation is compared: 22 before and 22 after, with no token whose value differs.
- **Two pulls re-run,** `foundations/interaction/inputs` and `components/buttons`: both exit 0, the copy stays byte-identical, and the inputs report matches the committed one.

### P5: the tools

- tproc: `typecheck`, `lint` and `fmt-check` exit 0, and `test` passes 365.
- The copy: `vitest run .scripts/m3-spec/` passes 3 files and 83 tests.

### The pull request and the record

- The description begins `Closes #460`, which is GitHub's only closing reference. It has no session link and no `@` mention, and the PR has no labels, so no `record-baselines`.
- It names `foundations/interaction/inputs` and `selection` as changed pages that the reports don't list.
- Commits `992edea98` and `51b9cc6e5` carry `Co-Authored-By` and no session trailer.
- `RD-28`'s line, _"**Not implemented.** **Implemented** by #476."_, follows the file's own convention: its `RD-94` line keeps _"unimplemented"_ beside _"**Implemented** by #452"_.

## Not findings

- **Trailing spaces** in 4 pulled pages are generated output. oxfmt ignores `/m3-spec`, no gate runs `git diff --check`, and the same pattern is in 47 copy files on `main`.
- **O1**, the reports hiding a changed page with one section, is registered as #475.

## Verify 47173798417, at `51b9cc6e5`, when read

| Jobs                                      | State             |
| ----------------------------------------- | ----------------- |
| scope, system-deps ×3, measurements, docs | success           |
| static                                    | failure: review-1 |
| records, deploy                           | skipped           |
| webkit                                    | success           |
| chromium, firefox                         | in progress       |

## Recheck 1, at `b6d71511e`

- **The diff from `51b9cc6e5`:** two files.
  - `checks/update-report.md` loses only its final newline.
  - `checks/implementation.txt` gains section 10.
  - The store, the copy, the source and the tests are unchanged.
- **review-1's required property holds.** In a detached worktree at `b6d71511e`, after `aube ci`:
  - `just fmt-check`, `lint`, `typecheck`, `typecheck-declarations` and `m3-spec-check` each exit 0;
  - the tree stays clean.
- **The committed report, plus one `\n`, is byte-identical (`cmp`)** to the report I regenerated from the old store at `51b9cc6e5`. `.editorconfig` has `[*.md] insert_final_newline = false`.
- **The newline note needs nothing beyond the architect's acceptance.**
  - P2's re-run property is about the store: _"A second run of the update leaves the store byte-identical."_ The newline is in the report, so that property is unaffected.
  - Comparing the report byte for byte was this review's own check, not P2's. P2 asks only for the report's contents, and they are unchanged.
  - That `update-tokens --report` writes Markdown that oxfmt reformats will recur in every update unit; #461 formatted its report too. This is an observation for routing, not a finding of this unit.
- **verify:**
  - 47176277888 on `b6d71511e` is in progress: scope and system-deps chromium/firefox succeeded, static and system-deps webkit are running, and records is skipped.
  - 47173798417 on `51b9cc6e5` ended with chromium success and firefox cancelled.

review-1 is repaired, and the recheck has no finding.
