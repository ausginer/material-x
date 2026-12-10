# #664's feature proof, rechecked at `5a9ceaa18`: `mx-dialog`

The reviewer reads PR #664 (`Fixes #659`) on `material-x/dialog-1` at **`5a9ceaa18`**, in slot e, clean and equal to `origin`. The packages were rebuilt there with `aube exec nx run-many -t build`. The recheck reads the remediation `70811ed85..5a9ceaa18` against the [feature proof](feature-proof-claude.md) at `c7d31535c` and [`repo:RD-151`](../../decisions/RD-151.md) with its third amendment, decisions at `5ea4857b3`. The implementer's record is [`dialog-report.md`](../../dialog-1/dialog-report.md) §_Remediation of #664's feature proof_.

**Verdict: not yet accepted at `5a9ceaa18`.**

- `reviewer-1` to `reviewer-5` are resolved. In `verify` 48311893860 on this head, the affected files pass in Firefox and WebKit.
- That run fails in Chromium on the eight V rows only, with _"No existing reference screenshot found"_, because baselines proposal #665 hasn't merged. The `baselines` pass approves its changed images.
- One new finding: `reviewer-6`, tier C. No row fails when the opening's read of the content's position is removed, and Firefox shows the difference.

## Status of the feature proof's findings

| Finding | Status | Evidence |
| --- | --- | --- |
| `reviewer-1`: D18's rows in Firefox and WebKit | **resolved** | The expected easing is the token's as a `KeyframeEffect` in the same engine serializes it, so the comparison reads the token and not the computed style. WebKit's backdrop effect, with `pseudoElement` `""`, reads as `::backdrop`. The four-transition exit rows run where `CSS.supports('overlay', 'auto')`, and elsewhere a row reads property 11's _"leaves at once"_: no animation, and `checkVisibility()` false. The mutations below fail these rows in the three engines. In `verify`'s `firefox` and `webkit` jobs, `dialog-motion.browser.test.ts` passes: 5 rows, 2 skipped. |
| `reviewer-2`: nine spec rows in Firefox | **resolved** | D2's, D3's and D7's positions compare within 0.05px (`expect.closeTo(value, 1)`). The basic dialog's padding 1px wider still fails D2's six position rows in each engine. In `verify`'s `firefox` job, `dialog.spec.browser.test.ts` passes: 48 rows. |
| `reviewer-3`: the header on reopening | **resolved**, with `reviewer-6` | `showModal()` reads the content's `scrollTop` into `scrolled` after it opens the dialog, and closing no longer clears it. D8's new row reopens over content scrolled 200px and passes in the three engines. With the read removed and the clear restored, it fails in the three ([implementer's record](../../dialog-1/checks/witnesses/remediation.txt)). |
| `reviewer-4`: a second `showModal()` | **resolved** | `showModal()` returns at once on an open dialog, as the third amendment's properties 2 and 4 say. D11's row of a second call keeps the second action focused and `returnValue` `"kept"`. Without the early return, that row alone fails in the three engines. |
| `reviewer-5`: V5's hovered field | **resolved** | V5 moves the pointer to the headline after the wheel, and settles the animations. In proposal #665's new image, every field is at rest (below). |

`RD-151`'s third amendment has its status sentence: _"**Implemented** by #664"_, as [documentation.md §6](../../../.agents/docs/documentation.md#a-decisions-status) asks.

## Scope

- **Read:** the remediation's diff of `src/dialog/dialog.ts` and of the four dialog test files, `RD-151`'s third amendment and the plan's amended D11 row and witness, and the implementer's remediation record and witnesses.
- **Run locally**, one engine at a time:
  - the affected files unmutated in Chromium;
  - the recheck's mutations in the three engines;
  - a probe of a reopening in the three engines.
- **Not repeated:** the first proof's mutations and probes that the remediation doesn't touch, and the node project, whose files the remediation doesn't change. The size, 3844 B Brotli, is taken from the record.

## Chromium, unmutated

`dialog.browser.test.ts`, `dialog-motion.browser.test.ts`, `dialog.spec.browser.test.ts`, `axe.browser.test.ts`, `core/hidden.browser.test.ts`, `reduced-motion.browser.test.ts` and `traits-baseline.browser.test.ts`: 570 passed and 1 skipped across 7 files. The skipped row is D18's _"should leave at once on closing"_, which runs where the engine doesn't transition `overlay`. The first proof read 568 rows. D11's and D8's new rows make 570.

## Firefox and WebKit, from `verify` 48311893860

| File | `firefox` 148331688783 | `webkit` 148331688872 |
| --- | --- | --- |
| `dialog.browser.test.ts` | 51, 4 skipped, pass | 51, 3 skipped, pass |
| `dialog.spec.browser.test.ts` | 48, pass | 48, 2 skipped, pass |
| `dialog-motion.browser.test.ts` | 5, 2 skipped, pass | 5, 2 skipped, pass |
| `reduced-motion.browser.test.ts` | 82, pass | 82, pass |
| `core/hidden.browser.test.ts` | 265, pass | 265, pass |
| `traits-baseline.browser.test.ts` | pass | pass |
| `axe.browser.test.ts` | skipped, Chromium only | skipped, Chromium only |

- Both jobs pass: Firefox has 8679 passed, 1 expected fail and 383 skipped, and WebKit has 8446 passed, 3 expected fail and 614 skipped.
- **`chromium` 148331688951** fails 8 rows of 11166, the eight V rows of `dialog.visual.browser.test.ts`, each with _"No existing reference screenshot found"_. Every other row passes. The `verify` job fails on it.

## Mutations

[`probes/recheck-mutate.py`](probes/recheck-mutate.py), one engine at a time, the source restored after each ([`checks/recheck-mutations.txt`](checks/recheck-mutations.txt)).

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| the early return on an open dialog removed | D11 _a second call_ | the same | the same |
| the read at opening removed, alone | **survives** D8's 2 rows | **survives** | **survives** (`reviewer-6`) |
| the dialog's opening fade on the exit easing | D18 opening, reduced motion | the same | the same |
| the backdrop's opening fade removed | D18 opening, reduced motion | the same | the same |
| `overlay` removed from the exit's transitions | D18's Chromium exit row, the closing row, reduced motion | reduced motion | reduced motion |
| the basic dialog's padding 1px wider | D2's 6 position rows, LTR and RTL | the same | the same |

- **The easing and the backdrop now fail in WebKit,** where the first proof found the rows failing unmutated. So the `""` mapping and the `KeyframeEffect` easing don't hide a missing or wrong fade there.
- **`overlay` removed fails the reduced-motion row in Firefox and WebKit,** because that row reads the closed dialog's computed `transition-duration`, a list of the three declared transitions. The row that reads that the dialog leaves at once passes there, as property 11 says of an engine that doesn't transition `overlay`.
- **The 0.05px tolerance** keeps a 1px difference failing in each engine.

**Read from the implementer's record** ([output](../../dialog-1/checks/witnesses/remediation.txt)): the early return removed, and the read removed with the clear at close restored, in the three engines. Each fails the row that the record names. The recheck repeats the first, and repeats the read's removal alone.

## The baselines pass

The `baselines` pass read proposal #665 (base `material-x/dialog-1`, recorded at `5a9ceaa18`, images in `2bcf39c75`). Against the images at `8c43a5e47`, V5's is the only image that changed. V8's bytes are the same, and its row's steps changed. The pass read the two images against the plan's V5 and V8 rows and `m3-spec/pages/components/dialogs.md`'s on-scroll tokens, without that page's redline images, and without the exact colour value of the token.

- It approves V5 and V8, within that scope. The pass notes that V5's only change from `8c43a5e47` is the seventh row's _Location_ field, now at rest.
- I viewed V5's image: the fields have one fill, and the header is in its on-scroll colour with its shadow.

The owner accepts the baselines.

## Findings

### reviewer-6: no row fails without the read of the content's position at opening

**Tier C.** The behaviour holds at `5a9ceaa18`. No row holds the mechanism that keeps it in Firefox.

- **Observed:** with only the line removed that reads `scrollTop` into `scrolled` in `showModal()`, D8's 2 rows pass in the three engines. The state is no longer cleared at close, so it is still set when the dialog reopens over scrolled content, which is what the new row reads.
- **Where the read decides:** a full-screen dialog is scrolled to 200px and closed, its slotted content is replaced by content shorter than the window, and it opens again. The content's `scrollTop` is 0 in the three engines. Chromium and WebKit fire a `scroll` event, and Firefox fires none. With the read removed, Firefox's host still matches `:state(scrolled)` over unscrolled content, so the header takes its on-scroll colour. At `5a9ceaa18` it doesn't, in the three engines ([`probes/reopen.browser.test.ts.txt`](probes/reopen.browser.test.ts.txt), [`checks/recheck-reopen.txt`](checks/recheck-reopen.txt)).
- **Contract:** `RD-151` property 10, the header _"takes `header.on-scroll.container.color` and `.elevation` while the content is scrolled from its start"_, and `reviewer-3`'s required property: _"each time the dialog opens, the header's state matches the content's scroll position"_. The implementer's witness removes the read and restores the clear together, so it holds the pair, not the read.
- **Required property:** a row fails when the read at opening is removed, in an engine where the reopened state then differs from the content's position.

## Not established

- The Safari run, which is weekly and outside this unit.

## Open

- `reviewer-6` returns to the implementer.
- `verify` passes only when #665's images have merged into `material-x/dialog-1`. Nothing is accepted until it passes on the branch's head.
