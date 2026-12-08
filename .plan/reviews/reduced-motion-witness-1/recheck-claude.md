# #643, the select's reduced-motion witness and three test headers: recheck

**Files read at `73a33e10b`**, the head of `material-x/reduced-motion-witness-1` and of #643, from `origin`, detached in slot e. Diff reviewed: `9e9d3b295..73a33e10b`, against the [feature proof](feature-proof-claude.md) at `ffa7c5bed`.

Written by the reviewer on 2026-12-08.

**Governing records:** #630 r0, and the feature proof's `reviewer-1`.

**Verdict: accepted at `73a33e10b`.** `reviewer-1` is closed, and there is no new finding.

- **`verify` run [48166684641](https://github.com/ausginer/material-x/actions/runs/48166684641) passed on the head** ([CI](checks/recheck-ci.txt)). `static`'s root format check reports every file formatted. The unit's three test files pass in the `chromium`, `firefox` and `webkit` jobs.

## Scope

- **Read:** the diff `9e9d3b295..73a33e10b`, and `verify` on the head.
- **Ran:** `aube exec oxfmt --check` on `.plan/reduced-motion-witness-1/report.md` at the head, which passes.
- **Not run:** the browser rows locally. The remediation changes one line of a record and no test or source, so the feature proof's runs stand.

## `reviewer-1`, closed

- **The change** is one blank line after line 14 of `.plan/reduced-motion-witness-1/report.md`, between a list item's paragraph and the next item. That is the line the formatter asked for. The commit changes nothing else.
- **The required property holds.** Every file that the branch adds passes the repository's format check, locally and in `verify`'s `static` job.

The feature proof's findings on properties 1 and 2, its reading of the rows' order, and its limits stand.
