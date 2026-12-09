# #647, `accessibility.md`'s reduced-motion section: recheck of `reviewer-1`

**Files read at `97c33fbba`**, the head of `material-x/reduced-motion-docs-1` and of #647, in slot f. The diff since the review is `01664f5b5..97c33fbba`, which changes one line in `.agents/docs/accessibility.md`, the _Missing requirements_ bullet. The tests, the host sheet and the decisions were read at #646's head `601115c68`, which #647 merges after.

Written by the reviewer on 2026-12-08. The review is [`review-claude.md`](review-claude.md).

**Governing records:** #183 r2; `repo:RD-148` as `repo:RD-149` amends it, at `601115c68`; `repo:RD-12` properties 4, 5 and 10, at `601115c68`; and #650 r0, the finding for the Safari rows that fail.

**Verdict: `reviewer-1` is fixed. #647 is not accepted until `verify` passes on `97c33fbba`.** `verify` run 48187199026 failed in its `chromium` job, on three rows of `site`'s `snapshot.node.test.ts`. The failure comes from outside the unit ([CI](#ci)). No other finding.

## `reviewer-1`: fixed

The bullet now reads _"Reduced motion isn't verified in Safari, whose driver can't emulate the preference (`repo:RD-12` property 4)."_

- **It makes no claim about where rows run.** The false part of the old bullet, _"the rows that set it run only in Playwright's engines"_, is gone. So it stays true whether or not #650 is repaired.
- **`RD-12` property 4 supports it.** Property 4 says that a command with no WebDriver counterpart, _"which is each CDP command and `emulateReducedMotion`"_, throws an error that names the command and the provider. That is the reason the bullet gives.
- **Reduced motion isn't verified in Safari at `601115c68`.** Every material-x test file that sets the preference goes through `commands.emulateReducedMotion`, directly or through `setReducedMotion` in `tests/browser.ts`. That command throws under any provider other than Playwright. No test file stubs `matchMedia` for the preference. `RD-12` property 10 says that a Safari page reports `no-preference`. In Safari, then, each row either has an engine condition that skips it, or throws before it reads anything: the 29 rows of the six files that #650 names. Neither kind verifies anything. `reduced-motion.node.test.ts` reads the build in Node, not in an engine.
- **Tier and place are unchanged.** It is the section's one _Missing requirements_ bullet, and it states a limit, as the file's note asks.

## The section against #646's head

#646 moved from `9f052023a` to `601115c68` after the review. `5f90ab761` implements `RD-149`: each host declares `--_motion: initial` in an anonymous layer. The sweep gains a row for an ancestor that sets the multiplier. The section still matches:

- **The first bullet's _"the host sheet's one rule sets it to 0 under the preference"_** is still true. The `@layer` declaration sets `initial`, and `RD-149` keeps the media rule as _"the package's one rule that gives the multiplier a value other than `initial`"_. _"That holds whatever `--md-*-duration` the page sets"_ is untouched by `RD-149`. The bullet doesn't state `RD-148` property 1's last sentence, which `RD-149` supersedes.
- **The second bullet**, `RD-84` property 4, is unchanged.
- **The third bullet**, _"in Chromium, Firefox and WebKit"_, is still true. `tests/reduced-motion.browser.test.ts` is still under `describe.skipIf(server.provider !== 'playwright')`, and the new `RD-149` row is inside it.

## CI

`verify` run 48187199026 on `97c33fbba`, event `pull_request`, ran in full mode, because the commit carries no `[noci]`. It concluded **failure** ([transcript](checks/ci-recheck.txt)).

- **`firefox`, `webkit`, `static`, `docs` and `measurements` pass.**
- **`chromium` fails:** `Tests 3 failed | 10743 passed`, all three in `rows/site` `tests/snapshot.node.test.ts`, _"PL-7: the serialization"_. In the first row, `404.html` serialized has _"GitHub 5"_ in the top app bar's GitHub button, where Astro's page has _"GitHub"_.
- **The cause isn't #647's.** The run's merge ref `cbb4fcfe0` differs from `1a39fad2c` only in `accessibility.md` and this review folder, and `verify` passed on `1a39fad2c` on `main` (run 48182451729). The button's count is the star count, which `packages/site/src/github.ts` reads from the GitHub API once per build. When the read fails, the button is drawn without a count (`repo:RD-139` property 8). The row compares two outputs, and only one of them had the count. That reads as a network-dependent difference between builds. It was not reproduced. `drag/placeholder-footprint-1`'s `chromium` job passed in the same window.
- **This is a failure outside the unit's files.** The unit is a document with no affected test file, so the review needs no engine run. The gate still holds #647 until `verify` passes on its head.

## Limits

- No test was run. The CI failure is read from its log, and its cause is inferred from the diff and from `github.ts`. It was not reproduced.
- Safari wasn't run. The bullet's claim is read from the commands and the tests at `601115c68`, and from #650.

## Acceptance after `verify`'s rerun

**Dated 2026-12-09 by the reviewer: accepted at `97c33fbba`,** the last commit before #647's head `9b5d5183b` that changes more than records. On the owner's approval, the coordinator re-ran the failed jobs of `verify` run 48187199026. Attempt 2 concluded **success** ([transcript](checks/ci-recheck-rerun.txt)).

- **It ran in full mode** on the same merge ref, `cbb4fcfe0`. Every job succeeded, except `records` and `deploy`, which were skipped.
- **In `chromium`,** `site`'s `tests/snapshot.node.test.ts` passes its 30 rows, PL-7's three among them, and the job reads `Test Files 320 passed (320)`.
- **The first attempt's failure was #652's** (#652 r1): the two test builds read different star counts. The rerun built the same tree, without #654's repair, and the two reads agreed. #654 makes the rows independent of that read on `main`.
- `verify` run 48190694101 on `9b5d5183b`, which changes only records, concluded success.

`reviewer-1` stays fixed, and there is no finding. The owner merges #647 after #646.
