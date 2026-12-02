# Relative links in the record index and in box-quad's record

The repair of `repo:RF-93` (#154) and `repo:RF-104` (#176), read and made on `origin/main` `6579daf5c`.

## Checked

[`probes/links.ts`](probes/links.ts) reads `.plan/00-index.md` and every tracked Markdown file of `packages/box-quad`. It reports each relative link whose file is missing, or whose anchor names no heading of a Markdown target. It skips fenced code and inline code spans, so `](o)` in the index's code spans isn't reported. Output: [before](checks/links-before.txt), [after](checks/links-after.txt).

## Repaired

Only the link targets changed.

- `.plan/00-index.md`: eight links into the deleted `packages/drag2/.plan/reviews/` are permalinks at `dbdfaf80f`, and the link to the host-invariant report's `#the-stop` is a permalink at `7667a2a5a`. `repo:RF-93` counted ten drag2 links; `main` holds eight.
- `packages/box-quad/.plan/plan.md`: four links into the deleted `packages/drag2/.plan` are permalinks at `dbdfaf80f`, and six links to the deleted `contract/05-cache-semantics.md` are permalinks at `9884b1fb1`.
- `packages/box-quad/.plan/reviews/03-C-correctness-review.md`: the link to `03-failure-table.md:27` loses `:27`.

## Not repaired

Two links in `.plan/00-index.md` that `repo:RF-93` doesn't name point to files that no commit on any branch holds:

- line 2148, `checkbox-error-1/checks/error-blocks.css`;
- line 3618, `handle-focus-1/checks/remediation-witnesses-repeat.txt`. The folder holds `remediation-witnesses-repeat-older.txt`, whose runs report no tests, which doesn't match the sentence's five failing runs.

Neither target can be chosen without a guess, so both are left for the architect.