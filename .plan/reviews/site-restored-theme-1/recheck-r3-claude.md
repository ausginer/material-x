# #867, a page restored from the back/forward cache: recheck at #807 r3

The reviewer's second recheck of pull request #867. It reads branch `repo/site-restored-theme-1` at **`4ddeb007cdbe3cff98689adeeba1708595b24a7c`**, in slot h, on the coordinator's task, 2026-12-19. The governing records are #807 r3, read with `node .scripts/finding.ts 807 r3`, and [`repo:RD-170`](../../decisions/RD-170.md) property 5 and [`repo:RD-48`](../../decisions/RD-48.md) property 4, read at `5c8e2e5b8`. The remediation is `2e618de21..4ddeb007c`, on the architect's [ruling on the recheck](../../site-restored-theme-1/recheck-ruling.md), which answers `reviewer-2` and `reviewer-3` of the [first recheck](recheck-claude.md).

**Verdict: accepted at this head.** `verify` passes on it. The new row is the witness that #807 r3 adds to property 5: it passes at the head and fails with N2. The seven earlier rows are unchanged and pass. `reviewer-2` and `reviewer-3` are closed. This recheck finds nothing new.

## The earlier findings

| Finding | Result | What it rests on |
| --- | --- | --- |
| `reviewer-2`: no row reads a reset to the default theme without storage | Closed | The row _"should keep the default theme picked on it after another at / without storage"_ picks Coral and then the starting seed in the popover on Home, with every access to `localStorage` throwing, goes to `/components/` and back, and requires a `persisted` `pageshow`, the default light surface, no inline role, the system's scheme, the top bar's switch off, the popover and Home's bar on the starting selection, and no request from the step back. It passes at the head. With N2 it alone fails: 49 inline roles and Coral's light surface `rgb(255, 248, 246)` |
| `reviewer-3`: the pull request's description is silent on a restore without storage | Closed | The description at this head states property 5's rule, that a restore without storage keeps the theme and the scheme choice that the page was left with, `picker.ts`'s write of the root's `data-seed` and `data-variant`, and both rows without storage with their witnesses. Its sentence about a load's theme is now limited to storage that can be read |

## The properties of #807 r3

No property changed from r2 (Amendment 3), and `packages/site/src` is the same as at `72146ec33`, so the readings of the [first recheck](recheck-claude.md) for properties 1 to 4 stand at this head.

| Property | Result | What it rests on |
| --- | --- | --- |
| 1 to 4 | Met | The first recheck's readings at `72146ec33`, whose sources this head keeps. The seven rows that it read pass here, locally and in CI |
| 5: without storage, the theme and the scheme choice that the page was left with | Met | Both rows without storage pass. The new row covers the witness that r3 adds, a theme and then the default one picked in the popover, and fails with N2, the mutation that r3's witness names |

**The seven earlier rows are unchanged.** The diff `72146ec33..4ddeb007c` under `packages/` touches only `back-forward-cache.node.test.ts`: one line of its header comment becomes two, and the new row is added at the end. No earlier row's steps or assertions change. The rows' line numbers move by one.

## Engines

- **Chromium, locally:** `back-forward-cache.node.test.ts` passes, 8 of 8. The remediation changes no source, so no other file is affected.
- **Firefox and WebKit, from CI:** `verify` run [50514692955](https://github.com/ausginer/material-x/actions/runs/50514692955) on `4ddeb007c` passed. In its `firefox` and `webkit` jobs, `back-forward-cache` is skipped, 8 of 8, as its `runIf` says. Its `chromium` job passes it with 8 rows.
- **The rows run in Chromium only,** for the reason that #807's _Not read_ gives, so N2 ran in Chromium only.

## Mutations

[Readings](checks/recheck-r3.txt). One change of `packages/site/src`, on a fresh build, in Chromium. After it, `git checkout HEAD -- packages/site/src` left the worktree clean.

**Repeated by the reviewer:**

| Id | Change | Property | Result |
| --- | --- | --- | --- |
| N2 | `picker.ts` doesn't remove `data-seed` and `data-variant` with the starting selection | 5 | caught, the new row alone: 49 inline roles, the surface `rgb(255, 248, 246)`. It survived at `72146ec33` |

**Read from the implementer's record and not repeated:** none. The [witnesses](../../site-restored-theme-1/checks/witnesses.txt), r3 section, record N2 with the same result. The first recheck's W1, W2, N1 and M1 to M8 aren't repeated: they mutate sources that this remediation doesn't change, and none of them depended on the row that it adds.

## Baselines

No baselines proposal exists for #867 at this head. The pull request has no `record-baselines` label, and no pull request targets the branch. The remediation adds a node row and no visual row. No inspection is owed, and no `baselines` pass was launched.

## Scope

- **Read:** the diff `2e618de21..4ddeb007c`: the test file, the notes, the witnesses' r3 section. The pull request's description at this head.
- **Ran in slot h,** one run at a time with nothing else of the slot running: the test file unmutated in Chromium, and N2 in Chromium. Other slots' sessions were running on the machine.
- **Not covered:** what the first recheck left out: Safari, Firefox's and WebKit's own caches, a pick made on another page of a visit without storage, and a restore with the popover open.

## Findings

None. This recheck found no defect at this head.

## Next

Nothing is open on #867 at this head. The architect's acceptance of #807's closure at r3 on `4ddeb007c` is next, as the ruling says.
