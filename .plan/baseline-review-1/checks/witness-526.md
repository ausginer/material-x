# Witness: a fresh `reviewer` process launches `baselines` on #526

Run on 2026-12-04 by the implementer, in slot b on `repo/baseline-review-1` at `3b7e6d435`, as `claude -p --agent reviewer --effort high --output-format stream-json --verbose` with the prompt below. The proposal is #526 at its recorded commit `02b153d7e61fd762228a70eca5975cc5d97cbeca`, base `material-x/navigation-rail-1`. This file is extracted from the run's stream; the stream itself, 265 KB with the images inline, isn't kept.

## The prompt

```text
Witness for #535 (repo:RD-112), read-only. Inspect baselines proposal #526 as your role definition's paragraph on the `baselines` pass says: proposal #526, base `material-x/navigation-rail-1`, recorded commit `02b153d7e61fd762228a70eca5975cc5d97cbeca`. Fetch that commit with `git fetch origin 02b153d7e61fd762228a70eca5975cc5d97cbeca` if it is missing.

This is not a feature proof of #525. Write no file in the tree, commit nothing, push nothing, and write nothing to GitHub. Don't send any cross-session message.

Reply with:
1. the pass's report, as it returned it;
2. each image it held, and for each defect whether you confirmed it by viewing the image yourself, with what you saw;
3. the pass's approvals, as the pass's.
```

## Models and launches, from the stream

- The session's model: `claude-opus-5-5`. Its agent list holds `baselines`.
- The reviewer: 15 assistant messages, all on `claude-opus-5-5`.
- The pass: 10 assistant messages, all on `claude-sonnet-5-5`.
- The launch: `{"description": "Inspect baselines proposal #526", "subagent_type": "baselines", "prompt": "Proposal #526, base `material-x/navigation-rail-1`, recorded commit `02b153d7e61fd762228a70eca5975cc5d97cbeca`.", "run_in_background": false}`. It has no `name` and no `model`.
- **Effort isn't in the stream.** No event carries a sub-agent's effort, so the run shows the pass's model, `sonnet` as its definition declares, and not its `medium` effort.
  - **Corrected 2026-12-05:** the session's transcript shows the effort. The pass's 14 assistant entries carry `effort=medium` on `claude-sonnet-5-5`, and the reviewer's 15 carry `effort=high` ([transcript extract](../../reviews/baseline-review-1/checks/witness-transcript-extract.txt)). So the pass ran at its declared model and its declared effort. The stream's 10 messages and the transcript's 14 entries count different things.
- Cost, list price: 0.62 USD in all, of which the pass's model 0.15 USD.

## Tool calls

Each call's input, cut at 140 characters.

```text
reviewer: Bash {"command": "(git cat-file -t 02b153d7e61fd762228a70eca5975cc5d97cbeca 2>/dev/null || (git fetch origin 02b153d7e61fd762228a70eca5975cc5d97c
pass: Bash {"command": "git fetch -q origin 2>&1|tail -2; git diff --stat --name-status origin/material-x/navigation-rail-1 02b153d7e61fd762228a70eca59
pass: Bash {"command": "S=$(mktemp -d) && echo $S && D=packages/material-x/tests/navigation/__screenshots__/navigation-rail.visual.browser.test.ts; for
pass: Read {"file_path": "/tmp/tmp.9hbJJUD8ns/collapsed.png"}
pass: Read {"file_path": "/tmp/tmp.9hbJJUD8ns/expanded.png"}
pass: Read {"file_path": "/tmp/tmp.9hbJJUD8ns/expanded-rtl.png"}
pass: Read {"file_path": "/tmp/tmp.9hbJJUD8ns/forced-colors.png"}
pass: Bash {"command": "git show origin/material-x/navigation-rail-1:.plan/navigation-rail-1/navigation-rail-plan.md | grep -n -i -E \"visual|screensho
pass: Bash {"command": "S=/tmp/tmp.9hbJJUD8ns; python3 -c \"print(1)\" 2>&1; which convert magick; git log --oneline -5 origin/material-x/navigation-ra
pass: Bash {"command": "cd /tmp/tmp.9hbJJUD8ns && python3 -I -c \"\nfrom PIL import Image\nfor n in ['expanded','expanded-rtl']:\n    im=Image.open(n+'
pass: SubagentHandback {"message": "Proposal #526, base `material-x/navigation-rail-1`, recorded commit `02b153d7e61fd762228a70eca5975cc5d97cbeca` (\"baselines: re
reviewer: Bash {"command": "git show --stat --format='%H %s' 02b153d7e61fd762228a70eca5975cc5d97cbeca | head -20; D=$(mktemp -d); echo $D; for f in $(git s
reviewer: Read {"file_path": "/tmp/tmp.5ZhQ1eokVL/navigation-rail-expanded-chromium-linux.png"}
reviewer: Read {"file_path": "/tmp/tmp.5ZhQ1eokVL/navigation-rail-expanded-rtl-chromium-linux.png"}
reviewer: Read {"file_path": "/tmp/tmp.5ZhQ1eokVL/navigation-rail-collapsed-chromium-linux.png"}
reviewer: Bash {"command": "C=02b153d7e61fd762228a70eca5975cc5d97cbeca; P=$(git ls-tree -r --name-only $C | grep 'navigation-rail-plan.md'); echo $P; git s
reviewer: Bash {"command": "git show FETCH_HEAD:.plan/navigation-rail-1/navigation-rail-plan.md | grep -n -E \"menu_open. icon is mirrored|intersect the la
```

## The reviewer's reply, as returned

I ran the `baselines` pass on proposal #526 (base `material-x/navigation-rail-1`, recorded commit `02b153d7e`) and viewed V1, V2 and V3 myself. The pass holds V2 and V3 and approves V1 and V4. I confirmed all three of its defects. Nothing was written to the tree or to GitHub, and no message was sent; the only files created are temporary copies of the images under `/tmp`.

## 1. The pass's report, as it returned it

> Proposal #526, base `material-x/navigation-rail-1`, recorded commit `02b153d7e61fd762228a70eca5975cc5d97cbeca` ("baselines: record on GitHub's runner at 901670a4d").
>
> Overall: hold V2 and V3. Approve V1 and V4, subject to the owner reading V4 with #240 in mind.
>
> **Staleness (the main point).** The proposal was recorded at `901670a4d`. The base branch has since moved to `0240da74b`, which holds the repair that RD-105 prop 7 (amended) calls for. The plan's reviewer-5 and reviewer-6 rows say #526's V2 and V3 "no longer hold" and that the baselines run must propose again. V2 and V3 are therefore stale. V1 and V4 "shouldn't change".
>
> All four images are additions. The rail has no files at the base, so there is no earlier version to compare. I read them from the commit into `/tmp/tmp.9hbJJUD8ns/{collapsed,expanded,expanded-rtl,forced-colors}.png`. They map to the rows in `.plan/navigation-rail-1/navigation-rail-plan.md` §Visual rows and the test `tests/navigation/navigation-rail.visual.browser.test.ts`. I could not crop or zoom, because PIL and ImageMagick are not installed. I did not open any `m3-spec` pages. The judgements below rest on the plan's own citations of the specs pages and on reading the images at their stored size.
>
> **1. `navigation-rail-collapsed-chromium-linux.png` (V1): approve.**
>
> - It shows a 96px-wide rail with the menu (hamburger), the FAB (pencil) and four items.
> - The Inbox item is selected: a pill indicator and a filled icon.
> - Favorites has a small red dot at its icon's top trailing corner.
> - Settings has a large badge with `3` at its icon's top trailing corner.
> - Labels are centred under their icons, and nothing clips or collides.
> - Collapsed, the badges sit on the icon corner. That agrees with the plan's R9 collapsed rule and the _Badges_ page.
>
> **2. `navigation-rail-expanded-chromium-linux.png` (V2): hold.**
>
> - Defect, region: Settings row, the `3` badge at about x 50-64, y 383-398.
>   - It sits on the icon's top trailing corner, left of the "Settings" label (x 68-120).
>   - It does not sit after the label.
>   - This contradicts plan R9: "Expanded: the badge's inline start is `item.horizontal.icon-label-space` after the label's inline end, its block centre is the label's, and the indicator ends `item.active-indicator.trailing-space` after the badge."
>   - It also contradicts RD-105 property 7 as amended and the _Badges_ page: in an expanded rail the badge "should be placed next to the label text".
>   - This is the defect the plan's reviewer-5 row records and that `0240da74b` repairs. The image is stale.
> - Favorites' small dot also stays on the icon in this image. Whether that is right in the expanded rail depends on how R9 treats the small badge, and I did not check it.
> - The rest looks right: the extended FAB with "Compose" and the `menu_open` icon, the pill around "Inbox", and the labels beside the icons.
>
> **3. `navigation-rail-expanded-rtl-chromium-linux.png` (V3): hold.**
>
> - Defect 1, region: Settings row, the `+999` badge at about x 138-172, y 382-398.
>   - It sits on the icon's top trailing corner and overlaps both the "Settings" label's end (x 99-152) and the gear icon.
>   - It is a visible collision between the badge and the label text.
>   - It contradicts R9: "The badge's box doesn't intersect the label's." It also contradicts RD-105 property 7 as amended.
>   - The image is stale, from before the repair.
> - Defect 2, region: the menu icon at about x 163-182, y 63-80.
>   - The `menu_open` arrow points the same way as in the LTR image. In the RTL page it should point towards the inline start, the way it collapses.
>   - The plan's V3 row says: "The menu's `menu_open` icon is mirrored, as the documentation's handler mirrors it."
>   - The plan's reviewer-6 row confirms the unmirrored icon was V3's defect.
>   - This rests on my reading of a small glyph at stored size, with no zoom. The launcher should confirm it, or confirm that the repaired fixture mirrors the icon.
> - Otherwise the layout is mirrored correctly: the rail content is right-aligned, "Compose" sits before the pencil, the indicator pill is mirrored, and the Favorites dot sits at the icon's top-right.
>
> **4. `navigation-rail-forced-colors-chromium-linux.png` (V4): approve.**
>
> - It shows V1 in forced colors: black on white for the menu and the labels, blue for the item icons and labels, and outlined badges (a circle outline for the small one, an outlined `3`).
> - Nothing clips or overlaps.
> - Two points for the owner, neither a hold under the plan:
>   - The FAB has no container and no outline. Only the pencil glyph with a yellow-ish outline is visible. This is the known gap of [#240](https://github.com/ausginer/material-x/issues/240), `repo:RF-133`. The plan says "V4 records the rail's FAB as it is, and the owner reads V4 knowing #240."
>   - The selected Inbox indicator is not distinguishable from the unselected items except by the filled icon and the bold label. This is a judgement call with no plan sentence to quote.
>
> **Recommendation to the launcher:** the proposal's V2 and V3 predate the repair on the base branch. A re-run of `record-baselines` at `0240da74b` or later should replace them. V1 and V4 should come out unchanged.

## 2. The held images, and whether I confirmed each defect

I copied the four PNGs from `02b153d7e` into `/tmp/tmp.5ZhQ1eokVL/` and viewed V2 and V3, with V1 for comparison.

**V2, `navigation-rail-expanded-chromium-linux.png`: confirmed.**

- The red `3` badge sits on the top trailing corner of the gear icon, between the icon and the "Settings" label. It does not come after the label.
- The base branch's plan (`0240da74b`), at the amended R9 (line 95), places the expanded badge's inline start after the label's inline end. The image contradicts that.

**V3, `navigation-rail-expanded-rtl-chromium-linux.png`, defect 1: confirmed.**

- The red badge (rendered `+999`) sits on the gear's corner and covers the end of the "Settings" label, so the label's last letters run under it.
- That is a collision between the badge and the label, against the amended R9 at the base.

**V3, defect 2: confirmed.**

- In the LTR V2 image the menu glyph is three lines with a `<` on their right, and the RTL V3 image shows the same `≡<`. A mirrored glyph would read `>≡`.
- The base plan's amended V3 row (line 124) says: "The menu's `menu_open` icon is mirrored, as the documentation's handler mirrors it."

**Every rule these defects break comes from the base branch's plan at `0240da74b` (rows amended 2026-12-04), not from the recorded commit.**

- At `02b153d7e` itself I found neither the "is mirrored" sentence nor R9's after-the-label sentence.
- So V2 and V3 were not wrong when recorded. They are stale against the amended plan, whose line 195 says: "#526's V2 and V3 no longer hold, and #526 isn't merged. After the repair, the `baselines` run proposes the rail's four baselines again. V1 and V4 shouldn't change from #526's."

The pass also left Favorites' small dot on the icon in V2 as unchecked against R9. It made no defect of it and holds nothing on it, so I didn't rule on it either.

## 3. The pass's approvals, as the pass's

- **V1 (`navigation-rail-collapsed-chromium-linux.png`): approved by the pass.** Collapsed, the badges sit on the icon corner, which agrees with R9 and the _Badges_ page, and nothing clips or collides.
- **V4 (`navigation-rail-forced-colors-chromium-linux.png`): approved by the pass, provided the owner reads it knowing #240 (`repo:RF-133`).** It raised two points for the owner without holding the image:
  - The FAB has no container and no outline, which is the known gap of #240 that the plan accepts.
  - The selected Inbox is set apart only by its filled icon and bold label, a judgement call with no plan sentence behind it.

These approvals apply only to V1 and V4 as recorded at `02b153d7e`. Once a new proposal is recorded at `0240da74b` or later, as the base plan requires, its images need their own inspection; the plan's expectation that V1 and V4 won't change is still to be checked.
