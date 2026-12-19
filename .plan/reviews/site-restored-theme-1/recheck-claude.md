# #867, a page restored from the back/forward cache: recheck of the feature proof

The reviewer's recheck of pull request #867. It reads branch `repo/site-restored-theme-1` at **`72146ec33d4b904359fadc1b622f6dcfea8f6d82`**, in slot h, on the coordinator's task, 2026-12-19. The governing records are #807 r2, read with `node .scripts/finding.ts 807 r2`, and [`repo:RD-170`](../../decisions/RD-170.md) property 5 and [`repo:RD-48`](../../decisions/RD-48.md) property 4, read at `5c8e2e5b8`. The remediation is `952218a23..72146ec33`, on the architect's [ruling](../../site-restored-theme-1/review-ruling.md) on `reviewer-1` of the [feature proof](feature-proof-claude.md).

**Verdict: accepted at this head.** `verify` passes on it. Property 5 of #807 r2 holds in Chromium in each case that this recheck read, and the new row is its witness: it fails with the sources at `2f7f1e201` and with the ruling's mutation. The six earlier rows are unchanged and pass, and the proof's mutations M1 to M8 give the proof's results. Two new findings, both of tier C, don't block:

| Finding | Tier | Whose |
| --- | --- | --- |
| `reviewer-2`: no row reads a reset to the default theme on a page without storage | C | the architect, because #807 r2 names the witness |
| `reviewer-3`: the pull request's description says nothing of a restore without storage, and calls the result a load's | C | the implementer |

## The earlier finding

| Finding | Result | What it rests on |
| --- | --- | --- |
| `reviewer-1`: without storage, a restored page loses the visit's theme and keeps the visit's scheme | Closed | The row _"should keep a theme and a scheme picked on it at / without storage"_ passes. It fails with `2f7f1e201`'s `packages/site/src`, with the inline roles and the default surface gone. The proof's _nostorage_ probe, repeated at the head, reads the same page before the step back and after it |

## The properties of #807 r2

| Property | Result | What it rests on |
| --- | --- | --- |
| 1: with storage that can be read, a load's theme and scheme | Met | The four rows of property 1 pass. M1, M2, M6 and M7 fail them as the proof read. The probe's _writefail_ reads a page whose writes throw: Coral and dark were picked on Home and couldn't be stored, and the restored page has the default theme and the system's light scheme, as its reload has. That is the property's _"also when the visit's last pick couldn't be stored"_ |
| 2: the controls of a restored page | Met | The rows read the top bar's switch, the popover and Home's bar, also without storage. M3 and M4 fail the rows as the proof read |
| 3: no request when nothing changed, or without storage | Met | The unchanged rows and the row without storage count no request from the step back. M8 fails the unchanged row at `/` with 2 requests. The probe counts none in each case without storage that it reads |
| 4: the pages still enter the cache | Met | Every row requires a `persisted` `pageshow`. M5b fails all seven rows with `persisted: false`, the new row included |
| 5: without storage, the theme and the scheme that the page was left with | Met | The new row: Coral under _Vibrant_ picked in the popover and dark picked with the top bar's switch on Home are there after `/components/` and back, with 49 inline roles, the dark surface and the controls. The probe reads three more cases, each the same before the step back and after it with no request: Coral picked in Home's bar with the popover never opened, Coral picked on `/roadmap/`, and Coral then the default seed picked on Home, which comes back in the default theme and dark |

**The mechanism, by reading.** `picker.ts`'s effect writes the selection to the root's `data-seed` and `data-variant` with the roles, and removes both with the starting selection. Without storage, `apply-stored-theme.ts` leaves the root as it is on a restore, and `controls.ts` reads the root, finds the visit's pick and changes nothing. With storage, the head's script writes both attributes again from the stored entry, which it already did before the change, so the picker's write changes nothing that property 1 reads. No stylesheet or script in `packages/site/src` other than these three reads the two attributes. The comments in `picker.ts`, `controls.ts` and `apply-stored-theme.ts` say this, and the notes say where the pick is kept, as the ruling's item 5 asks.

**The six earlier rows are unchanged.** The test file's diff from `2f7f1e201` adds a sentence to its header, the `denyStorage` helper, a branch of `open()` for it, and the new row. No earlier row's steps or assertions change.

## Engines

- **Chromium, locally:** `back-forward-cache`, `home`, `scheme`, `roadmap`, `picker` and `output` pass together, 172 rows: the proof's 171 and the new row.
- **Firefox and WebKit, from CI:** `verify` run [50505605225](https://github.com/ausginer/material-x/actions/runs/50505605225) on `72146ec33` passed. In its `firefox` and `webkit` jobs, `picker` (58 rows), `home` (64), `roadmap` (34), `scheme` (7) and `output` (2) pass, and `back-forward-cache` is skipped, 7 of 7, as its `runIf` says. Its `chromium` job passes all six files, `back-forward-cache` with 7 rows.
- **The row runs in Chromium only,** for the reason that the proof read again and #807's _Not read_ gives, so a mutation that it can't catch in Firefox or WebKit isn't a finding.

## Mutations

[Readings](checks/recheck.txt), part 2. All are in `packages/site/src`, each on a fresh build, in Chromium only because the row is skipped in the other two engines. After the last one, the head's sources gave 7 of 7 again.

**Repeated by the reviewer:**

| Id | Change | Property | Result |
| --- | --- | --- | --- |
| W1 | `packages/site/src` as at `2f7f1e201` (the ruling's first witness) | 5 | caught, the new row alone: 0 inline roles, the default dark surface |
| W2 | `apply-stored-scheme.ts` drops the visit's scheme on a restore without storage (the ruling's second witness) | 5 | caught, the new row alone: `light dark`, the switch off |
| N1 | `picker.ts` doesn't write the pick to `data-seed` and `data-variant` | 5 | caught, the new row alone |
| N2 | `picker.ts` doesn't remove `data-seed` and `data-variant` with the starting selection | 5 | **survives** (`reviewer-2`) |
| M1 | `apply-stored-theme.ts` doesn't apply again on a restore | 1 | caught, 4 rows |
| M2 | `apply-stored-scheme.ts` doesn't apply again on a restore | 1 | caught, 4 rows |
| M3 | `scheme-switch.ts` doesn't read again on a restore | 2 | caught, 4 rows |
| M4 | `controls.ts` doesn't read again on a restore | 2 | caught, 2 rows at `/` |
| M5 | the head adds an `unload` listener | 4 | survives, as in the proof: this Chromium caches the page anyway |
| M5b | the head holds a Web Lock that the next page requests | 4 | caught, 7 rows |
| M6 | a restore without an entry leaves the inline roles | 1 | caught, the reset at `/` |
| M7 | a restore without a choice leaves `data-scheme` | 1 | caught, the reset at both pages |
| M8 | every restored selection is set and none is marked as the page's | 3 | caught, the unchanged row at `/`, 2 requests |

M4 doesn't fail the new row, and needn't: without storage the root and the selection already name the visit's pick, so there is nothing for `controls.ts` to read again. M9 of the proof, which the proof called equivalent, isn't repeated: the remediation doesn't change the lines that it mutates.

**Read from the implementer's record and not repeated:** none. The [witnesses](../../site-restored-theme-1/checks/witnesses.txt) record the proof's M8, W1 and W2, and this recheck repeated each.

## Baselines

No baselines proposal exists for #867 at this head. The pull request has no `record-baselines` label, and no pull request targets the branch. The remediation adds no visual row, and the two attributes that it writes are read by no stylesheet. No inspection is owed, and no `baselines` pass was launched.

## Scope

- **Read:** the diff `952218a23..72146ec33`: `picker.ts` (the attributes), comments in `controls.ts` and `apply-stored-theme.ts`, the test file, the notes and the witnesses. The pull request's description.
- **Ran in slot h,** one engine at a time with nothing else of the slot running: the six affected files unmutated in Chromium, 13 changes of the sources in Chromium, and the [probe](probes/recheck-probe.ts.txt) in Chromium ([readings](checks/recheck.txt), part 1). Other slots' sessions may have been running on the machine.
- **Not covered:** Safari, and Firefox's and WebKit's own caches, as #807's _Not read_ says. A pick made on another page of a visit without storage, which the ruling leaves unruled. A restore without storage with the popover open.

## Findings

### No row reads a reset to the default theme without storage: `reviewer-2`, tier C

- **Finding:** when `picker.ts` keeps `data-seed` and `data-variant` with the starting selection (N2), every row of `back-forward-cache.node.test.ts` passes in Chromium. The mutation breaks property 5 for a page without storage whose visitor picks a theme and then the default one.
- **Current behaviour:** at the head, without storage, Coral then the default seed and dark picked on Home come back after `/components/` and back as they were left: the default theme, dark, no inline role, no `data-seed`, and the controls on _#63A002 · Tonal spot_. With N2, the page is left in the default theme with `data-seed="coral"` on the root, and comes back in Coral: 49 inline roles, the surface `rgb(26, 17, 16)`, and the popover and the bar on Coral. With storage the head's script removes the attributes on a restore, so the rows with storage can't see the difference.
- **Contract:** #807 r2 property 5: _"keeps the theme and the scheme choice that it had when the visitor left it"_. Its witness picks a theme and the other scheme, and names no reset.
- **Why it is a problem:** a later change could leave the two attributes with the starting selection and pass every row, and a page without storage would then come back in a theme that the visitor had replaced. No behaviour changes today, so it doesn't block. #807 r2 names the witness, so whether a row reads this case is the architect's.
- **Evidence:** N2 and its build's probe, and the head's _reset_ probe, in the [readings](checks/recheck.txt).
- **Required property:** a row fails, in Chromium with its cache on, when a page without storage comes back in a theme other than the one that it was left with after a pick of the default theme.

### The pull request's description is silent on a restore without storage: `reviewer-3`, tier C

- **Finding:** the description says that a restored page shows the visitor's last theme and choice _"as a load of it would"_, and describes the row at `/` and `/roadmap/` only.
- **Current behaviour:** without storage, the head's restored page keeps the theme and the scheme picked on it, which a load of it wouldn't have (#807 r2 property 5). The description names neither that rule nor the row without storage, nor `picker.ts`'s write of the root's attributes.
- **Why it is a problem:** the description becomes the squash commit's message. Its sentence is untrue of a page without storage, which #807 r2 now covers. No behaviour changes.
- **Required property:** the description states what the head does for #807 r2, property 5 included.

## Next

`reviewer-2` goes to the architect, and `reviewer-3` to the implementer. Neither blocks the merge. Nothing else is open on #867 at this head.
