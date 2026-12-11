# A row for the group's springs starting with the member's — report

**Implements finding #709 r0, on `material-x/spring-group-start-1` from `origin/main` at `95685845e`, on the coordinator's task.** Written by the implementer on 2026-12-11. It witnesses [`repo:RD-156`](../decisions/RD-156.md) property 5, its first bullet: a standard group's neighbours start their springs in the same task as the pressed member's spring.

## The row

`packages/material-x/tests/button/press.spec.browser.test.ts`, in S2-10's group rows: _should start the neighbours’ springs in the task of the member’s, for a press and for its release_.

The row reads the input's dispatch, not the extent:

- A listener on the window lists the members' springs, in the capture phase, before the event reaches the button.
- A second listener lists them again in the bubble phase, after every listener of the target has run. That is the `pointerdown` for a press and the `pointerup` for its release.
- The springs in the second list and not in the first are the ones that the event started, in its task.

For a press of the middle member and for its release, the row expects these springs: the first member's `--_squeeze-after`, the middle member's `--_press` and the last member's `--_squeeze-before`.

A spring that starts in a later task, a frame or a timer away, isn't in the second list, whenever the row reads. So the result doesn't depend on whether a frame runs before the row reads. As the finding says, no row that reads the extent on the clock can be the witness.

## Readings

[`checks/group-start.txt`](checks/group-start.txt), in Chromium, Firefox and WebKit:

| Source | Result |
| --- | --- |
| unmutated | passes in the three engines |
| `squeeze-next-frame`: `settle(getMembers())` in `requestAnimationFrame` | fails in the three engines |
| `squeeze-late`: `settle(getMembers())` 50 ms later | fails in the three engines |

Each failure lists only the middle member's `--_press`, for the press and for the release. The two mutations are the finding's, from `probes/mutate.sh` of `spring-press-1` at `6eb402cf9`.

In Chromium, `press.spec.browser.test.ts` passes, 67 rows. `just typecheck` is clean, and `just fmt`, `lint-fix`, `fmt` and `lint` on the changed file report no error.
