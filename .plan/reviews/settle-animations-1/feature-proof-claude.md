# The tests' shared settling after a transition that ended by itself — feature proof

**Files were read at:** `a1ea86afe` (`material-x/settle-animations-1`, slot `h`, clean, equal to `origin`), the head of #911. **Diff reviewed:** `38081aa17` to `a1ea86afe`. **Requested by** the coordinator.

**Governing record:** #909 r2, with its three required properties and their witnesses. It names no decision. The implementer's readings are in [`witness-2026-12-21.txt`](../../settle-animations-1/checks/witness-2026-12-21.txt).

**Lens:** feature proof. The commands, mutations and outputs are in [`checks/feature-proof-checks.txt`](checks/feature-proof-checks.txt), and my probe is [`settled-styles`](probes/settled-styles.browser.test.ts.txt). I repaired nothing.

**Verdict: the three required properties hold at `a1ea86afe`, with no findings.** The unmutated pass in Firefox and WebKit is CI's to give, and `verify` was pending when I wrote this. Acceptance waits for it.

## Scope

**Covered.**

- The whole diff: the helper, its comment, the two new rows and the test file's header.
- The rows, unmutated and with four mutations, in Chromium, Firefox and WebKit.
- A probe of property 1 for the targets and kinds of animation that the witness row doesn't have, in the three engines.
- The hovered state layer of a toolbar button, where the fault was first seen, in WebKit.
- The 60 non-visual test files that use the helper, directly or through a shared fixture, in Chromium: 4339 passed, 18 skipped.

**Not covered.**

- CI's `firefox` and `webkit` jobs, which were pending.
- Visual rows, which are CI's. The unit changes no image that a row draws on purpose, and has no baselines proposal.
- Rows that finish or filter animations without the helper. #909 leaves them unread, and so do I.
- Format, lint and typecheck: CI's `static` job passes on this head.

**A limit.** Other sessions ran browsers on the machine during the local runs, so they weren't alone as the [rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review) asks.

## Required properties

| Property | Reading |
| --- | --- |
| 1. A style read after the helper has its end value, also when the transition had ended by itself | Holds. The row passes in the three engines, and with the helper as at `2174350cd` it fails in WebKit only (`0.96` in place of `1`), as the finding asks |
| 2. The helper returns when a finished animation stays in the list because of its `forwards` fill | Holds. The row passes in the three engines, and fails in each with a helper that finishes every listed animation again |
| 3. The comment says that in WebKit an animation can be `finished` while a style has the last frame's value, and what the helper does | Holds by my reading. The second paragraph says both, says why the call is made only once, and agrees with the code and with the probe |

**The probe for property 1.** It looks at an animation once in each task until it is `finished` or has left the list, then settles and reads. Its eight cases are a pseudo-element, a pseudo-element in a nested shadow tree, a value inherited into a shadow tree, a width read from the box, a script animation with and without a `forwards` fill, a CSS animation with one, and an ended transition beside a running one. Each case has 30 repeats.

| WebKit | Settled while listed as `finished` | Not at the end value after settling |
| --- | --- | --- |
| The head | 223 of 240 | 0 of 240 |
| The helper as at `2174350cd` | 218 of 240 | 183 of 240 |

- With either helper, no repeat whose animation had already left the list read an old value.
- With the old helper, the case with a running transition beside the ended one read no old value.
- Chromium and Firefox read the end value in every repeat with either helper.

**The toolbar button, in WebKit.** #909 concludes that this fault failed the toolbars' hovered rows, and couldn't read it from those rows. The probe hovers a button in a floating toolbar 300 times and settles as soon as the state layer's opacity transition has ended. With the old helper, the transition was listed as `finished` in 10 repeats, and all 10 read an old value. At the head it was listed in 8, and none did. That supports the conclusion.

## Mutations

**Repeated in the three engines,** on the rows:

| Mutation of the helper | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| M1. As at `2174350cd`: finished animations are left out | passes | passes | property 1's row fails |
| M2. No `settled` check: every listed animation is finished again | property 2's row fails | property 2's row fails | property 2's row fails |
| M3. Only an animation that the helper saw running is marked as settled | passes | passes | passes |
| M4. The `settled` check alone, without `playState` | passes | passes | passes |

M1's difference between engines is the one that #909 states: only WebKit shows the fault.

**Read from the implementer's record:** property 1's row repeated 60 times in WebKit, which passes 60 of 60 at the head and fails 60 of 60 with the old helper. M1 and M2 are in both lists.

**Why the two survivors aren't findings.**

- **M3** never returns when an animation with a `forwards` fill had finished before the call. Property 2's row settles one that is still running at the call, so it doesn't show this. The witness that #909 asks for is the row that fails with M2, and it does. The head returns in this case: the probe's two `forwards` cases pass in the three engines, and with M3, in Chromium, neither ended within 60 s. The package's suite doesn't pass with M3 either: in Chromium, a row of `default-keywords.browser.test.ts` timed out, and the run of the 60 files didn't end within 300 s.
- **M4** differs only when an animation that the helper has finished plays again before the helper returns. The comment already says that no `material-x` element starts an animation when another finishes, and that no row shows the repeated read for that reason.

## Findings

None.

## Next

The coordinator reads `verify` on the head that carries this record: `settle-animations.browser.test.ts` passes in its `firefox` and `webkit` jobs, and the run passes. #911 can then be proposed for merging.
