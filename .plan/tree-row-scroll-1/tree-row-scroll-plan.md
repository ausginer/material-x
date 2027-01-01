# The row of the spec pages' tree waits for the browser's scroll: the plan

**Planned 2027-01-01 by the architect, on `repo/tree-row-scroll-1`,** for #1384, revision 0, from `6f0d77d17`. The issue has the cause, the properties and their witnesses. One architect session does the whole unit ([rule](../../.agents/docs/agent-workflow.md#one-architect-session-for-a-whole-unit)).

## The existing solution

**`expect.poll` on a read of the page,** which the site's rows already use where the browser does something a moment later. In the same file, `packages/site/tests/rows/spec-page.node.test.ts`, _"should open at the section that the address names, with the link in view in the tree, in a window of …"_ polls the section's place until the browser has scrolled to it. The unit changes one row of that file and nothing else of the site.

## The approach

- **The row polls at every stop,** the one that the script focuses included, until the focused element is whole in the list or is outside it. One rule covers the script's focus and the key's, as the issue recommends.
- **What the poll reads is the text of an element that isn't whole in the list,** so the failure names the link by itself.
- **The row stops at the first such element.** To go on, it would wait for the whole limit at each of up to 46 stops, and could reach the row's own limit of 30 s before it reports anything.
- **The poll has Vitest's default limit of 1 s,** as the file's other polls have. The latest scroll that the issue read came within 64 ms.
- **The count of the links that the key reached stays,** because without it a row whose focus never enters the list would pass.

## Rejected

- **A wait for `scrollend`.** A stop that needs no scroll has no such event, so the row would have to know which stops scroll.
- **A wait for two frames,** as the file's `scrollPage` does. It is a fixed wait, which the issue rejects.

## Work

1. The row, then the format, lint and type checks of [`handoff.md`](../../.agents/docs/handoff.md).
2. The issue's witnesses: 50 runs in WebKit of the row before and after the change, and the row in Firefox on a build without the list's `scroll-padding-block`. Then the whole file in Chromium.
3. The report with the readings, and the pull request with `Closes #1384`.

#1358 changes other places of the same file, so nothing outside the row moves.
