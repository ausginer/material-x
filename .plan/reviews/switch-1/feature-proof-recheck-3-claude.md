# `mx-switch` (RD-93, #448) — third recheck of the feature proof

**Files were read at:** `412840fe3`, the head of #455 (`material-x/switch-1`), in slot `h`. The diff is `750ed281b..412840fe3`:

- the merge `e5e184158` of `origin/main` at `e96068be2`;
- the fixes `412840fe3`, with the [report](../../switch-1/switch-report.md)'s section _Fixes of the second recheck_ and its [witnesses](../../switch-1/checks/witnesses-recheck-2.txt).

Browsers: Playwright's Chromium 158, Firefox 159 and WebKit 27.2, headless, on Linux. Readings: [`checks/recheck-3.txt`](checks/recheck-3.txt).

**Subject:** the [second recheck](feature-proof-recheck-2-claude.md)'s `recheck-2-1` to `recheck-2-4`, against `RD-93` properties 2 and 3 as amended a sixth time and the plan's [ruling on `recheck-3`](../../switch-1/switch-plan.md#ruling-of-2026-12-02-on-the-rechecks-recheck-3); the merge; the visual rows.

**Verdict: the four findings are repaired, the merge keeps both sides, and no visual row changes. No new finding.**

- A press gives the switch the native checkbox's `focus` and `focusin`, at the host and at the document, with no ring, in the three engines.
- The new rows fail without the activator's `aria-hidden` (Chromium) or its `tabindex="-1"` (the three engines).
- The motion rows pass 16 of 16 in WebKit, and still fail in each engine without either of the handle's transitions.

## `verify`

**Run [46987828140](https://github.com/ausginer/material-x/actions/runs/46987828140) on `412840fe3` was in progress when this record was committed.** It is the first run since `bdc063a06`.

- `scope`, `static`, `docs` and `measurements` had passed.
- `chromium`, `firefox` and `webkit` were running.
- The 10 switch visual rows have no baselines on this branch until #456 merges, so `chromium` is expected to fail on them.

So this review's verdict for the unmutated pass in Firefox and WebKit waits on that run. Meanwhile, I ran the switch files unmutated in Firefox and WebKit locally, and they pass.

## Scope

**Covered:**

- **The affected files, unmutated:**
  - Chromium: `tests/switch/` (browser and spec), `axe`, `validatable` and `traits-baseline`, 381 rows; and the node project, 87 rows. All pass.
  - Firefox, `tests/switch/`: 139 pass, 11 skipped.
  - WebKit, `tests/switch/`: 138 pass, 12 skipped.
- **Mutations, in the three engines** ([script](probes/recheck-3-mutations.py.txt)), on `tests/switch/`'s browser files. Each fails its row in each engine that can show its property:

  | Mutation | Chromium | Firefox | WebKit |
  | --- | --- | --- | --- |
  | M10: the redirect at the activator's `focus`, as at `ee92ad12c` | The `focus` and `focusin` row fails | It fails | It fails |
  | M5: no redirect | The focus row fails | It fails | It fails |
  | M6: the activator stays enabled while disabled | Both disabled press rows fail | Both fail | Both fail |
  | M7: the keys click the host | Both key rows fail | Both fail | Both fail |
  | M8: no `aria-hidden` | _should have no node inside the switch_ fails | Survives | Survives |
  | M9: no `tabindex="-1"` | _should pass focus on with Tab_ fails | It fails | It fails |

  M8's row is one of the Chromium-only tree rows. That meets `recheck-2-2`'s required property, a row that fails in at least one engine. My readings agree with the implementer's Chromium record for M10 (its M-focus), M8 and M9.

- **The motion helper:**
  - At the head, the motion file passes 16 of 16 runs in WebKit.
  - It still discriminates, in each engine. Without the handle's `inset-inline-start` transition, the `checked` row fails. Without its `::before` transition, the `checked` and pressed rows fail.
  - The helper now keeps the transitions whose effect's target is `.handle`. A transition of `::before` has the handle as its target, with a pseudo-element, so the sizes stay in.
- **The probe of the second recheck, again at the head,** in the three engines ([test](probes/recheck-2-probe.browser.test.ts.txt)):
  - A press gives the switch `[doc:focus host:focus doc:focusin host:focusin]`, as it gives a native checkbox, with no `blur` or `focusout` outside the shadow tree. The switch ends focused, with no ring.
  - `Tab` and `Shift+Tab` stop at the host once.
  - The wrapping `<label>` and the target read as before.
- **The merge**, below.
- **The visual rows**, below.

**Not covered:** Safari; assistive technology; touch; the visual project in Firefox and WebKit, which CI doesn't run either; the content of `main`'s files beyond what the switch imports.

## The four findings

| Finding | State | Evidence |
| --- | --- | --- |
| `recheck-2-1`, a press fired no `focusin` | **Repaired** | The redirect runs at the activator's `focusin`. The new row compares the switch's `focus` and `focusin` with a native checkbox's. It fails under M10 in the three engines. |
| `recheck-2-2`, no row for the activator's `aria-hidden` | **Repaired** | _should have no node inside the switch_ reads the switch node's children, text included. It fails under M8 in Chromium. |
| `recheck-2-3`, no row for its `tabindex="-1"` | **Repaired** | _should pass focus on with Tab_ fails under M9 in the three engines. |
| `recheck-2-4`, the WebKit motion flake | **Repaired** | The helper reads only the handle's transitions. 16 of 16 WebKit runs pass. MM1 and MM2 fail its rows in each engine. |

## The merge

**It keeps every line of both sides.**

- Seven files changed on both sides. For six of them, `git merge-tree` gives the same result as `e5e184158`, so they are Git's own merge: `files.json`, `package.json`, `preflight-restore.css`, `react.ts`, `traits-baseline.json` and `axe.browser.test.ts`.
- In each of the seven, every line that either side adds after the merge base is in the merged file.
- The conflict, `visual-contracts.node.ts`, adds both sides' three lines: `main`'s circular progress indicator, then the switch. They are in the same order in the destructuring, the imports and the registry.
- Of `main`'s source changes, the switch imports only `ripple.ts`, whose change removes a comment.

## The visual rows and #456

**No visual row changes.** Three readings show it:

- **The code:** the fix changes the event that runs the redirect, and adds rows. The sheet, the template and the visual test file are unchanged, and the test fonts are too.
- **The probe:** the switch still ends focused with no ring.
- **The pixels:** in Chromium, locally, I recorded `switch.visual.browser.test.ts` over `e76d09ca4`'s core, switch and press-target sources, and again into an empty directory over the head's. The 10 images are byte-identical.

#456's baselines stand.

## Findings

**None.** The four findings of the second recheck are repaired, and nothing in the diff, the merge or the readings breaks `RD-93` properties 2 and 3 or the ruling's list.

## Routing

- **Gate:** `verify` 46987828140 on `412840fe3`, which has to pass in Firefox and WebKit for the affected files. Its `chromium` job's switch visual rows wait for #456.
- **Owner:** #456 can be merged as recorded.
- **Architect:** the switch's acceptance, once `verify` passes on the final head.