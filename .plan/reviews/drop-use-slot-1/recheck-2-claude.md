# PR #755, the second amendment of `repo:RD-176` property 8: recheck of reviewer-4

**Files were read at:** `a09484a3f`, the head of `core/drop-use-slot-1` and of PR #755, in slot c, clean and equal to `origin`. **Change reviewed:** `72245f510..a09484a3f`: the architect's second amendment (`65cccf83d`) and the JSDoc of `mx-filter-chip` and `useClickActivation` (`a09484a3f`).

**Governing records:** [`repo:RD-176`](../../decisions/RD-176.md) property 8, as amended the second time; the [plan](../../drop-use-slot-1/drop-use-slot-plan.md#the-second-amendments-work), _The second amendment's work_; reviewer-4 of the [recheck](recheck-claude.md#findings) at `95cc91e8f`.

**Lens:** feature proof, recheck, limited to reviewer-4.

**Verdict: reviewer-4 is closed, and the unit is accepted at `a09484a3f`.** The earlier recheck accepted everything else at `95cc91e8f`, and no code has changed since. `verify` passes on the head, run [49511301801](https://github.com/ausginer/material-x/actions/runs/49511301801). There is no new finding.

## Scope

- **Read:** the whole diff, and the `@event click` of all five components at the head.
- **Ran:** no test, probe or mutation. Every changed line under `packages` is inside a JSDoc comment, so the [probe](checks/recheck-probe.txt) and the [mutations](checks/recheck-mutations.md) of the earlier recheck describe this head too.
- **Not covered:** everything outside reviewer-4, for which the earlier recheck and its limits stand.
- **Baselines:** none is owed. The change draws nothing, and the pull request has no `record-baselines` label.

## reviewer-4

**Required property:** `mx-filter-chip`'s documentation names only the sources that can aim a `click` at it.

| Where | What it says at `a09484a3f` | Evidence that it is true |
| --- | --- | --- |
| `mx-filter-chip`'s `@event click` | _"A `click` aimed at the element itself, such as the page's `click()`, is replaced unless …"_, and no `<label>` | The probe's `label.click()` and `label press` lines for the chip are each `[]` in the three engines. Its `click()` lines show the `click` and its replacement |
| `useClickActivation`'s JSDoc | a `<label>`'s activation is a source _"when the host is form-associated"_ | The probe's `<label>` lines show a `click` for the four buttons and none for the chip |
| The four buttons' `@event click` | unchanged: _"a `<label>`'s or the page's `click()`"_ | Each class sets `formAssociated = true`. No chip does, and neither does a trait of core |
| `RD-176` property 8 and 8.4 | a `<label>` is a source only when the component is form-associated, and each text names only its own sources | It agrees with [`repo:RD-154`](../../decisions/RD-154.md) property 2, _"No chip is form-associated"_, and with the three rows above |
| The plan's item 2, and the documentation unit's item | corrected in the same way | The same |

The hook has no other caller in `packages/material-x/src` than these components: `SwitchCore.ts`, which the two switch buttons use, `button.ts`, `icon-button.ts` and `filter-chip.ts`.

## CI

Run 49511301801 is a full run of `a09484a3f` merged into `main` at `d6ff2dd99`, which is `main`'s head now. `static` passes all its steps, `fmt-check`, `lint` and `typecheck` among them.

| Job | Test files | Tests |
| --- | --- | --- |
| `chromium` | 373 passed | 13048 passed, 30 skipped |
| `firefox` | 264 passed, 1 skipped | 10206 passed, 12 expected fail, 446 skipped |
| `webkit` | 263 passed, 2 skipped | 9958 passed, 3 expected fail, 703 skipped |

`useClickActivation`, `chip/chip`, `button/button` and `button/SwitchCore` pass in each of the three.

## Mutations

- **Repeated in the three engines:** none. No mechanism changed.
- **Read from the implementer's record:** none. The earlier recheck repeated all 17 itself.
