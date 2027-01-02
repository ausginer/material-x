# The quiet set names and the code colors without a time limit (#1324, #1367 r1, #1380), after the comment's repair: recheck

**Files were read at:** `d1ca44fa5` (`repo/quiet-token-names-1`, slot `p`), PR #1380, on 2027-01-01. **Subject:** `88ff3abef..d1ca44fa5`, after the [feature proof](feature-proof-claude.md) accepted `88ff3abef`. Another reviewer wrote that proof.

**Verdict: accepted at `d1ca44fa5`, with no finding.** `verify` was still running on this head when this was written ([run 53206198061](https://github.com/ausginer/material-x/actions/runs/53206198061)), and the merge waits for it.

## The feature proof's findings

- **reviewer-1, tier C, is closed.** The comment at `tokenizeTimeLimit` in `packages/site/src/code/highlight.ts` now reads: _"After a time limit, Shiki stops reading a line and reports nothing, so on a slow machine colors would be missing or wrong (#1367)."_ Each part is true, and agrees with _What happens_ of #1367 r1:
  - **It stops reading a line.** In the installed `@shikijs/vscode-textmate`, `_tokenizeString` compares two readings of `Date.now()` and leaves the line when the limit has passed. It doesn't compare them when the limit is 0.
  - **It reports nothing.** `_tokenizeString` marks the result as `stoppedEarly`, and no other package of Shiki's reads that mark.
  - **Colors would be missing or wrong.** The proof's [`clock.txt`](checks/clock.txt) has both: a line that is plain as a whole, and lines whose rest is drawn as a string or as an attribute's name. The sentence no longer says that the fault is limited to one line, which is right, because the next lines can be read wrongly too.
- **reviewer-2 has its own issue, #1395,** which is open. Property 1 of #1367 r1 now names the site's own build and leaves the API reference to #1395. It asks the same of this unit as r0 did.

## Nothing else has changed

`git diff 88ff3abef d1ca44fa5` outside `.plan/` has one file, `highlight.ts`, and in it the two lines of this comment alone. The other changes are the proof's own files, the architect's report, and the readings and probes of the API reference.

## The comments

- **The `comments` pass read `88ff3abef..d1ca44fa5`** and has no finding. It read `highlight.ts` whole, and the parts of Shiki that the claim depends on.
- **The growth report:** _"No JSDoc of an exported declaration or its member changed."_

## What wasn't read

- **No test was run and no mutation repeated,** because no code changed. The proof's readings in the three engines stand.
- **The architect's readings of the API reference** weren't repeated. They are evidence for #1395 and not for this unit.
- `packages/site/dist` wasn't built or touched.
