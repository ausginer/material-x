# The API reference's list as a page of the site (#1080, `repo:RD-242`): feature proof

**Files read at `1a0582f72`**, the head of `repo/site-api-list-1` and of #1089, in slot f. Written by the reviewer on 2026-12-24, on the coordinator's task. **Change reviewed:** `d1589f5ee..1a0582f72`.

**Governing records:** [`repo:RD-242`](../../decisions/RD-242.md) and the [plan](../../site-api-list-1/site-api-list-plan.md). The [report](../../site-api-list-1/site-api-list-report.md) was read as a claim.

**Verdict: the unit isn't accepted at `1a0582f72`, because of one sentence.** The five properties of `RD-242` hold in Chromium, Firefox and WebKit, and `verify` passes on the head. But Storybook's _Reference/API_ page now sends a reader to the component pages for the elements' events and attributes, and those pages don't document them (`reviewer-1`, tier B). `reviewer-2` (tier C) doesn't block.

## The properties

| Property of `RD-242` | State | Evidence |
| --- | --- | --- |
| 1. A page of the site, with no item selected | holds | AL1, AL2 and the chrome's rows pass in the three engines. The sitemap lists the page |
| 2. Three links, with the names and lines of Home's table | holds | AL1. A card removed, or one with another address, fails it in the three engines |
| 3. Typedoc's addresses stay, and `/api/material-x/` is gone | holds | The built `api/` holds `index.html`, `core/` and `box-quad/` alone. No tracked source links the old section |
| 4. Every Typedoc page links `/api/` | holds | All 146 files of core and all 10 of box-quad have the link, and so do drag's 79, built apart. In the three engines it is in the header at 1280px and 800px and in the menu at 600px and 375px, on a nested page too, and a press on it opens `/api/` ([readings](checks/readings.txt)) |
| 5. `docs-smoke` fails in the three cases | holds | Each case fails it, and only for its own reason ([transcript](checks/mutations.txt)). Unmutated, 409 of 409 pages pass, here and in CI |

`RD-242`'s status sentence names #1089, and `RD-108` and `RD-235` have their dated notes. Get started, whose cards moved to the shared component, has no different pixel at four widths in both schemes.

## The addition to the search index

**It keeps the plan's properties, and AL2 needs it.** Without the names, a search for _box-quad_ or _material-x_ doesn't find the page. _core_, _box quad_ and the full names find it either way ([readings](checks/readings.txt)).

**What an excerpt shows:** for _box-quad_, _"API reference. material-x, core, **box-quad.** The TypeScript reference of the ydinjs packages, …"_ ([image](checks/search-box-quad.png)). The list also comes in the excerpts for _api_, _reference_ and _typescript_. It isn't on the page in that form, but it reads as a list of what the page holds, and each name in it is on a card. I have no finding on it.

## Findings

### reviewer-1, tier B: Storybook's _Reference/API_ page says that the component pages document the elements' attributes and events

- **Current behavior.** The unit adds to `packages/material-x/src/reference/api.mdx`: _"Use the component pages for the elements of `@ydinjs/material-x`: their attributes, events, tokens and accessibility."_ It removes the sentence that called Storybook the canonical component reference.
- **Evidence.** The site has 28 component pages. Their sections are _Playground_, _Variants_, _Tokens_ and _Accessibility_ ([readings](checks/readings.txt), [probe](probes/component-pages.mjs.txt)). None has a section or a sentence on events: the word is only in the chips' page, as an icon's name. None has a list of attributes: the playground has controls for some of them, and its code shows those. The tables of attributes and events are Storybook's (`.storybook/docs/ApiTables.tsx`).
- **Why it is a problem.** A reader who needs an element's events leaves the documentation that has them for pages that don't, and nothing there says that the list is elsewhere.
- **Required property.** The page says of each source only what it documents, and a reader learns from it where the elements' attributes and events are.
- **Its source in the plan.** The plan asks that the page no longer call Storybook the canonical reference, and `RD-242` gives as a reason that the elements _"are documented on their pages"_. For attributes and events that is wider than the pages are. The new page's _"Material X's elements are documented on their component pages"_ says the same in general words. I don't count that sentence as a defect, because each component page links its Storybook page.

### reviewer-2, tier C: the reason for the smaller heading is wrong, and no row reads the rule

- **Current behavior.** `api.styles.css` says: _"At the display size, the title's longer word is wider than a 320px window."_
- **Evidence.** At 57px, _reference_ is 283px wide in Chromium and Firefox and 263px in WebKit. In a 320px window the heading's box is 272px wide. So without the rule the word passes its box by 11px in Chromium and Firefox, stays inside the window, and fits its box in WebKit. With the rule removed, all 8 rows of `api.node.test.ts` pass in the three engines, those at 320px too.
- **Why it is a problem.** The comment gives a reader a false measure. The rows at 320px look like the rule's guard and aren't.
- **Required property.** The comment gives the real reason. Whether a row should read that the word stays in its box is the architect's choice: AL1 asks only that nothing scrolls sideways, and that holds with and without the rule.

## Mutations

**Repeated in the three engines,** each alone with a fresh build, with the same result in each engine:

| Mutation | What fails |
| --- | --- |
| core's card removed | AL1, the links |
| core's card leads to `/api/box-quad/` | AL1, the links |
| The page without its section | AL2 |
| The names without their scope not indexed | AL2 |
| The page in the section `components` | AL2, and the chrome's two rows of the selected item |
| The heading's rule under 600px removed | nothing (`reviewer-2`) |

**In Chromium alone,** the only engine that `docs-smoke` runs:

| Mutation | What fails |
| --- | --- |
| The old pattern for the sections | the run stops: the list links no section |
| `api/box-quad/` not built | `api/`, `api/box-quad/` and Storybook's _Reference/API_ |
| `navigationLinks` taken out of box-quad's `typedoc.json`, and its pages built again | `api/box-quad/`: no link to `/api/` |

**Read from the implementer's record alone:** the last mutation on core in place of box-quad.

## Runs

- **Chromium, local, on a fresh build of the head:** the site's whole suite, 902 tests in 25 files, passes. That includes `home` and `chrome`, which the implementer hadn't run again after the last addition.
- **Firefox and WebKit, from `verify`:** [run 51643375340](https://github.com/ausginer/material-x/actions/runs/51643375340) on the head, which passes in all its jobs. `api`, `chrome`, `home`, `output`, `search` and `publish` pass in both, with two tests of `home` skipped in WebKit.
- **`docs-smoke`, local,** read the implementer's composed output, whose `api/index.html` is identical to that of my build. CI's `docs` job composed its own.
- **Baselines.** The unit changes no visual baseline and has no proposal, so the `baselines` pass doesn't apply.

## Not covered

- **The merge with `main` after #1066,** with the page's description. It is the coordinator's recheck. With `main` as it is now, four commits ahead, the branch merges without a conflict, and I ran nothing on the result.
- **`docs-dev`.** I didn't start it. By the plan, it has no page at `/api/`.
- **The look of the page** is the owner's to judge. I saw no defect at 320px to 1280px, in light and in dark.
