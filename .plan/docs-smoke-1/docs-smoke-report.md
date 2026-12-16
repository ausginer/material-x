# The docs check counts nothing that closing a page cancels: the report

**Implemented 2026-12-15 by the implementer, on `repo/docs-smoke-1`,** on the coordinator's task for #781 r0, decisions at `083a96a7a`, from `origin/main` at `083a96a7a`. `repo:RD-14` property 6 governs and doesn't change. The readings are in [`witnesses.txt`](checks/witnesses.txt).

## What changed

`check` in `.scripts/docs-smoke.ts` copies the page's failures when the observed period ends, which is when the entry has reported its render and its `load` event has passed. It returns that copy. The listeners stay active until the page has closed, and what they record after the copy isn't counted.

The copy is made before the first page's `isSecureContext` assertion, not just before `page.close()`, because property 6 ends the period at the signal. The assertion adds its own failure to the copy.

## Witnesses

The probe is [`docs-smoke-hold-frame.ts`](probes/docs-smoke-hold-frame.ts), the architect's, formatted and otherwise unchanged. Its header documents its variables, and `witnesses.txt` has the commands.

- **The end of the observed period.** With the frame's request in flight at the close in each of 20 loads, 20 fail at the base and none at the head.
- **A failure within the period.** With the connection of the stories' chunk dropped, the check exits 1 and fails `top-app-bar--docs` and the top app bar's three stories, at the base and at the head.
- **Unforced.** At the head, 200 of 200 loads pass on two CPU cores, and the close cancelled the frame's request in 5 of them. `just docs-smoke` passes 288 of 288 pages.

Format, lint and the root `tsrs -p tsconfig.json --noEmit` pass. Lint doesn't cover the probe, because `.oxlintrc.json` ignores `.plan/`.

## Limits

The readings are local. CI's failure is intermittent, so one passing `verify` doesn't show the repair: the forced loads do.
