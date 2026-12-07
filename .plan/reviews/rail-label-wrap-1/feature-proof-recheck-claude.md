# #590, a collapsed rail's label: recheck of `reviewer-1`

**Files read at `456d0fc10`**, the head of `material-x/rail-label-wrap-1` and of #590, detached in slot e. **Diff reviewed:** `1b54194bd..456d0fc10`, one commit: R8's long-word row in `navigation-rail.spec.browser.test.ts`, the report's _Which engines hyphenate_ and its `reviewer-1` paragraph, and the witnesses' `reviewer-1` section. Written by the reviewer on 2026-12-07.

**Governing records:** the [feature proof's `reviewer-1`](feature-proof-claude.md#reviewer-1), and R8's witness in the rail plan: _"It fails … in an engine that hyphenates the page's language, without hyphenation. The unit's report says which engines hyphenate."_

**Verdict: `reviewer-1` is resolved, in the three engines. The change breaks nothing that the recheck ran. One new Tier C finding about a code comment ([`reviewer-2`](#reviewer-2)). I accept the unit at `456d0fc10`.** `verify` run [47786827077](https://github.com/ausginer/material-x/actions/runs/47786827077) passed on `456d0fc10`. Its `firefox` and `webkit` jobs passed the rail's spec file, 138 tests each, and its `chromium` job passed too.

## Readings

1. **The row.** _Should break the word inside the item, uncut, where the engine hyphenates it and where it does not_ is now an `it.each` row for _Internationalization_ in `en` and for _Donaudampfschifffahrtsgesellschaft_ in `de`. Its body is the earlier row's, with the language and the word as parameters. The reference box takes the row's language too. _Should hyphenate the label_ is unchanged, apart from its word being inlined.
2. **`reviewer-1`'s required property.** Without `hyphens`, the row's `de` case fails in Chromium and in Firefox, the two engines that hyphenate German ([transcript](checks/recheck-mutations.txt)). So R8's long-word row now fails without hyphenation in an engine that hyphenates its language. This is the feature proof's probe result, now shown by the row itself.
3. **WebKit.** Without `hyphens`, only the computed `hyphens` row fails in WebKit, and the `de` case passes. WebKit doesn't hyphenate German ([probe](checks/hyphenation.txt)), so its reference box doesn't break and the case reads the unhyphenated branch. R8 asks the row to fail without hyphenation only where the engine hyphenates, and the row's comment says that WebKit doesn't hyphenate German. So the difference between the engines isn't a finding.
4. **`overflow-wrap: normal`.** It fails the `en` case in the three engines, and the `de` case in WebKit too. The report says why a `de` case alone wouldn't do: Chromium and Firefox fit the hyphenated word inside the item, so they pass it with `overflow-wrap: normal`. The transcript agrees: the `de` case fails this mutation in WebKit alone.
5. **The report.** _Which engines hyphenate_ now names the engines that hyphenate German, and says that none of the three hyphenates English. That agrees with the feature proof's probe, so the report meets R8's _"says which engines hyphenate"_.
6. **Nothing else.** The commit changes one test file and the record. Unmutated, in Chromium, `tests/navigation` passes: 8 files, 272 tests. That is the feature proof's 271 tests plus the row's second case. The rail's spec file passes 138 tests, and the earlier run passed 137 tests plus the probe. `eslint` and `oxfmt --check` pass on the test file, and `oxfmt --check` passes on the report.

## Findings

### reviewer-2

**Tier C. The row's comment says that no engine hyphenates English, while the record measured only the three Playwright engines on Linux.**

- **Current behaviour.** The comment above the `it.each` reads _"No engine hyphenates English, so its word breaks between letters in each."_
- **Contract.** The report scopes the same claim to _"the three Playwright engines on Linux"_. It says that `safari.yml` runs the Safari projects on macOS, and that _"Whether Safari hyphenates there wasn't read."_
- **Why it is a problem.** The comment states as a fact about every engine what the record read in three engines only. A reader who runs the row in Safari on macOS takes the comment as true, but no run has shown it. If Safari hyphenates English there, the `en` case reads the hyphenated branch. That doesn't make the row fail, but the comment is then false. The gate's engines aren't affected.
- **Required property.** The comment claims no more than the record measured.

## Mutations

[Script](probes/recheck-mutate.py), [transcript](checks/recheck-mutations.txt). Each mutation was run on the rail's spec file in Chromium, Firefox and WebKit, one engine at a time, from a clean tree. The tree was clean afterwards. These are the feature proof's P2a and P2b, the mechanisms that the remediation's row covers.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| **P2a:** no `hyphens` on the label | _should hyphenate the label_, the long-word row in `de` | the same 2 | _should hyphenate the label_ |
| **P2b:** `overflow-wrap: normal` on the label | the long-word row in `en` | the same 1 | the long-word row in `en` and `de` |

**From the implementer's record, in Chromium:** the same failures for P2a and P2b, and the `de` case alone passing with `overflow-wrap: normal` ([witnesses](../../navigation-rail-1/checks/rd142-witnesses.txt), _reviewer-1_). **From the feature proof, not repeated:** P1, `white-space: nowrap` and the site's G5. The remediation doesn't touch their rows or their mechanisms.

## Scope

**Covered:** the diff `1b54194bd..456d0fc10`; `reviewer-1`'s required property, in the three engines; P2a and P2b on the rail's spec file, in the three engines; `tests/navigation` unmutated, in Chromium; lint and format on the changed files; `verify` on the head, in its three engine jobs.

**Not covered:** the feature proof's other readings, which the remediation doesn't touch. The bar's spec file beyond `tests/navigation`'s unmutated pass: this commit doesn't change it, and it has no hyphenation row. Safari on macOS, as in the feature proof.

## Routing

- **The coordinator:** `reviewer-1` is closed on this branch. `reviewer-2` doesn't block. If #590 merges with it, it outlives the branch, and the architect registers it as an issue ([`findings.md`](../../../.agents/docs/findings.md#registering)).
