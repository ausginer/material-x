# Stage 4: the open entries without an issue

The list that #60 and [stage 4](findings-on-github-plan.md#stage-4-the-cut-over)'s item 11 ask for. It covers each open `RF-`, `DRF-` and `RQ-` entry on `main` that has no open issue whose title opens with its address. Each one is _owed_, _done_ or _obsolete_. The implementer closed no entry and opened no issue. The architect rules on the list, and the coordinator opens an issue for each owed entry.

## How it was read

- **Commit:** every entry was read at `b8b21286f`, which was `origin/main` after `git fetch` on 2026-11-29.
- **Issues:** the open issues were listed on 2026-11-29, 76 of them. A title opens with an address when it matches `^<address>([^0-9]|$)`, as [`work-queue.md`](../../.agents/docs/work-queue.md#issues) filters. 42 entries of the three series have such an issue, and 176 have none.
- **Open or closed:** each of the 176 entries was read whole, and its latest status statement decides. A struck statement doesn't count. A closure that names a pull request as _not yet merged_ counts as closed, because the entry is on `main`, and so is the pull request. An entry that stays open for part of its work is open. An `RQ-` entry is open until it records an answer. 142 are closed and 34 are open.
- **Done:** the merged pull request that carries the entry's last owed work, named in its title or description, is an ancestor of `b8b21286f`. The entry's last note reports that work and isn't a closure. One exception is `repo:RF-47`, below.
- **Who read it:** four read-only sub-agents classified the 176 entries. The implementer then checked every open verdict against the entry's text, and every _done_ verdict against `gh pr view` and `git merge-base --is-ancestor`. The implementer didn't check the closed verdicts one by one. Tests weren't run.

## Owed

Each title and description is in `work-queue.md`'s form, for the coordinator. A description names no address, commit or line.

| Entry | Why it is owed, at `b8b21286f` |
| --- | --- |
| `repo:RF-33` | Its last note: _"What stays open is unchanged."_ `button.browser.test.ts` still marks the watching row as an expected failure in Firefox, and the focus forward is still in the button. |
| `repo:RF-67` | `repo:RD-29`, the history rewrite that removes the data, is _"Proposed, and deferred by the owner on 2026-11-20. Not executed."_ `git rev-list` still lists 2 commits under `packages/tproc/.data/tokens`. |
| `repo:RF-110` | The selection rule is done by #196. The entry's last owed item isn't: `test-architecture.md` line 71 still says _"Tag selection currently uses intersection semantics with first-match-in-source-order fallback"_. |
| `repo:RQ-1` | No answer is recorded. `.plan/test-execution-1/architect-test-execution-model-r4.md` still has its rows unassigned. After the cut-over no `RF-` is minted, so only the decisions can take numbers, and the architect decides the form of the answer. |
| `drag:DRF-49` | Its last note: _"The finding stays open, because no cause is established."_ `sortable.browser.test.ts` still skips the row in Safari. |
| `drag:DRF-50` | The same note. `sortable.browser.test.ts` still skips the row in Safari. |
| `drag:DRF-51` | The same note. `stories.browser.test.ts` still marks the row as an expected failure in Safari. |
| `drag:DRF-52` | The same note. The row runs and isn't marked, and nothing since records a cause. |

### The issues, for the coordinator

- **`repo:RF-33 — In Firefox, a button's or a list item's focus works only through a workaround, and autofocus does nothing`** In Firefox, `focus()` on a material-x button or an interactive list item works only because the component forwards focus to its native control itself, and `autofocus` on these elements focuses nothing. The work reports the bug to Firefox, and removes the forward and the test's expected failure once Firefox delegates focus. Size: not known yet.
- **`repo:RF-67 — Material's raw token tables, with personal data in them, are still in the repository's history`** The current tree no longer has Material's raw token tables, but old commits still hold them, with the email addresses and account ids of the people who wrote them. The work removes them from every commit in a one-time rewrite that the owner runs, and keeps a map from old commit hashes to new ones. Size: large.
- **`repo:RF-110 — The testing guide describes how tproc used to choose a token's value`** The testing guide says that tproc takes the first matching value in source order, but tproc now reads every token in one complete web context, so a contributor can expect the wrong value in a visual contract. The work rewrites the guide's paragraph to the current rule. Size: small.
- **`repo:RQ-1 — The test-execution design's decisions and findings have no number that other records can cite`** About forty decisions and findings in the test-execution design have only local labels, so another record can cite them only through that one file. The work gives the decisions their numbers, or records that the labels stay local, and fills the file's canonical column. Size: medium.
- **`drag:DRF-49 — In Safari, a drag test that sweeps an item through every slot sometimes stops until it times out`** In Safari, the test that drags an item through every slot of a list, with a separate visual for each row, sometimes stops and times out, and the cause is unknown. It is skipped in Safari, and the work finds the cause and fixes it so that the test runs there. Size: not known yet.
- **`drag:DRF-50 — In Safari, a drag through a list whose rows animate sometimes stops until it times out`** In Safari, the test that drags through a list whose rows and item have transitions sometimes stops and times out, and the cause is unknown. It is skipped in Safari, and the work finds the cause and fixes it so that the test runs there. Size: not known yet.
- **`drag:DRF-51 — In Safari, a box dropped on a rotated and scaled stage lands 16 px lower`** In Safari, a box that is dragged and dropped on a rotated and scaled stage ends 16 px below where it was dropped, and Chromium and Firefox keep it in place. The work finds the cause and keeps the box where it was dropped, so the test passes in Safari without its expected failure. Size: not known yet.
- **`drag:DRF-52 — In Safari, a test sometimes finds the predicted drop position different from a row that is still animating`** In Safari, a drag test on a list with row animations failed once, because the predicted drop position differed from a new measurement of a row that was still animating, and the cause is unknown. The work finds where the difference comes from, and either fixes the prediction or records that the case is outside what the library promises. Size: not known yet.

## Done

| Entry | Done by | What shows it, at `b8b21286f` |
| --- | --- | --- |
| `repo:RF-36` | #90, `73f081dc4` | The entry: _"The finding closes with its cause unknown when #90 merges, and #44 closes with it."_ #90 deleted core's reorderable trait and its rows, and #44 is closed |
| `repo:RF-46` | #30, `21392e738` | The catalog pins `vite` 8.4.0-beta.1, and `verify`'s `docs` job builds and loads the site |
| `repo:RF-47` | #31, `8cf9781fa` | #31 doesn't name the entry. `git log -S` finds that its commit removed `ansi-regex` 6.6.0 and `@types/node` 26.1.1 from `package-lock.json`, and the lockfile has no lightningcss 1.32.0 |
| `repo:RF-56` | #35, `377ca72df` | The connected group's styles give a selected or pressed button the group's corner shapes |
| `repo:RF-68` | #99, `ce3ce5176` | `ListItemCore.ts` gives every item's host the `listitem` role |
| `repo:RF-71` | #151, `4936e77b9` | The entry stays open _"until #151 merges"_ |
| `repo:RF-77` | #152, `986ad3719` | The entry: _"`RF-77` and `RF-78` stay open until #152 merges."_ The elevation tokens take the component's shadow colour |
| `repo:RF-78` | #152, `986ad3719` | The same note. Each elevation layer is transparent at level 0 |
| `repo:RF-79` | #160, `c7eb23da1` | The disabled text field's indicator and outline use their own opacity |
| `repo:RF-82` | #160, `c7eb23da1` | #160 carries the text fields' visual contracts |
| `repo:RF-92` | #196, `0cac74e57` | The button and the extended FAB apply `letter-spacing` from their tracking token |
| `repo:RF-103` | #197, `e37343f3a` | The sortable list's announcements and live region, by #197's title |
| `repo:RF-105` | #199, `04047237e` | `useSortable.ts` reads its landing timing with `useCSSProps` |
| `repo:RF-106` | #199, `04047237e` | `useCSSProps.ts` no longer declares its parsed values as strings |
| `repo:RF-109` | #199, `04047237e` | `useCSSProps.ts` reads at the first call, not at connect |
| `repo:RF-114` | #199, `04047237e` | `ripple.ts` catches the canceled opacity animation |
| `repo:RF-115` | #199, `04047237e` | `ripple.ts` clears the touch delay timer |
| `repo:RF-121` | #270, `2485fb2df` | #270: _"hidden hides each element"_ |
| `repo:RF-134` | #291, `b523011b6` | The right-to-left rows in `button-group-rtl.spec.browser.test.ts`, and the _Direction_ text on both component pages |
| `repo:RF-137` | #292, `ef84f3c0f` | `icon.ts` sets `aria-hidden` on the icon's slot |
| `repo:RF-139` | #286, `4919f548b` | `button-label-breaks.browser.test.ts`, and the text on the button's page |
| `repo:RF-142` | #278, `d20c47bda` | `sortable-item.ts`'s handling of a disabled item |
| `repo:RF-143` | #287, `6aa5330e3` | `useRovingTabindex.ts`'s rule for a member that can't take focus |
| `repo:RF-145` | #296, `7ac961122` | The handle rule in the list item's styles, and the row in `sortable-list.browser.test.ts` |
| `repo:RF-146` | #296, `7ac961122` | The text on the list's page. The question that the owner deferred is `repo:RQ-3`, which has its issue |
| `repo:RF-147` | #307, `52badbfca` | `icon.ctr.css` sets `vertical-align: middle` |

## Obsolete

None.

## Not read

- **The 142 closed verdicts** are the sub-agents', each with the closing statement quoted. The implementer checked none of them one by one.
- **The entries on unmerged branches,** `RF-158` to `RF-160`. They aren't on `main`, and each has its issue.