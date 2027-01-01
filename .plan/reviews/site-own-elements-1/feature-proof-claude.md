# PR #1342, the group of seeds as the site's own element: feature proof

**Files were read at:** `e352382df`, the head of `repo/site-own-elements-1` and of PR #1342, against `main` at `e12dc14bc`, the merge base.

**Governing records:** [`repo:RD-285`](../../decisions/RD-285.md), its [plan](../../site-own-elements-1/site-own-elements-plan.md) and #1279 r1. The implementer's [report](../../site-own-elements-1/site-own-elements-report.md) was read as a claim.

**Verdict: the behavior is accepted in Chromium, Firefox and WebKit, and the pull request can't merge as it is.** `verify` fails on this head, because two of the unit's probes aren't formatted (own-elements-1). A second finding is one sentence that the unit made false (own-elements-2). Both are tier C and for the implementer. Neither touches the site's code.

| Property | Result | Evidence |
| --- | --- | --- |
| #1279, property 1 | Holds | Without a project's shape in what the picker loads, that project's row alone fails, for each of the four, in each engine |
| `RD-285` 1 to 4 | Hold | Read in the code: one element in two places, on core's `ControlledElement`, with no shadow root, private to `packages/site` |
| `RD-285` 5 | Holds | `controls.ts`, `palette.ts` and `home-entry.ts` use the element's value, color, source, `change` and focus, and name nothing inside it. Home's inline script is the exception that the decision allows |
| `RD-285` 6 | Holds | The rows, the pictures and the readings below, in each engine |

## Findings

### Two probes aren't formatted, so `verify` fails (own-elements-1)

**Tier C, for the implementer. It holds the merge.**

- **Contract:** [`handoff.md`](../../../.agents/docs/handoff.md#verify-what-you-changed): each edited `.ts` file is formatted, and nothing is proposed for merging until `verify` passes on its head.
- **Current behavior:** `aube exec just fmt-check` fails in the job `static` of [run 52868471912](https://github.com/ausginer/material-x/actions/runs/52868471912), and names `.plan/site-own-elements-1/probes/html.ts` and `look.ts`. `oxfmt --check` on the unit's files gives the same two here.
- **Why it is a problem:** the branch can't merge. The job also stops at that step, so its `lint`, `typecheck`, `typecheck-declarations` and `m3-spec-check` haven't run on this head.
- **Required property:** `static` passes on the head.

### The JSDoc of the state `held` says that no element is defined (own-elements-2)

**Tier C, for the implementer.** The agent `comments` found it too.

- **Contract:** a comment is true of the code beside it.
- **Current behavior:** in `packages/site/tests/support/snapshot.ts`, lines 27 and 28, `LoadState` says of `held`: _"every `customElements.define` held back, so the page's scripts have run and no element is defined"_. Since this unit, lines 59 to 62 define each element whose name begins with `site-` at once. On Home, `site-seeds` is defined and upgraded in that state.
- **Why it is a problem:** the author of a row chooses the state by this text. A row that reads `site-seeds` before its upgrade in `held` would read the upgraded element. `off` is the state that has it as the HTML gives it. The new JSDoc of `holdDefinitions` has the exception, but that function isn't exported.
- **Required property:** what `LoadState` says of `held` is true of the site's own elements.

## What the task asked to read with care

- **#1314's rule and row on the bar.** The rule in `home.styles.css` and the row's part `seeds` name `site-seeds` now, and no source or row names the class `seeds` any more. With the class back in the built rule, the row on the count of the lines fails in each engine. The pictures of the bar at 360, 700 and 1280px are equal before and after.
- **`tests/support/snapshot.ts`.** The change is sound, apart from the sentence of own-elements-2.
  - On a real page, the import that defines `site-seeds` runs before Home's entry reads its value, so `held` without the exception was a state that no visitor meets.
  - The rows still see an upgrade that changes something. When the upgrade moves the swatches by 9px, PL-3's three rows on Home with scripts off fail in each engine. The rows in `held` don't see it. When the element writes the snapshot's marker, PL-6's two rows on Home fail in each engine.
- **HM4, HM7 and HM8** pass on this head, with builds made anew, the ones that have to fail included, and in `verify`'s full run.
- **`apply-stored-theme.ts`** isn't changed, and the question on it wasn't reviewed.

## The proof that a visitor sees and hears no change

Two builds were compared, of `e12dc14bc` and of `e352382df`, in the three engines ([readings](checks/readings.txt)):

- **The look:** the implementer's 28 pictures are equal, byte for byte, in Chromium, Firefox and WebKit.
- **What a visitor meets,** by a [probe](probes/parity.ts) of the review: 40 readings on Home and on drag's page, all equal in each engine. They are the accessibility tree of the bar and of the popover, the ring, the state layer, the focus and the texts after each step with the pointer, the arrow keys and Tab, what is stored, the bar with scripts off, and the bar in forced colors.
- **The closing,** because the note of an arrow key now ends at the next opening and not when the popover closes. No frame of a closing draws a ring, before or after, by Escape, by the palette icon or by a press outside.
- **The HTML:** the group's tag, its class and the hashes of file names differ, as the report says.

## Comments

The agent `comments` read the unit's whole code diff. It read these files whole: `controls.ts`, `useArrowKeyNote.ts`, `site-seeds.ts`, `palette.ts`, `load-picker.ts`, `ThemeControls.astro`, `home-entry.ts` and `project-page.astro`. It read `controls.styles.css`, `snapshot.ts`, `picker.node.test.ts`, `project-colors.node.test.ts` and core's `element.ts` in part. It has one finding, which is own-elements-2.

The growth report, as printed:

```
No JSDoc of an exported declaration or its member changed.
```

**The comment that left `controls.ts`** had these conditions, and each is in the new text or no longer applies:

- WebKit doesn't match `:focus-visible` after an arrow key, and a press in the group ends the note: `useArrowKeyNote`'s JSDoc.
- An arrow key of an earlier opening gives no ring: the JSDoc of `focus()`.
- `beforetoggle` and not `toggle`: no code listens to either for the note now. The order that replaces it, first the note and then the focus, is held by PK10's row on a key before the opening's `toggle`.

## Scope

**The affected files, unmutated,** one engine at a time: `picker`, `home`, `project-colors`, `back-forward-cache`, `scheme`, `snapshot`, `snapshot-rest` and `snapshot-fixture`, and in Chromium also `gates` and `tests/snapshot`. All pass, except the rows with an engine condition, which are skipped. The three site jobs of run 52868471912, which is a full run on this head, pass too.

**Mutations repeated in the three engines** ([output](checks/mutations.txt), [script](probes/mutate.ts)); each fails the row of its property in each:

- each of the four shapes taken out of what the picker loads (SE-1);
- the element defined by the chrome's entry (SE-2);
- its content built anew at the upgrade (SE-3);
- one name for the radios of both groups (SE-4);
- no note of an arrow key, the note kept at a reopening, removed after the focus, and kept at a press (SE-5). The missing ring after a real arrow key shows in WebKit alone, as the row says;
- the bar's rule with the class (#1278);
- the snapshot's marker written at the upgrade (PL-6).

**The review's own mutations:** an upgrade that moves the swatches, and Home's entry without the early pick, in the three engines. In Chromium: no focus at the opening, no `change`, the value not set, and the source not shown. Each fails a row.

**Read from the implementer's record alone:** `site-seeds` defined by the chrome's entry without the rest of the picker's elements.

**Not checked:**

- **A screen reader, Safari itself and a real phone.**
- **The steps of `static` after the formatting,** for the whole repository. The lint of the site's changed files and the site's typecheck pass here.
- **The merge with today's `main`,** which has moved since `e12dc14bc`.

**Baselines:** the unit has no proposal, and changes no visual row.

## Recheck at `96ca46a3b`

**Verdict: accepted, with no new finding.** The subject is the one commit after `712c377de`. No browser run was owed, because the commit changes no code: two comments, and the formatting of two probes.

- **own-elements-1 is closed.** `static` passes on this head in [run 52881546733](https://github.com/ausginer/material-x/actions/runs/52881546733), with the steps that the failure had kept from running. The two probes are what `oxfmt` makes of their text at `712c377de`, byte for byte.
- **own-elements-2 is closed.** `LoadState` says of `held` that only the elements whose names begin with `site-` are defined, and `holdDefinitions` defines exactly those at once. The old text had no condition for the caller, so none is lost.
- **`site-seeds.ts`:** one word has another spelling, and nothing else differs.

The agent `comments` read `site-seeds.ts` and `snapshot.ts` whole, and has no findings. The growth report, as printed:

```
packages/site/src/picker/site-seeds.ts | SiteSeeds | 74 -> 74 words (+0) | no growth on main before it
```

**Not finished when this was written:** the browser, site, `docs` and `measurements` jobs of that run. The merge waits for them.
