# #580, `@withParts`: third recheck, of the merge of `main` with #577

**Files read at `5aa3d9018`**, the head of `repo/template-parts-1` and of #580, detached in slot f. It merges `origin/main` at `065796092` into `b5a036d8e`, the record of the [acceptance](recheck-2-claude.md#acceptance) at `32173a9cf`. `main` has gained #577 (`36e4fcfdb`, `mx-checkbox` and `mx-radio` on one `CheckableCore`), #588 and #586 since `d7c9010ae`.

Written by the reviewer on 2026-12-07.

**Governing records:** [`repo:RD-136`](../../decisions/RD-136.md), properties 2, 3, 8 and 9, and #577's [`CheckableCore`](../../checkable-core-1/checkable-core-report.md).

**Scope:** the conflict's resolution against `RD-136` and #577's `CheckableCore`, and nothing else of the unit.

**Verdict: accepted at `5aa3d9018`, with no findings.** `verify` run [47786778554](https://github.com/ausginer/material-x/actions/runs/47786778554) passed on `5aa3d9018`. Every job passed: `scope`, `static`, `system-deps` (3), `docs`, `measurements`, `chromium`, `firefox` and `webkit`.

## The resolution

`git show --remerge-diff 5aa3d9018` shows five conflicted files: `checkbox.tpl.html`, `checkbox.ts`, `radio.tpl.html`, `radio.ts` and `switch.ts`, under `packages/material-x/src/`.

- **The templates take #577's structure.** `checkbox.tpl.html` and `radio.tpl.html` are `main`'s `<button id="activator">` with `<!--#ripple-->` in place of `<div class="ripple"></div>`, at the same position. The `<input>` side of the branch is gone. `$ripple`'s template, `ripple.tpl.html`, is `<div class="ripple"></div>`, so each composed template is `main`'s template.
- **The classes keep the hook and list the part.** `checkbox.ts` and `radio.ts` are `main`'s, plus the `withParts` import, `$ripple` beside `useRipple` in the ripple import, and `@withParts($ripple)` on the class. Each still calls `useRipple(this, root.querySelector('.ripple')!)`, which is property 9: the component finds the part's element in its own root and passes it to the hook. `CheckableCore.ts` at the head calls no ripple code. The branch's own call through `useCheckableBehavior`'s third argument went with the `<input>` core, which #577 deleted.
- **`switch.ts`** keeps `withParts`, and drops `CheckableProps`, which `main` had removed and nothing in the file names. `switch.tpl.html` merged without conflict, with the marker in `.handle`, where `main` has the element.
- **Against `main`,** these five files and `switch.tpl.html` differ only by the edit that the branch makes to each ripple user: the marker, the import and the decorator. The branch's own diff to these files from the merge base `d7c9010ae` is the same edit.
- **Nothing is left by hand.** At the head, `class="ripple"` is in no template but `ripple.tpl.html`. The 17 templates with `<!--#ripple-->` belong to the 17 classes with `@withParts($ripple)`, file for file.

No baselines proposal exists, and the head changes no screenshot against `main`. The visual rows of the checkbox, the radio and the switch passed against `main`'s baselines in CI's `chromium` job, the only engine that has baselines.

## Readings

In Chromium and Node, after `aube install` and a build of core, the traits plugin and the assets plugin:

- **material-x's typecheck** (`nx run @ydinjs/material-x:typecheck`) passes;
- **`tests/checkbox`, `tests/radio`, `tests/switch`, `tests/core/elements`, `tests/core/parts.*` and `tests/core/shadow-tree-lint.node.test.ts`:** 14 files, 420 passed and 1 skipped. The visual files don't run locally.

## Mutations

[Script](probes/recheck-3-mutate.py), [transcript](checks/recheck-3-mutations.txt). One mutation at a time, over the files above, in Chromium and Node.

| Mutation | Fails |
| --- | --- |
| k1: `checkbox.ts` without `@withParts($ripple)` | 7 files: the checkbox's, `tests/core/elements`' three, and the parts and lint rows |
| k2: `checkbox.ts` without its `useRipple` call | 2 rows of `checkbox.spec.browser.test.ts` |
| k3: `radio.ts` without `@withParts($ripple)` | 7 files: the radio's, `tests/core/elements`' three, and the parts and lint rows |
| k4: `radio.ts` without its `useRipple` call | 3 rows of `radio.spec.browser.test.ts` |
| k5: `checkbox.tpl.html` with `main`'s literal element in place of the marker | the build, with `part-marker` at `checkbox.ts:104:11`; both Node rows |
| k6: `radio.tpl.html` likewise | the build, with `part-marker` at `radio.ts:88:11`; both Node rows |

The k5 and k6 browser runs log the error and never finish: k5 reached its 900 s timeout, and I stopped k6 at the same state. Run on the two Node rows only, both fail because the package's build fails. The mutations are k1 to k6, all from this recheck, and none comes from an implementer's record.

## Observation

**A build error in a browser run stops the run instead of failing it** (k5, k6). The error is logged as a Vite pre-transform error, and the run waits. A missing marker is a misuse that property 8 names, and the build fails on it, so no row passes. The browser run only takes longer to fail. This is the harness's, and the unit's scope doesn't include it.

## Scope

**Covered:** the five conflicted files and `switch.tpl.html`, against `main` and against the branch's edit; `RD-136` properties 2, 3, 8 and 9 on them; `CheckableCore.ts` at the head, for ripple code; the ripple's markers and decorators across `src`; the affected rows in Chromium and Node; `verify` on the head.

**Not covered:** everything else that the merge brings from `main`, which `main`'s reviews and `verify` cover. The rest of the unit, which the [acceptance](recheck-2-claude.md#acceptance) at `32173a9cf` covers.

## Acceptance

**Accepted at `5aa3d9018`,** by the reviewer on 2026-12-07. The resolution keeps #577's `CheckableCore` structure and `RD-136`'s part for the checkbox, the radio and the switch, and `verify` passed on the head. #592 (tier B) is unchanged.
