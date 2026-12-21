# #894 (Closes #854, #855), the logo and the first frame: recheck

**Files read at `cfabd285b`**, the head of `repo/site-logo-frame-1` and of #894, in slot f. Written by the reviewer on 2026-12-20, on the coordinator's task. It rechecks the [feature proof](logo-frame-feature-proof-claude.md) at `d9e599492`.

**Governing records:** [#854](https://github.com/ausginer/material-x/issues/854) r0 and [#855](https://github.com/ausginer/material-x/issues/855) r2, read with `node .scripts/finding.ts`, with decisions at `340be3173`: [`RD-192`](../../decisions/RD-192.md) and [`RD-193`](../../decisions/RD-193.md). The [plan](../../site-owner-findings-1/site-owner-findings-plan.md)'s _Unit 5's ruling_ and _Unit 5's feature proof_, the architect's rulings on `reviewer-2` and `reviewer-3`, at `31e7f3cc2`. The implementer's [report](../../site-owner-findings-1/logo-frame-report.md), _The feature proof's remediation_, with its [probe](../../site-owner-findings-1/probes/first-frame-footer.ts.txt) and its [transcript](../../site-owner-findings-1/checks/logo-frame-mutations.txt), last part.

**Verdict: accepted at `cfabd285b`.** `reviewer-1` to `reviewer-4` are closed, and the recheck found nothing new.

- #855 r2's property 1 holds in Chromium and WebKit, wherever the HTML pauses before `</main>`, and PC1 reads it as #855 r2's witness says.
- The four rows that read a page while it arrives in parts are served without the link. No other row is, and each of the four still fails with its own witness in the three engines.
- `verify` passed on this head.

## Scope

- **Read:** the diff `6727ef628..cfabd285b`. Its source is `Page.astro`. Its rows are `page-change.node.test.ts`, `picker.node.test.ts` and `home.node.test.ts`, and its test support is `serve.ts` and `snapshot.ts`. Also #855 r2 and its Amendment 2, the plan's new section, the report's new section, the transcript, and the pull request's description.
- **From CI:** `verify` run [50654328649](https://github.com/ausginer/material-x/actions/runs/50654328649) on `cfabd285b` **passed**, every job but `records` and `deploy`, which were skipped. In its `firefox` and `webkit` jobs, `logo`, `page-change`, `picker`, `home` and `snapshot.node.test.ts` pass, and `back-forward-cache.node.test.ts` is skipped, as it runs in Chromium only ([readings](checks/logo-frame-recheck-probes.txt)).
- **Ran locally** ([transcript](checks/logo-frame-recheck-mutations.txt), [code](probes/logo-frame-recheck-mutations.js.txt)), one engine at a time:
  - **Chromium, unmutated:** the site's whole suite, 733 of 733 rows.
  - **Unmutated, in the three engines:** PC1 and the four rows served without the link, as the baseline of the mutations.
  - **The feature proof's probe** [`logo-frame-expect.ts.txt`](probes/logo-frame-expect.ts.txt), in Chromium and WebKit, on a fresh build of the head.
  - **Five mutations,** each on a fresh build, in the three engines: the implementer's MA, MB, MK, MH and MP.
- **The built pages:** each of the 112 HTML pages with the link has `id="site-footer"` once, one `</main>`, and `<footer id="site-footer">` right after `</main>`. Every built page has the link.
- **Not repeated:** the mutations of `RD-192` and `RD-193`. The remediation doesn't change the logo, the icon or the fade, and the feature proof's runs at `d9e599492` stand. LG1 to LG4 and PC2 pass at the head in the Chromium suite and in CI's three engines.
- **Baselines:** no proposal is owed, as in the feature proof. Nothing was inspected.
- **Not covered:** the same as in the feature proof.

## The feature proof's findings

| Finding | Reading at `cfabd285b` |
| --- | --- |
| `reviewer-1`: Chromium drew a page before its `<main>` had been parsed | **Closed.** The link names `<footer id="site-footer">`, which follows `</main>` on every page. With the HTML held for 700ms just after `<main>`'s start tag, in the middle of its content, just before `</main>` and just after it, Chromium paints at 728ms to 924ms and WebKit at 706ms to 1,043ms. At `d9e599492`, Chromium painted at 40ms to 120ms with the first three pauses. These figures agree with the implementer's, 720ms to 780ms and 716ms to 1,061ms. |
| `reviewer-2`: #855's witness couldn't see `reviewer-1` | **Closed.** #855 r2's witness pauses just before `</main>`. PC1 splits each page at `</main>`, the only one on each page, holds it for 700ms, and reads the first contentful paint of a load and two steps. MA, the link naming `<main>` as at `d9e599492`, fails PC1 in Chromium at 48ms to 80ms. MB, the link removed, fails PC1 in Chromium and WebKit. Firefox skips PC1. |
| `reviewer-3`: PK12's row needed a frame that #855 property 1 forbids | **Closed,** as _Unit 5's feature proof_ ruled. `isWithoutExpect` removes the page's `<link rel="expect">` only from the HTML that a server created with it serves. Three call sites pass it: PK12's row, HM1's row function, which makes its rows at 320px and 599px, and `readArrivalAnimations`. `readArrivalAnimations` serves PL-3's row on `/`, and the fixture's row in `snapshot-fixture.node.test.ts`, whose build has no link. So the exclusion is the ruling's four rows and no other. PC1 keeps the link. The four rows pass in the three engines locally and in CI. |
| `reviewer-4`: the pull request's description was from before the ruling | **Closed.** It describes the head: the link that names the footer, the two rulings, the four rows, and the mutations that the report has. It says that `verify` is pending, which was true when it was written. |

## The mutations

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| MA: the link naming `<main id="site-main">` | PC1 fails | skipped | passes |
| MB: no link | PC1 fails | skipped | PC1 fails |
| MK: PK12's controls displayed before the parser has passed the script after them | PK12 fails: no frame has the controls undisplayed | the same | the same |
| MH: HM1's old grid under 600px | HM1 fails at 320px and 599px: the hero has two places | the same | the same |
| MP: each root's `<style>`s after its nodes | PL-3 fails, 35 animations | PL-3 fails, 24 animations | PL-3 fails, 9 animations |

- **MA passes in WebKit,** and that isn't a finding. WebKit ends the block at the named element's end tag, after PC1's pause, as #855 r2's _Evidence_ and the plan's readings say. So MA is a fault in Chromium only, and MB shows the link's mechanism in both engines.
- **The repeats.** All five ran in the three engines. The four rows' witnesses read frames that an engine draws while a page arrives, which engines implement differently, and MA and MB change `rel="expect"`, which Chromium and WebKit implement differently.
- **The implementer's record** has MA, MB, MK, MH and MP in Chromium, with the same rows failing. My Chromium runs agree, with the same assertions. In Chromium, the paints with MA and MB are 48ms to 84ms here and 220ms to 472ms there, and all of them are before the end of the pause.
- **PK12 in Firefox.** In MP's first pass, Firefox also failed PK12's row once, at its first assertion. PK12's row isn't MP's subject, and it passed in Firefox in MP's second pass, unmutated locally and in CI. The coordinator reports that PK12 can fail at random in WebKit until #895 merges. I didn't read further whether this Firefox failure has the same cause.

## Findings

None. The recheck found no defect in the unit at `cfabd285b`.
