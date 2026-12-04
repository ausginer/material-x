# PR #515 — feature proof of `mx-navigation-bar` and `mx-navigation-item`, the remediation

**Files were read at:** `a0da937b0`, the head of PR #515 (`material-x/navigation-1`), checked out detached in worktree b. The remediation is `299c43eaf` (the rows, the fixtures and the page) and `5275bda70` (the report and `checks/remediation/`). `a0da937b0` is the owner's merge of PR #516, which adds the four V1–V4 baselines and nothing else. Since `ef27944a6`, which the [feature proof](feature-proof-claude.md) read, the only source change is `navigation-bar.mdx`. The browsers are Playwright's Chromium, Firefox and WebKit, headless, on Linux.

**Subject:** reviewer-1 to reviewer-7 of the feature proof at `29e4eb847`, the report's [_Remediation of the feature proof_](../../navigation-1/navigation-bar-report.md#remediation-of-the-feature-proof) with its [`checks/remediation/`](../../navigation-1/checks/remediation/), and the diff `29e4eb847..a0da937b0`.

**Verdict: reviewer-1 to reviewer-7 are closed, and the recheck finds nothing new.** In the three engines, each mutation fails the same rows, and the affected files pass unmutated. `verify`'s full run on the head is still running: its `webkit` job passed, and `chromium` and `firefox` are pending (see [`verify`](#verify)). Nothing is accepted until that run passes.

## The earlier findings

| Finding | Status | Evidence |
| --- | --- | --- |
| reviewer-1 | **Closed.** Each motion row selects through `selectFromComputedStyle()`, which reads the fill's computed `scale` before it sets `selected`. The four rows pass in the three engines. M5 fails the midpoint and tenth rows, and M6 fails those two, the timing row and the two horizontal rows, in each engine | `checks/recheck-runs.txt`: `animation-both-axes`, `no-transition`, and the unmutated runs |
| reviewer-2 | **Closed.** The reduced-motion row is in `navigation-item-reduced-motion.browser.test.ts`, alone in its document, as the select's are. In WebKit it passed in 5 local runs and in CI's `webkit` jobs of runs 47370826879 and 47376009811, and M11 fails it | the same, `reduced-motion-rule-removed [webkit]` |
| reviewer-3 | **Closed.** The row selects through the same helper, so without the rule the change starts the transition. M11 fails the row in Chromium, Firefox and WebKit: _expected [ CSSTransition{}, [ +0, 1 ] ] to deeply equal [ undefined, [ 1, 1 ] ]_. The row is the only one in its file, so its order can't change | `reduced-motion-rule-removed` in the three engines |
| reviewer-4 | **Closed.** The placement row rounds its three spans to 1/60px, and the centring row allows one 1/60px unit. The five rows pass in Firefox. M1 fails 55 rows and M2 fails 16 in each engine, the 12 placement rows among them. M14, the icon-to-label space one 1/64px unit wider, fails the four placement rows in each engine, with `4.016666666666667` for `4` | `bar-values-removed`, `layout-state-ignored`, `icon-label-space-plus-unit` |
| reviewer-5 | **Closed.** `enterState()` finishes the item's CSS transitions after the frame, so the colour rows read the end of the fade, whenever they read it. In Firefox, the hovered rows ran without a mutation that touches them in 8 local runs (5 unmutated, M2, M12, M13) and passed in each. They had failed in 7 of 8 such runs before. In WebKit, the focused row ran in 8 (5 unmutated, M2, M12, M15) and passed in each, where it had failed in 4 of 7. M3, M12, M13 and M15 still fail their rows in each engine, so the finished transitions don't hide a wrong opacity or colour | `state-layer-on-item-box`, `active-rules-removed`, `focus-layer-rule-removed`, `hovered-opacity-focused`, and the unmutated runs |
| reviewer-6 | **Closed.** The report names `a2f5bcd62` as the tree its Chromium table ran on, the two runs before the remediation, the fixes at `299c43eaf`, and `verify` on the pushed head as what comes next. The merge's parent is `5e8bba8ae` (`0ab32ae0d`) | the report's opening paragraph, _Verification_ and _Remediation_ |
| reviewer-7 | **Closed.** The layout, badge and variation snippets keep one statement or element per line, and `oxfmt --check` leaves the page as it is. `layoutSnippet` lost its two blank lines, which the report says end the MDX module block | `navigation-bar.mdx` lines 37–55 at `a0da937b0`; `aube exec oxfmt --check` on the file |

**Reviewer-5's residual.** The implementer notes that three clean runs can't rule out a rarer flake. The local runs above make a rate like the earlier one unlikely: 8 clean runs in a row would happen about once in a thousand at WebKit's earlier 4 of 7. The stronger reason is the mechanism. A finished transition reads its end value at any moment, so the read no longer depends on how long the frame took. This recheck didn't establish a rate below that.

## `verify`

- **Run [47370826879](https://github.com/ausginer/material-x/actions/runs/47370826879) on `5275bda70`**, the last commit before the head that changed more than records and baselines. `firefox` passed: 6466 passed, 1 expected fail, 298 skipped. `webkit` passed: 6446 passed, 7 expected fail, 312 skipped. In both, `navigation-bar.browser.test.ts`, `navigation-bar.spec.browser.test.ts` (79 rows), `navigation-item.browser.test.ts` (19), `navigation-item-reduced-motion.browser.test.ts` (1), `traits-baseline.browser.test.ts` and `preflight-restore.browser.test.ts` passed. `chromium` failed V1 to V4 only, which had no reference then, and passed 8063. `docs` passed.
- **Run [47376009811](https://github.com/ausginer/material-x/actions/runs/47376009811) on `a0da937b0`**, the head, after V1–V4's baselines: `scope`, `static`, `system-deps`, `measurements`, `docs` and `webkit` passed. `chromium` and `firefox` were still running when this record was written. The verdict for Firefox stands on run 47370826879 and the local runs, and acceptance waits for this run.

## Readings

1. **The affected files, unmutated, in Chromium:** `tests/navigation/` (4 files), `axe.browser.test.ts`, `traits-baseline.browser.test.ts` and `preflight-restore.browser.test.ts`: 7 files, 219 of 219 passed. The node files weren't rerun: the remediation changes none of them or the source they test.
2. **Mutations, repeated in the three engines,** one engine at a time with nothing else running, with [`recheck-mutate.py`](recheck-mutate.py). That is the implementer's runner with this worktree's paths and two more mutations ([transcript](checks/recheck-runs.txt)). Each mutation fails the same rows, by name, in Chromium, Firefox and WebKit:

   | Mutation | Property | Rows that fail, in each engine |
   | --- | --- | --- |
   | M1: the bar renders no package | P1–P5, P7 | 55 of 79 |
   | M2: the item's layout state always vertical | P3, P10 | 16: P10's 4 and P3's 12 |
   | M3: the ripple in the anchor, not the indicator | P5 | 20, every state-layer row |
   | M5: the fill at `scale: 0`, both axes | P12 | 2: the midpoint and tenth rows |
   | M6: `transition: none` in the selected rule | P12 | 5: the midpoint, tenth, timing and two horizontal rows |
   | M7: `standard.fast-spatial` | P12 | 1: the timing row |
   | M11: the reduced-motion rule removed | P12 | 1: the reduced-motion row, in its own file |
   | M12: the `:host(:active)` rules removed | P5 | 2: the pressed colour rows |
   | M13: the focused state layer's rule removed | P5 | 4: the focused colour rows |
   | M14 (the recheck's): the icon-to-label space plus 1px/64 | P3 | 4: the placement rows |
   | M15 (the recheck's): the hovered state layer at the focused opacity | P5 | 4: the hovered colour rows, `0.1` for `0.08` |

   **Not repeated:** M4 (`aria-current`), M8 (the internals' role), M9 (the badge's offset on `left`) and M10 (`white-space: nowrap`). The remediation doesn't change their rows or what they read. The feature proof's three-engine results stand for them. From the implementer's record, M1, M2, M5, M6 and M11 gave the same rows in each engine at `299c43eaf`, and this recheck reproduces them.

3. **Unmutated, five runs each in Firefox and WebKit:** `tests/navigation`, 4 files, 105 passed and 1 skipped each time. The skipped row is Chromium's accessibility-tree row, by its condition.

## Scope

**Covered:** the diff `29e4eb847..a0da937b0`; reviewer-1 to reviewer-7 against their required properties; the affected files in Chromium; eleven mutations in the three engines, two of them this recheck's own; ten unmutated runs in Firefox and WebKit; `verify` runs 47370826879 and 47376009811 as far as it had gone; the page's formatting.

**Not covered:** the V1–V4 baselines' pixels, which are CI's and the owner's (the feature proof looked at the proposed images, and `a0da937b0` merges them unchanged); the rendered Storybook page; P8's and P11's engine trees, whose source didn't change since the feature proof read them; other components' state-layer rows, which the feature proof also left out.

**Scratch:** the mutation outputs are in this session's scratchpad, outside the repository. The worktree's source is restored, and `git status` shows only this record.
