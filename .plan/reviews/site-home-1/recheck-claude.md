# #794, the site's Home and Get started (S4): recheck of the feature proof's findings

**Files read at `3aed48553`**, the head of `repo/site-home-1` and of #794, in slot b. Written by the reviewer on 2026-12-16, on the coordinator's task. The [feature proof](feature-proof-claude.md) read `a12a53dbc`.

**Governing records:** [`repo:RD-184`](../../decisions/RD-184.md), [`repo:RD-182`](../../decisions/RD-182.md), [`repo:RD-170`](../../decisions/RD-170.md) properties 4 and 9, the plan's [rulings](../../site-home-1/site-home-plan.md#rulings-on-the-feature-proofs-findings-2026-12-16), PK12 in the [picker's plan](../../site-picker-1/site-picker-plan.md#rows), and the implementer's [report](../../site-home-1/site-home-report.md#the-feature-proofs-findings).

**Verdict: `reviewer-1`, `reviewer-2` and `reviewer-3` are repaired, and their rows can fail. #794 isn't accepted yet,** because of two new findings. `reviewer-6` is a missing row. `reviewer-5` is a fault that `a12a53dbc` had too and that the feature proof missed, and the architect says whether #794 waits for it.

| Finding | Tier | State, and whose it is |
| --- | --- | --- |
| `reviewer-1`: a step back leaves another seed marked than the page's | A | repaired |
| `reviewer-2`: a seed pressed before the upgrade is dropped | A | repaired, as `RD-184` decides |
| `reviewer-3`: CC5 reads only each card's first snippet | B | repaired |
| `reviewer-4`: the back/forward cache keeps the old theme | A | registered as #807, and not read again |
| `reviewer-5`: a theme that another tab stores while Home loads is marked in the bar, and the page doesn't have it | A | new, the architect |
| `reviewer-6`: no row fails when Home takes the stored seed for a visitor's pick | B | new, the implementer |

## The three repairs

- **`reviewer-1`.** After a step back and after a reload, with another seed or the starting seed picked elsewhere, the bar marks the page's seed alone from its first frame on. The earlier seed is picked with one press. Let the restored state through, and the row fails in each engine: after a step back in Chromium and WebKit, and after a step back and a reload in Firefox.
- **`reviewer-2`.** A seed pressed early stays marked, and the page, the text, the entry and the popover follow it with the stored variant. The row fails in the three engines when the pressed seed isn't read, when the picker isn't loaded for it, and when the variant is the starting one (R8).
- **`reviewer-3`.** CC5 reads each snippet of each card. It fails in the three engines with `white-space: pre` on every snippet, and with it on every snippet but a card's first, which survived before.

**Cases that no row has, right in the three engines** ([readings](checks/recheck-probes.txt)):

- a seed pressed early and then the stored seed again, which changes nothing and loads no picker;
- an arrow key before the upgrade, with a stored theme. In WebKit, ArrowRight on the last seed selects nothing, before the upgrade and after it;
- a press early, and then a variant and another seed before the schemes arrive: the last choices stand;
- a press early, and then a reload or a step away and back before the modules: the press isn't restored;
- a step back, and then a press before the modules: the press stands.

## Findings

### A theme that another tab stores while Home loads is marked in the bar, and the page doesn't have it: `reviewer-5`, tier A

- **Current behavior.** Home is open with the default theme, and its modules haven't arrived. In another tab, the visitor picks Coral. When Home's modules run, the bar marks Coral and says _#F0553C · Tonal spot_, and the page stays Green. Pressing Coral changes nothing, because its radio is already checked. The other way round, a Coral page whose theme is reset in another tab marks Green and stays Coral.
- **How it ends.** Opening the palette, picking another seed or loading the page again brings the two together.
- **When it happens.** Only when the other tab stores its theme after Home's head script has run and before Home's modules run. That is short on a fast connection and lasts as long as the modules take on a slow one.
- **It isn't the repair's.** The source of `a12a53dbc` does the same in the three engines. The feature proof didn't read the case.
- **Why it is a problem.** `RD-184` property 3 says that the bar _"marks the seed of the page's theme"_ and that each other seed is picked with one press. `RD-170` property 9 says that it _"shows the selection in effect"_.
- **Why it is the architect's.** `RD-182` property 1 defines the selection as _"the stored seed and variant"_, which the bar does show here. No record says which theme the page has when the stored one changes while it loads. #807 asks nearly the same of a page from the back/forward cache. Whether #794 waits is his to say.
- **Evidence.** The first cases of each engine in the [readings](checks/recheck-probes.txt), for both builds.
- **Required property.** Once Home's elements have upgraded, the bar's seed, variant and text are those of the page's colours, also when another tab has stored a theme in the meantime.

### No row fails when Home takes the stored seed for a visitor's pick: `reviewer-6`, tier B

- **Current behavior.** The page is right. The entry tells a press from the stored seed by the radio's `checked` attribute, which the inline script writes. Two mutations remove that, and PK12 and HM9 pass with each, 39 rows of 39 in the three engines ([output](checks/recheck-mutations.txt)):
  - **R6:** the inline script sets the radio's property, as it did at `a12a53dbc`;
  - **R7:** a pick is a checked seed that differs from the stored one, as in the prototype.
- **What a visitor would get** ([readings](checks/recheck-probes.txt)):
  - with R6, each load of Home with a stored theme requests the picker and the schemes, though nothing is pressed;
  - with R6 and with R7, a choice that another tab stores while Home loads is undone.
- **Why it is a problem.** R6 breaks `RD-170` property 4 and HM9's _"Loaded and not changed, Home requests neither the picker's script nor the schemes"_. HM9's row loads Home with the default theme only, where the inline script writes no seed. `RD-184` property 3 says that only a visitor's choice is a pick, and the rows hold that for the state that the browser restores alone.
- **Required property.** A row fails when Home, loaded with a stored theme and not changed, requests the picker or the schemes. A row for R7 depends on the answer to `reviewer-5`.

## The three points of the task

- **The `checked` attribute, and a theme that another tab stores.** Of the three forms read, the one in the code is the safest: it alone never undoes the other tab's choice. The case still has `reviewer-5`'s fault, and the missing rows are `reviewer-6`.
- **CC5 selects the tabs by script: sound.** The row reads how a snippet is laid out, and it requires that exactly the selected tab's snippet is shown, so a selection that does nothing fails it. CC1 presses the tabs. At 320px each of the 10 tabs also shows its snippet when the pointer presses it, once it is scrolled into view, in the three engines.
- **The three timeouts: very likely #767, and not this unit's.** Each of the three rows opens pages that wait for Google's fonts. With the fonts' host left unanswered, `404.html`, `/roadmap/` and Home don't finish loading in any engine. The implementer's run kept no log of its requests, so this isn't proven for that run. The whole suite passed here on its first run, 462 rows in 15 files ([output](checks/recheck-unmutated.txt)). PL-7's row has the network as its subject, so #767 leaves it as it is.

## Scope

- **Read:** the diff from `a12a53dbc` to `3aed48553` in `packages/site` and in this unit's records. The rest of it is `main`'s, through a merge with no conflict to resolve.
- **Ran in slot b,** on fresh builds: Chromium's whole suite, 15 mutations in the three engines, and the [probes](probes/recheck-probes.ts.txt) in the three engines.
- **`verify` passed on `3aed48553`:** run [49824155927](https://github.com/ausginer/material-x/actions/runs/49824155927). Firefox's and WebKit's unmutated pass is read from it: `picker` with 52 rows, `code-card` with 14 and `home` with 53, the same counts in each engine.
- **Not covered:**
  - the rest of S4, which the feature proof read;
  - #807's case, and real Safari;
  - another tab that stores the light or dark scheme while Home loads;
  - HM8 and the eight tiles, as before.
- **The baselines.** The unit changes no package with visual rows, so it owes no proposal. The `baselines` pass wasn't launched.

## Mutations

- **Repeated in the three engines:** the implementer's eight witnesses of PK12, his two of CC5 and his one of HM9, and the review's R6 to R9 ([script](probes/recheck-mutations.ts.txt), [output](checks/recheck-mutations.txt)). His eleven each fail their row in each engine.
- **R9,** each checked seed taken for a pick, reaches no row: the site's build fails, because the snapshot refuses a page whose script changes its HTML.
- **Read from the implementer's record:** SR1's witness, in the three engines.
- **The other witnesses** are of files that the repair doesn't change. The feature proof ran them.

## Next

The implementer adds `reviewer-6`'s row with R6 as its witness. The architect rules on `reviewer-5`.
