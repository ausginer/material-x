# Evidence for #722 and #723 (PR #724): review

**Files read at:** `749d2dcb4`, the head of PR #724 (`material-x/press-findings-1`), from `origin`, checked out detached in slot e. Its tree's `packages/material-x/src` and `packages/core/src` equal `f59553231`'s. The probes were also run at #721's head `49256110c`. The head didn't change during the review.

**Subject:** #722 r0 and #723 r0, read with `node .scripts/finding.ts <n> r0`, and the evidence that they cite: the two probes in [`.plan/press-findings-1/probes/`](../../press-findings-1/probes/) and their output in [`.plan/press-findings-1/checks/`](../../press-findings-1/checks/). The question is whether the probes show each issue's _What happens_ and _Evidence_, and whether anything in the issues overstates what they show. This review judges the evidence, not the repairs or the required properties.

**Verdict:** the evidence holds for both findings. I ran both probes again in Chromium, Firefox and WebKit, on main's source and at `49256110c`, and each reading that the issues cite came out the same ([reruns](checks/reruns.txt)). Nothing in either issue claims more than the probes and the source show, except one sentence of #723's _Why it is a problem_, which is broader than the test file. Three readings go beyond what the issues say. None of them weakens a finding (_Beyond the issues_).

## #722 — a link that the pointer drags off stays pressed in WebKit

| Claim | Probe reading (architect's, and the rerun) |
| --- | --- |
| WebKit, `mx-link-button` at `f59553231`: `pointerdown`, `dragstart`, `dragend`, with no `pointercancel` and no `pointerup` | `events=[pointerdown,dragstart,dragend]` up to the release, in both runs |
| The press value's target stays 1 through the drag and after the release | `pressed=1 moved=1 … released=1` |
| It goes to 0 at the next `pointerup` in the document, from a later press and release elsewhere | `afterSecondClick=0`, with one more event, `pointerup` |
| Chromium and Firefox dispatch `pointercancel` after `dragstart`, and the press ends there | `events=[pointerdown,dragstart,pointercancel,dragend]`, `moved=0` |
| At `49256110c`, `mx-list-link-item` behaves as `mx-link-button` in each engine | the same values and events for both tags, in each engine |
| At `f59553231`, `mx-list-link-item` has no press value, and its `<a>` matches `:active` after the release in WebKit and Firefox | `pressed=null`, `released=null active=true` in WebKit and Firefox, `active=false` in Chromium |

- **The source agrees with the rest of the issue.** At `49256110c`, `RD-164` property 8 puts the button family and the list items on one press module, as the issue says. At `f59553231`, only `ButtonCore.ts` imports `button/press.ts`. In `mx-sortable-list`, `useSortable.ts` sets `draggable = false` on a link item's anchor, as _Why it is a problem_ says.
- **Not overstated.** The issue limits the defect to WebKit, and its Required property's witness to WebKit. It names `mx-link-icon-button` under _Not read_.

## #723 — a list item with actions is lifted without its elevation transition

| Claim | Probe reading (architect's, and the rerun) |
| --- | --- |
| At `f59553231`, without `actions`, a `--_level` transition runs, and the first frame is between rest and lifted | `transition-property=[--_level]`, `running=[--_level]`, first frame 0.14 to 0.70 in my run, 0.18 to 0.70 in the architect's |
| With an `mx-icon-button` in `actions`, `transition-property` is `border-radius` alone, nothing runs on `--_level`, and the first frame reads the lifted value | `transition-property=[border-radius]`, `running=[]`, `0 -> 8`, in each engine |
| At `49256110c`, the same, with `--_rest-container-shape, --_pressed-container-shape` | so in each engine: `running` holds only the corners' properties, and `0 -> 8` |

- **The two rules.** At `f59553231`, `list/styles/item/main.styles.css` gives `:host` `transition: --_level var(--_drag-duration) var(--_drag-easing)`. `interactive-box.styles.css` sets `transition: border-radius …` on `:host:has(.actions:has-slotted)`. Neither rule is in a cascade layer: the sheet's only `@layer` block holds the unset private properties. So the more specific selector wins, as the issue says.
- **"Since #628."** The `:host:has(.actions:has-slotted)` rule came with `96737850f` (#628, 2026-12-08). The `--_level` transition was already on `:host`, last changed by `74d7b0240` (#387, 2026-12-01).
- **The records it cites.** `RD-146` property 7 puts an interactive item's handle in `actions`. `RD-60` property 4 keeps the lifted item's elevation and its duration, and its row 6 reads the elevation transition with the landing's pair. `list.mdx` tells a page whose list is used by touch to give its items a handle.
- **The first frame's value varies with load.** At `49256110c`, with both probe files in one run, the item without `actions` read 5.11 in Chromium and 1.37 in WebKit, still with a running `--_level` transition. The issue states the property as _"between its resting and lifted values"_, and gives 0.16 to 0.70 as what the cited output read. Both hold.

**One sentence is broader than the tests.** _Why it is a problem_ says _"The sortable rows lift only items without `actions`, so none of them sees the loss."_ In fact, the handle rows in `sortable-list.browser.test.ts` (`mx-sortable-list handle slot (#279)`) drag an `mx-list-button-item` by its handle in `actions`. What holds is narrower: the rows that read the lifted item's elevation lift a static `mx-list-item` without a handle. Those are _"should raise its elevation through a running transition"_ and `RD-60` row 6's _"should time the landing and the lifted item's elevation by the landing's pair"_, both through `createList`'s defaults. So no row sees the loss, as the issue concludes. Only the premise is too wide. Tier C: the finding's claim, tier and witness don't change.

## Beyond the issues

These readings come from the same probe output, and the issues don't state them. None is a finding against the evidence. They are for the architect, who owns the issues' text.

1. **In Firefox, the `<a>` keeps `:active` after a dragged link is released, until the next click.** My variant also reads `:active` after the second click. Firefox reads `released=… active=true` and `afterSecondClick=… active=false`, for both tags, on main's source and at `49256110c`. At `f59553231`, `mx-list-link-item`'s pressed corner is keyed on `:active` (`list/styles/utils.ts`: `pressed: pseudoClass('active')`). So on `main`, that item stays pressed after a drag in Firefox as well as in WebKit. #722's Evidence says _"its `<a>` still matches `:active` … in WebKit and Firefox"_, then concludes _"as it does on main"_ for WebKit alone. #721 moves the item to the press value, which ends at `pointercancel` in Firefox, so the Firefox case ends when #721 merges. Until then, `main` shows it.
2. **In WebKit, the press after the drag dispatches no `pointerdown`.** The second press and release at the page's corner add only `pointerup` to the log in WebKit. Chromium and Firefox add `pointerdown, pointerup`. That agrees with the issue's reading: WebKit still holds the first pointer down after the drag. It also means a click right after a link's drag has no `pointerdown` in WebKit, under Playwright. I didn't read this in Safari, and #722 lists Safari under _Not read_.
3. **Other link elements outside the press module.** `mx-link-fab` and `mx-link-card` don't use `button/press.ts` at `f59553231`, so #722 doesn't concern them. Whether their pressed styles key on `:active`, which Firefox and WebKit keep after a drag, I didn't read.

## Scope

**Covered:** both probes, rerun in the three engines, on main's source and at `49256110c`. #722's link-drag was rerun as a variant that adds one reading. Each source and record claim of the two issues was checked at the commits that they name.

**Not covered:** Safari outside Playwright; pen and touch; `mx-link-icon-button` and `mx-list-link-item` with `actions`, which neither issue read; the repairs and their witnesses, which don't exist yet.

## Handoff

- **Reviewed:** PR #724 at `749d2dcb4`, records only. `verify` was running on it when this was written: `scope` and `static` had passed. No row of it reads the evidence.
- **Outcome:** #722's and #723's evidence holds. #723's sentence on the sortable rows is broader than the test file (tier C, wording). Readings 1 to 3 go to the architect.
- **Next:** the architect decides whether #722 r0 and #723 r0 change on these readings. The evidence PR can merge as it is.
