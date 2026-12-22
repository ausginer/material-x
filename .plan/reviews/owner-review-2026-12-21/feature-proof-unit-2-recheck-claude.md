# #933, unit 2 of the owner's review: recheck of the repair

**Files read at `b9e0af6bd`,** the head of `repo/template-include-1` and of #933, in slot n. The delta is `705d89c95..b9e0af6bd`, the repair of `reviewer-1` and `reviewer-3` of the [feature proof](feature-proof-unit-2-claude.md). Written by the reviewer on 2026-12-22, on the coordinator's task.

**Governing records:** #931 r0, read with `node .scripts/finding.ts 931 r0`, [`repo:RD-157`](../../decisions/RD-157.md) property 9 and [`repo:RD-208`](../../decisions/RD-208.md). The implementer's record is [`unit-2.md`](../../owner-review-2026-12-21/unit-2.md#after-the-feature-proof).

**Verdict: both findings are repaired, and I found no new one. #931 r0's properties are met. The unit is accepted at `b9e0af6bd` once `verify` [run 51011922890](https://github.com/ausginer/material-x/actions/runs/51011922890) passes there.** That run was in progress when I wrote this, so my reading for Firefox and WebKit is pending.

| Finding | State |
| --- | --- |
| `reviewer-1`: an error about `@attribute` in another module had a place in the component's file | repaired |
| `reviewer-2`: an error about the kind of a base's static names no place | #942 r0, not part of #933. Its behavior is unchanged at this head |
| `reviewer-3`: three row titles named "the template's marker" | repaired |

## `reviewer-1`: repaired

- **The errors name the refused code.** I ran the feature proof's [probe](probes/unit-2-error-places.ts.txt) again ([readings](checks/unit-2-recheck-error-places.txt)). Each `attribute-accessor` and `attribute-decorator` error ends with the trait's file, line and column as written, and has no offset, line or code frame of the component. This holds in a rolldown build and on the dev server. For `@attribute(make())`, the dev server showed `consumer.ts:7:28` before. Now the message ends with `refused.ts:7:14`.
- **Every reader has it:** a component that composes the trait, a `converters` call, a base class in the module, and a trait list's tuple alias.
- **[More cases](probes/unit-2-recheck-cases.ts.txt):** CRLF line ends with characters outside the Basic Multilingual Plane on the line, and a refused `@attribute` in a second trait of the module. Both places are right.
- **An error in the module that is built itself** keeps its position, and the dev server shows its line.
- **No other error keeps an offset of another module.** I read each place in the plugin's source that raises an error. Every remaining one either carries its module or gives an offset in the component, except #942's, which gives none.

## #931 r0

- **The required property, with its witness, is met.** The rows of `builds.node.test.ts` have a refused member after a call macro and an `@attribute` accessor, on lines before it and on its own line, with Vite and tsdown and in both plugin orders. A new row does the same for a refused `@attribute`.
- **Property 1 is met.** The dev server's rows read no position, line or frame for `trait-member`, `attribute-accessor` and `attribute-decorator`, with a component longer than the trait's offset.

## `reviewer-3`: repaired

The three titles now say that the template includes the live region or the outline. The rows are otherwise unchanged.

## `RD-208`

The repair changes only what happens after an error. material-x built with the plugin before and after the repair gives the same 656 files, byte for byte ([reading](checks/unit-2-recheck-mutations.txt)). So property 6 still holds, and the rest of the feature proof stands. [`trait-flattener-plugin.md`](../../../.agents/docs/trait-flattener-plugin.md#diagnostics) says what the errors do now.

## Engines

- **Node, locally:** `vite-traits-plugin` 298 rows, `macros` 246 and `vite-custom-element-assets` 57, all passing.
- **Chromium, locally:** the three files with a new title, 693 rows passing and 5 skipped.
- **Firefox and WebKit:** pending, from run 51011922890. The delta changes no source that runs in a browser, and only titles in the three browser files.

## Mutations

[Output](checks/unit-2-recheck-mutations.txt). The changed mechanism runs in the build and not in an engine, so none is repeated in the three engines.

- **Mine, in Node,** each caught: the fault of `reviewer-1` put back (F), no mapping through the macros' expansion (G), a module read for its declarations left out (H), the offset kept beside the place (I), and a place one line too low (J). F, G and H are the implementer's r1, r2 and r3.
- **Read from the implementer's [record](../../owner-review-2026-12-21/checks/unit-2-attribute-mutations.txt):** m1 and m3 again on the changed `place()`, both caught.

## Baselines

No proposal exists, and none is owed: material-x's built files are unchanged.

## Scope

- **Read:** the whole delta, and each place in `packages/vite-traits-plugin/src` that raises an error.
- **Not read:** a trait of another package's built JavaScript, or one that a plugin loads and not the disk, which #931 leaves out. I didn't run lint or typecheck, and CI's `static` job passed in run 51011922890.
