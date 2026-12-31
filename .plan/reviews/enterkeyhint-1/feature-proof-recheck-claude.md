# The repair of #1155's feature proof: recheck

By the reviewer, on the coordinator's task, 2026-12-26.

- **Read at** `9d5474607`. **Diff reviewed:** `1bfed17d7..9d5474607`.
- **Contract:** [`repo:RD-253`](../../decisions/RD-253.md) as amended on 2026-12-26, and the [plan](../../enterkeyhint-1/enterkeyhint-plan.md) with its amendment.
- **Verdict: the four findings are repaired, and there is no new one.** `verify` on `9d5474607` is pending, and nothing is accepted before it passes.

| Finding | Tier | Now |
| --- | --- | --- |
| `reviewer-1`: E2's rows fail in WebKit's Linux build | B | Repaired |
| `reviewer-2`: the pages' examples act on an input method's Enter in Safari | B | Repaired |
| `reviewer-3`: the multiline page's sentence on Chrome for Android | C | Repaired |
| `reviewer-4`: the decision's status covers property 5 | C | Repaired |

## Scope

**Covered:** the four repairs, the amendments of the decision and the plan, and the two changed sections in a built Storybook.

**Not covered:** what the [feature proof](feature-proof-claude.md) lists as not covered, Safari and a real input method among them. The elements' code didn't change, so I didn't repeat the other affected files, the site's rows or the manifest's.

## The runs

**CI:** `verify` [51984895565](https://github.com/ausginer/material-x/actions/runs/51984895565), on the reviewed head: **pending** when I wrote this. It runs Chromium only.

**Local, one engine at a time** ([readings](checks/recheck-readings.txt)):

| What | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| the text field's behavior file, the one that the repair changed | 290 pass, 2 skipped | 290 pass, 2 skipped | 288 pass, 4 skipped |
| the implementer's [probe](../../enterkeyhint-1/probes/enterkeyhint-pages.browser.test.ts.txt), which runs the listener out of each page's file | 6 pass | 6 pass | 6 pass |

material-x's typecheck passes.

**Mutations repeated in the three engines:** no transfer, the name left out of `observedAttributes`, and the check of the key code 229 taken out of both pages. Each fails in each engine. **Read from the implementer's record alone:** none.

## The repairs

**`reviewer-1`:** E2 is skipped where `HTMLElement` doesn't have `enterKeyHint`. It runs and passes in Chromium and Firefox, and fails there with each of the two mutations. In WebKit, E1 alone catches both mutations, so the transfer is held there too. The condition reads the property and not the engine's name, so it skips nothing in an engine that has the property. The decision and the plan name the condition.

**`reviewer-2`:** both listeners also decline the key code 229. They act on a plain Enter, and do nothing at the Enter of an open composition or at the one that Safari sends after it. The events are synthetic, as before.

**The new check doesn't stop the examples on a phone,** by the sources that the feature proof read. For the key's action, Chromium sends the real Enter key (`KEYCODE_ENTER` in `performEditorAction`), and GeckoView's Enter becomes the key code 13. The events that carry 229 there are those for composed text.

**`reviewer-3`:** the sentence is gone from the multiline page, and property 4 asks only the text field's page for it. The amendment's note says that the multiline field has _"no move that a hint could stop"_. That is so by default, and not with an `inputmode` such as `tel`, as the feature proof says. It is history and misleads no page's author, so it isn't a finding.

**`reviewer-4`:** the status leaves property 5 to the pickers' units.

**The two sections in Storybook:** I looked at both at 1280 and 390px in the light scheme. The longer examples are drawn whole at 1280px and scroll inside their blocks at 390px. No page logs an error, in the dark scheme too.
