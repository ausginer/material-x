# #896, third recheck of the feature proof: the comment of #895's row (#895 r2)

**Files read at `d85f58b5f`**, the head of `repo/site-wait-paint-1` and of #896, in slot c. Written by the reviewer on 2026-12-21, on the coordinator's task. It follows the [second recheck](recheck-2-claude.md), which raised `reviewer-5`.

**Governing records:** #895 r2, and the architect's [ruling on `reviewer-5`](../../site-wait-paint-1/site-wait-paint-rulings.md#reviewer-5-webkits-frame-depends-on-the-names-svg-and-the-comment-says-so-before-the-merge) at `b8cfa5564`.

**Scope:** the diff `b8cfa5564..d85f58b5f` and #896's description, against the ruling's required property and the readings in [recheck-2.txt](checks/recheck-2.txt). The recheck read no engine, because the ruling asks for no new run.

**Verdict: `reviewer-5` is closed, and no finding remains at `d85f58b5f`.** `verify` on that head was still running, so this verdict doesn't include it.

- **The diff is the comment alone.** It changes one comment in `packages/site/tests/rows/fonts.node.test.ts`, and no code.
- **The dependence.** The comment and the description both say that WebKit's frame after the wait depends on the SVG of the logo's name, and that the mark's SVG alone isn't enough. Neither gives a reason for it, as the ruling requires.
- **The failures.** Each names the replacement that it was read with, and matches the readings:

  | Logo | What the comment and the description say | recheck-2.txt |
  | --- | --- | --- |
  | The name's SVG replaced by text, the mark kept | the row fails, and the paint comes with the rest | the row fails, 2 of 2; 0 of 5 paint before the rest, and the paint comes 2015 to 2031 ms after the wait's end, with the rest at 2002 to 2003 ms |
  | Both replaced by text | the row fails, with no first contentful paint | the row fails, 2 of 2; 5 of 5 with no paint 15 s after `DOMContentLoaded` |

- **The passes.** The description also says that the row passes, and that 5 of 5 readings paint before the rest, as built and without the mark's SVG. recheck-2.txt has both.

## Mutations and baselines

The recheck repeated no mutation, because no code changed. Those of the second recheck stand. No baselines proposal exists, and nothing that a visual row draws changed.
