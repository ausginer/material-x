# PR #538 — recheck of the feature proof of roving focus (`repo:RD-111`, `repo:RD-116`, `repo:RD-117`, #529)

**Files read at:** `46b52fc30`, the head of PR #538 (`core/roving-focus-1`), pulled into slot f, on 2026-12-05. The [feature proof](feature-proof-claude.md) read `caba955d0`. Since then, `308e83861` holds the architect's rulings, `8c51f22d9` the implementer's code and rows, and `46b52fc30` the report's section. The head didn't change during the recheck.

**Subject:**

- the plan's [_Feature proof's rulings, 2026-12-05_](../../roving-focus-1/roving-focus-plan.md#feature-proofs-rulings-2026-12-05), with R16 and _The implementer's list_;
- the report's [_The feature proof's remediation_](../../roving-focus-1/roving-focus-report.md#the-feature-proofs-remediation) and its `checks/remediation-witnesses.txt`;
- the change from `caba955d0` to `46b52fc30`: `useRovingTabindex.ts`, core's rows, one group row and the records.

The browsers are Playwright's Chromium, Firefox and WebKit, headless, on Linux.

**Verdict: no findings remain.** reviewer-1 to reviewer-4 are repaired as ruled, and R16 holds. Each new row fails under its mutation, and each mutation fails the same rows in Chromium, Firefox and WebKit. `verify` passes on the head. reviewer-5 stands as the architect ruled, with no change.

## `verify`

Run [47535674522](https://github.com/ausginer/material-x/actions/runs/47535674522) on `46b52fc30` (`pull_request`): **success** ([extract](checks/verify-47535674522.txt)).

- Every job passed except `records` and `deploy`, which were skipped.
- `chromium`: 8181 passed, 16 skipped. `firefox`: 6567 passed, 1 expected fail, 298 skipped. `webkit`: 6547 passed, 7 expected fail, 312 skipped.
- Core's `useRovingTabindex.browser.test.ts` (152 rows), `tests/button-group/`, `slotted-content.browser.test.ts`, `press-target`, `core/press-target.spec` and `button/SwitchCore` passed in each engine's job. `axe.browser.test.ts` passed in `chromium` and is skipped in the others, as always.

`46b52fc30` changes only records, and the run is a full one.

## Readings

1. **Unmutated, locally:**
   - core's file: 152 of 152 in each engine;
   - `tests/button-group`: 318 of 318 in each engine;
   - in Chromium, `slotted-content`, `axe`, `core/press-target.spec` and `button/SwitchCore`: 211 of 211.

   The transcript is [`checks/recheck-mutations.txt`](checks/recheck-mutations.txt).

2. **Mutations in the three engines,** with [`recheck-mutate.py`](recheck-mutate.py), each alone on the head. Core was rebuilt for the group's runs.

   | Mutation | Rows that fail, the same in Chromium, Firefox and WebKit |
   | --- | --- |
   | M0: `useRovingTabindex.ts` at `caba955d0` | R16's _"should await a name that is never defined once, whatever elements of it come and go"_ |
   | M4: the returned function does nothing | core: the same 3 rows as in the proof; group: reviewer-2's _"should move the tab stop to the button of a value that the page sets while focus is outside"_ |
   | M16: no nested element awaited for its definition | the nested late-definition row and R16's row |
   | M18: an element between the item and the host not read for `display` | reviewer-1's two rows: _"should pass the items of a container whose style hides it on an arrow key"_ and _"… out of the tab stop at the next change"_ |
   | M19: the group gives no signal on `value` | reviewer-2's row |

   These agree with the implementer's Chromium record.

3. **R16, by reading.** The controller now keeps a `Set` of names. `read()` awaits a name only when it isn't pending, and the reaction calls `readDefined(name)`. It closes over the name and the controller's closure, whose state is the slot, the current assigned nodes, the items and the observer. No element is held beyond what the host holds. When the name is defined, `readDefined` reads the slot again, upgrades the candidates of that name and reads the items. This covers the clone case, which the unchanged clone and upgrade rows witness.
   - The JSDoc states the bound: _"The controller awaits a custom element name's definition at most once at a time, and a wait keeps no element reachable."_
   - No row of late definitions, clones or upgrades changed. `git diff caba955d0 8c51f22d9` adds three core rows and one group row, and changes no other row.

## The feature proof's findings

| Finding | State at `46b52fc30` |
| --- | --- |
| reviewer-1 (B) | **Repaired.** R12 has two rows for a container hidden by `style.display` alone. M18 fails both in the three engines |
| reviewer-2 (B) | **Repaired.** R10 has a group row for a `value` that the page sets while focus is outside. M19 and the group's M4 fail it in the three engines |
| reviewer-3 (A) | **Repaired** as R16. The waits are per name and hold no element. R16's row fails at `caba955d0`, with five waits, and under M16, with none, in the three engines |
| reviewer-4 (C) | **Repaired.** The report's two earlier _Engines_ sections carry dated corrections that name `caba955d0` and run 47532117871's success. The remediation's section names `8c51f22d9` and its run, queued when written. That run was later cancelled, superseded by run 47535674522 on `46b52fc30`, which this recheck records |
| reviewer-5 (C) | **The shape stands,** as the architect ruled. No change was asked for, and none was made |

## Scope and limits

- **R16's row counts waits, not reachability.** It is the witness that the ruling names. A form that awaited once per name and still closed over an element would pass it. The reading above, not a row, shows that the head's reaction holds no element. No heap reading was made.
- **Not repeated:** the proof's other mutations, M1 to M3, M5 to M15 and M17, since the remediation leaves their mechanisms unchanged; the size reading (+25 B Brotli for the controller); screen readers and Safari.
- **Scratch:** the mutation logs stayed in the scratch directory and were removed. Each mutated file was restored with `git checkout`, and slot f's tree was clean after the runs, apart from this record.
