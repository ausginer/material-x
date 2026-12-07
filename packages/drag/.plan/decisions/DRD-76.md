#### DRD-76 — Until release, a change that grows no row also moves each ceiling above its reading down to it, whoever decided the change

**Status:** decided on 2026-12-07 by the architect, on the size question of #620's [recheck](../../../../.plan/reviews/landing-item-left-1/recheck-claude.md), relayed by the coordinator after #620 merged as `ac309bf46`. Not implemented yet: the pull request that implements it names itself here. `.scripts/next-id.sh` handed out the number. It amends `DRD-68` property 3, and nothing else of `DRD-68`. **Implemented** by #637.

**The question.** `DRD-68` property 3 moves every ceiling to its reading after _"a change the owner approved"_. #620 implemented `DRD-75`, which the architect decided, and no owner approval of its bytes is recorded. Its reading shrank three rows against `main`, in Brotli: _sortable + y_ 6822 → 6782 (−40), _sortable + xy_ 6768 → 6727 (−41), and _complete_ 7678 → 7647 (−31). The other rows and the control didn't change. Read literally, property 3 doesn't apply, and the three ceilings stay above the code. The one earlier finding repair in drag's source, `DRF-58` (#327), left `bench/size/measure.ts` unchanged, and every ceiling move in that file's history raised ceilings for an approved feature.

**Properties.**

1. **Until release, a unit whose change makes no row grow, whoever decided the change, moves each ceiling that is above its reading down to that reading.** It re-measures every row after its last change. Its report gives each row's reading against the unit's input, and names the landed change that each move down comes from.
2. **A change that grows a row stays under `DRD-68`.** With the owner's approval, property 3 moves every ceiling to its reading. Without it, property 4 stops the unit. The control stays under property 4.
3. **A ceiling that an earlier unit left above its reading is moved down by the next unit that re-measures,** under property 1, when the drift is attributable to a named landed change (CONTRIBUTING §18). A drift that no landed change explains is a finding, and no ceiling moves for it.
4. **The release boundary is `DRD-68` property 6's,** unchanged. After it, a reading over a ceiling is a decision again, and the rule that governs the ceilings then is stated before the publication.
5. **The `budget` docblock in `packages/drag/bench/size/measure.ts` states the rule:** until the first release, each change the owner approves moves every ceiling, and the control, to its reading, and a change that grows no row moves each ceiling above its reading down to it. It names `drag:DRD-68` and `drag:DRD-76`.

**The unit that implements it,** for #620's shrink:

- It merges `origin/main` at its last commit, runs `aube exec just size` in `packages/drag`, and moves each ceiling that is above its reading down to it. On `main` at `ac309bf46`, those are the three rows above, if nothing else has landed.
- **With #635.** #635 implements `DRD-74`, which the owner approved, grows the same three rows, and moves their ceilings to its readings under `DRD-68` property 3. Whichever of the two merges second merges `main` and re-measures on the merged tree. When #635 is second, `DRD-68` property 3 moves every ceiling to its reading, and this decision adds nothing. When this unit is second, it moves down each ceiling above its reading, and names the landed change that shrank each row, such as #620. In both orders, every ceiling equals its reading on `main` after the second merge.
- **A row over its ceiling stops the unit,** because this unit grows nothing, and it is reported with the change that grew it.

**Why.**

- **The owner's approval in `DRD-68` guards bytes that a change spends.** Property 4 stops only a row that grows, and a shrink spends nothing. So the approval has nothing to guard in a shrink.
- **Slack spends the instrument.** `DRD-68` property 1 and its _Why_ keep every row at zero slack, so that each re-measure shows a change's whole cost, and _"slack on the new ceilings"_ is under its _Not adopted_. CONTRIBUTING §18: _"A pass landing well under budget ends in a re-base."_ A ceiling left 40 B above the code lets a later growth of up to 40 B pass, which is what the ceiling exists to stop.
- **The owner's policy is that ceilings follow the code** until release (`DRO-20`), and a move down follows it.
- **`DRD-40` property 3** asks that a budget move only by a decision that names the reading it rests on. This is that decision, and property 1 asks each unit to name its reading.

**Not adopted.**

- **Leaving the ceilings above the code** until an approved change moves them. It keeps slack that hides a later growth of that size (CONTRIBUTING §18).
- **Asking the owner for each move down.** His policy already covers it (`DRO-20`), and no bytes are spent.
