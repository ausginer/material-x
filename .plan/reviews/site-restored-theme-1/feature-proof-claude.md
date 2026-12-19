# #867, a page restored from the back/forward cache takes the stored theme and scheme (#807): feature proof

**Files read at `2f7f1e201`**, the head of `repo/site-restored-theme-1` and of #867, in slot h. Written by the reviewer on 2026-12-19, on the coordinator's task.

**Governing records:** #807 r1, read with `node .scripts/finding.ts 807 r1`; [`repo:RD-170`](../../decisions/RD-170.md) property 5 and [`repo:RD-48`](../../decisions/RD-48.md) properties 3 and 4, read at `5c8e2e5b8` as the implementer read them; the implementer's [notes](../../site-restored-theme-1/implementation-notes.md) and [witnesses](../../site-restored-theme-1/checks/witnesses.txt).

**Verdict: not accepted at `2f7f1e201`.** One defect stands, `reviewer-1`: a page restored without storage takes back the visitor's pick of a theme but keeps their pick of a scheme. Every other property of #807 holds in Chromium, and `verify` passed on the head.

| Finding | Tier | Whose |
| --- | --- | --- |
| `reviewer-1`: without storage, a restored page loses the visit's theme and keeps the visit's scheme | A | the implementer; the architect says which rule applies without storage |

## Findings

### Without storage, a restored page loses the visit's theme and keeps the visit's scheme: `reviewer-1`, tier A

- **Current behavior.** `localStorage` throws on every page, and the system is light. On Home the visitor picks Coral in the popover and presses the top bar's switch. The page is Coral and dark. The visitor opens `/components/` and goes back, and Chromium restores Home from its cache (`pageShows` `[false, true]`). Home now has the default Green colours in the dark scheme: no inline role is left, the surface is `rgb(18, 20, 14)`, and the popover and the bar show _#63A002 · Tonal spot_ with _Dark_ on. Before the step back the surface was `rgb(26, 17, 16)`. A reload gives Green in light, `rgb(249, 250, 239)`. The restored page matches neither the page that the visitor left nor a load of it.
- **The mechanism, by reading.** Without storage the head's two scripts leave the root as it is, as their comments say. The picker never writes the root's `data-seed` and `data-variant`, so they still name the theme that the page loaded with. `controls.ts`'s `pageshow` listener reads them, finds Green, and sets the selection to Green. The mounted picker's effect then removes the roles. `scheme-switch.ts` reads `data-scheme`, which its own effect wrote for the visit's choice, so the scheme stays dark. On `main` at `5c8e2e5b8` nothing in `packages/site/src` listens for `pageshow`, so the same restore keeps Coral and dark.
- **Why it is a problem.** The body and the decisions that it names differ on this case, and the head breaks each of them on one half:
  - #807 r1 property 1 says that a restored page has _"the theme and the scheme that a load of it would have at that moment"_, and _"with no stored choice it follows the system"_. A load without storage is Green and light. The head's dark scheme breaks it.
  - `RD-170` property 5 says that _"without storage a pick recolours the page for the visit"_, and `RD-48` property 4 that _"without storage, the switch works for the visit and the page follows the system on the next one"_. A step back is in the same visit. The head's Green theme breaks them.
  - The implementer's notes say: _"Without storage they leave the root as it is, so a pick or a choice made for the visit stands."_ That is true of the scheme and false of the theme.
- **Judged by the body,** as [findings.md](../../../.agents/docs/findings.md) says for a review, property 1 isn't met for the scheme. Whichever text the architect keeps, one half of the page breaks it.
- **Evidence.** _nostorage_ in the [readings](checks/probes.txt), with the [probe](probes/review-probe.ts.txt). The row has no case without storage, so nothing in the suite reads it.
- **Required property.** Without storage, a page that the browser restores from its cache follows one rule for both the theme and the scheme, and the page and its controls show the result. The rule is the one that the architect keeps: a load's (#807 r1 property 1), or the visit's (`RD-170` property 5, `RD-48` property 4).

## What holds

- **Property 1, with storage.** A theme and a scheme picked on `/components/` are on `/` and `/roadmap/` after the step back: the surface, the root's computed `color-scheme` and the 49 inline roles. A reset there gives the default theme, no inline role and `light dark`. Mutations M1, M2, M6 and M7 each remove one part of this mechanism, and the row catches each one.
- **Property 2.** The top bar's switch, the popover and Home's bar show the restored selection and scheme. M3 and M4 remove the readings in `scheme-switch.ts` and `controls.ts`, and the row catches both. M4 is caught only at `/`, the one page with these controls. The bar is also right when the popover was never mounted, and so is a popover that was open when the visitor left (_baronly_ and _open_ in the [readings](checks/probes.txt)). The finding's _Not read_ lists the second case, and the row doesn't cover either.
- **Property 3.** An unchanged restore requests nothing at `/` or `/roadmap/`. The implementer's mutation, M8, marks no restored selection as the page's. I repeated it in Chromium, and the row at `/` catches it with 2 requests. A changed restore of Home with the popover never mounted requests nothing either (_baronly_).
- **Property 4.** Each row requires that the last `pageshow` was `persisted`. M5b holds a Web Lock that the next page also requests, which keeps Chromium from restoring the page, and all six rows fail with `persisted: false`.

## Engines

- **Chromium, locally:** the row passes 6 of 6 at the head. The affected files pass together: `back-forward-cache`, `home`, `scheme`, `roadmap`, `picker` and `output`, 171 rows.
- **Firefox and WebKit, from CI:** `verify` run [50498483241](https://github.com/ausginer/material-x/actions/runs/50498483241) on `2f7f1e201` passed. In its `firefox` and `webkit` jobs, `home`, `scheme`, `roadmap`, `picker` and `output` pass, and `back-forward-cache` is skipped, 6 of 6, as its `runIf` says. Its `chromium` job passes all six files.
- **Why the row is skipped there, read again.** As the rows start them, Playwright's Firefox 159.0 and WebKit 27.2 load `/roadmap/` again on a step back (`pageShows` `[false]`). With Firefox's cache preferences set, the step back never reached the page, so that reading is inconclusive (_engines_ in the [readings](checks/probes.txt)). The row's header and #807's _Not read_ give the reason, so the mutations that the row can't catch in those engines aren't a finding.

## Mutations

[Output](checks/mutations.txt). All are in `packages/site/src`, run in Chromium, each on a fresh build.

**Repeated by the reviewer.** The rule asks for each mutation in the three engines, but the row is skipped in Firefox and WebKit, so they ran in Chromium only:

| Id | Mutation | Property | Result |
| --- | --- | --- | --- |
| M1 | `apply-stored-theme.ts` doesn't apply again on a restore | 1 | caught, 4 rows |
| M2 | `apply-stored-scheme.ts` doesn't apply again on a restore | 1 | caught, 4 rows |
| M3 | `scheme-switch.ts` doesn't read again on a restore | 2 | caught, 4 rows |
| M4 | `controls.ts` doesn't read again on a restore | 2 | caught, 2 rows at `/` |
| M5 | the head adds an `unload` listener | 4 | survives: this Chromium caches the page anyway, so it removes nothing |
| M5b | the head holds a Web Lock that the next page requests | 4 | caught, 6 rows |
| M6 | a restore without an entry leaves the inline roles | 1 | caught, reset at `/` |
| M7 | a restore without a choice leaves `data-scheme` | 1 | caught, reset at both pages |
| M8 | the implementer's: every restored selection is set and none is marked as the page's | 3 | caught, unchanged at `/`, 2 requests |
| M9 | `controls.ts` sets and marks an equal restored selection too | 3 | survives; equivalent |

M9 removes only the check that skips an equal selection. With it removed, an unchanged restore writes the same roles and the same entry again and loads nothing. No property names that difference, so I call M9 equivalent.

**Read from the implementer's record:** only M8, which I repeated above. The record has no other mutation.

## Baselines

No baselines proposal exists for #867. The pull request has no `record-baselines` label, and no `baselines/*` pull request targets the branch. The unit adds no visual row. Its sources change only what a restored page does, plus the removal path of a script that a loading page runs with no inline style. So I owe no inspection, and launched no `baselines` pass.

## Scope

- **Read:** the diff from `5c8e2e5b8` to `2f7f1e201`. It changes `packages/site/src` (six files), adds the row, and adds the unit's record.
- **Ran in slot h,** one engine at a time with nothing else running: the row and the affected files unmutated in Chromium, 10 mutations in Chromium, and the review's probes in Chromium, Firefox and WebKit.
- **Not covered:** Safari, and Firefox's and WebKit's own caches, which Playwright doesn't use. A restore where storage reads but doesn't write.
