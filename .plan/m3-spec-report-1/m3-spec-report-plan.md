# The spec copy pull's report lists every changed page

The plan for #475. The finding's body has the properties and the witnesses. This plan has the mechanism, the rows and what the next reports newly list. Read at `origin/main` `67ec4a685` on 2026-12-03, by the architect on `repo/m3-spec-report-1` in slot g. Size: small. The plan and its implementation share this branch and one pull request, whose description says `Closes #475`.

**#475's closure acceptance is recorded here,** at `fed5e2d02`, where `verify` passed ([record](#closure-acceptance-of-475-on-2026-12-03)).

## Readings

At `67ec4a685`. The copy and `.scripts/m3-spec/` are as they were at `3d15cd7d9`, where #475's evidence was read.

1. **`pull()`'s _Pages changed_.** `pull()` reads each pulled page's file before it writes, and compares it with the file after the build. `tabsOf()` splits each text at the lines that start with `## `, drops the part before the first, and keys the rest by heading. Only a part with that heading can differ.
2. **What `convertPage()` writes above the first tab,** in this order:
   - the `# ` title;
   - the precedence sentence and the official pages, one address or a list of tabs;
   - the attribution paragraph, written by `head()` as one line. It ends with the page's release and the pull's date, and `buildCopy()` fills the store's release into its `⟨⟩`;
   - _"Left out of this copy:"_ and its list, when parts are left out;
   - the lead paragraph, from the content file's `description`.

   A page with one section whose name is _Tab 1_ has no `## ` line, so all of its text is above the first tab.

3. **The counts.** 15 of the 79 pages have no `## ` line. 29 tabbed pages have a lead paragraph.
4. **The tests.** `.scripts/m3-spec/tools.node.test.ts` tests `pull.ts`'s exported functions and `report()`, in the `repo` node project. `convert.node.test.ts` builds content files with `text()`, `section()` and `content()`, and converts them with `convertPage()`. No test reaches `pull()`, which loads the site in Chromium and builds the whole copy.

## The mechanism

1. **One exported function compares two texts of a page,** in `pull.ts`. Its name is `changedParts(before, after)`, and it returns the names of the parts that differ, in the page's order. `pull()`'s _Pages changed_ calls it in place of `tabsOf()`, and `tabsOf()` goes.
2. **Its parts.** Each text is split at its `## ` lines. The text above the first `## ` line is one part, and each tab is one part keyed by its heading, as `tabsOf()` keys it.
3. **The attribution is taken out of the first part before the comparison.** The comparison finds the paragraph by its opening words. `convert.ts` exports those words as one constant, and `head()` writes the paragraph from it, so the comparison can't fall out of step with the text.
4. **The first part's name in the report:**
   - _the page_, when neither text has a `## ` line;
   - _the text above the first tab_, otherwise.
5. **The report.** `PullReport`'s `changed` holds `parts` in place of `tabs`. Each line stays `<address>: <part>, <part>`, under _Pages changed_.

`RD-94` property 7 stays true: the report still lists each changed page's changed tabs, and now names the other part beside them. No decision changes.

## The rows

In `.scripts/m3-spec/tools.node.test.ts`, `describe('changedParts (#475)')`. Each row builds its content files the way `convert.node.test.ts` does. Whether the two files share those helpers through a module is the implementer's call. Each row:

1. converts the fixture with `convertPage()` on one date;
2. converts it again, with the row's change, on a later date;
3. calls `changedParts()` on the two texts;
4. renders `report()` with the result.

| Row | Fixture and change | Witness in #475 |
| --- | --- | --- |
| _should list a page of one section whose text changed_ | one section, _Tab 1_; its text | `RD-94` property 7, for a page with one section |
| _should name the text above the first tab when only the lead changed_ | two sections; `description` | property 1, first witness |
| _should list nothing when only the pull date changed_ | two sections; none | property 1, second witness |
| _should name only the tab that changed_ | two sections; one section's text | none: today's behaviour, kept |

**The mutation.** With `changedParts()`'s body replaced by `main`'s comparison through `tabsOf()`, the first two rows fail and the last two pass. The implementer runs it, reverts it, and records the four results in the unit's record.

**Verification:** `aube exec -- just test --project repo .scripts/m3-spec/`, which builds what the tests import first, and the handoff's checks for the changed `.ts` files.

## What the next pulls' reports newly list

- **Any change to one of the 15 pages with no tabs,** as `<address>: the page`. Among them are `foundations/interaction/inputs` and `foundations/interaction/selection`, whose changes #460's refresh didn't report.
- **A change above the first tab of a tabbed page,** as _the text above the first tab_, beside the page's changed tabs:
  - its lead paragraph, on the 29 tabbed pages that have one, or on a page that gains one;
  - its title;
  - its list of official pages. A tab added, removed or renamed changes that list, so the page also names this part;
  - its list of parts left out.

**Unlisted, as before:** a page whose only change is in the attribution paragraph, which holds the pull's date, the page's release and the store's release. The report's header already gives the site's release and the store's.

**The first pull after the repair** compares its texts with files that `main`'s code wrote in the same form, so it lists no page that didn't change.

## Not in this unit

- `RD-94` property 7's other lists and the freshness check don't change.
- No page of the copy is pulled again here. The next refresh shows the new lines.

## Closure acceptance of #475 on 2026-12-03

**Accepted by the architect at `fed5e2d02`, where `verify`'s run 47192463157 passed,** on the coordinator's task. #486 implements this plan and closes #475, read at revision 1. The body names `repo:RD-94` property 7, read at `fed5e2d02`, and no decision changes. #486 merged on 2026-12-03 as `6f55b885d`, after the merge queue's `verify` run 47197061211 passed on it. The acceptance was given before the merge, on the condition that `verify` passed on that head, and the record was written after it: a commit on `repo/m3-spec-report-1` would have moved the head and restarted `verify`.

- **The head.** After the plan (`eebe3351a`), the branch has one commit, the implementation (`fed5e2d02`). Its base is `67ec4a685`. `main` was at `cf991dc63` when the head was read, and changed no file under `.scripts/` or `.plan/m3-spec-report-1/`. The merge changes none of the branch's own lines: `6f55b885d`'s files under `.scripts/` and `.plan/m3-spec-report-1/` are byte-identical to `fed5e2d02`'s.
- **The deliverables** (_The mechanism_ and _The rows_), each present at the head:
  - `changedParts(before, after)`, exported from `pull.ts`, which `pull()`'s _Pages changed_ calls. `tabsOf()` is gone;
  - its parts: the text above the first `## ` line, then each tab keyed by its heading;
  - the attribution paragraph left out of the first part, found by `ATTRIBUTION`, which `convert.ts` exports and `head()` writes the paragraph from;
  - the first part named _the page_ when neither text has a tab, and _the text above the first tab_ otherwise;
  - `PullReport`'s `changed` holding `parts` in place of `tabs`, and `report()` reading it;
  - the four rows of `describe('changedParts (#475)')` in `tools.node.test.ts`. Each converts a fixture with `convertPage()` twice, compares the two texts with `changedParts()` and renders `report()`;
  - the mutation's four results, in [`checks/mutation.txt`](checks/mutation.txt).
- **The witnesses of #475 are the rows.** `RD-94` property 7's, for a page with one section, is the first row. Property 1's two are the second and the third. With `main`'s comparison in `changedParts()`, the first two rows fail and the last two pass.
- **What the acceptance rests on:**
  - the reviewer's feature proof at `fed5e2d02`, with no defect finding. The four rows prove the properties. The mutations M1, `main`'s comparison, M2, the attribution's filter removed, and M3, the first part always named _the text above the first tab_, are each killed. On #460's refresh, the new comparison lists 46 pages against `main`'s 43: the three more are `foundations/glossary`, `foundations/interaction/inputs` and `foundations/interaction/selection`, and no page whose only change is its attribution is listed. The coordinator relayed the proof, and it isn't committed in the record;
  - the implementer's mutation, in `checks/mutation.txt`;
  - this reading of the head. I ran no tests myself. `verify`'s run on the head ran the node test in its Chromium job.
- **Not findings:**
  - `changedParts()` leaves out every line above the first tab that starts with `ATTRIBUTION`'s words, and on a page with no tab every such line of the page. Each of the copy's 79 pages has exactly one, its attribution, at `fed5e2d02` and at `6f55b885d`, and _The mechanism_ item 3 finds the paragraph by its opening words;
  - the pull request's _Checks_ report `tsc -p tsconfig.json`'s TS2345 at `ripple.ts:177`. That is TypeScript 7.0.2's reading of the import with `{ type: 'css' }`, and `repo:RD-92` property 2 makes `tsrs`, at 7.1, the checker of record for source. `tsrs` passes the root program at `fed5e2d02`. No check runs on that program, and #489 is registered for it.
- **Owed after merge:** nothing from this unit. The next refresh's report shows the new lines (_What the next pulls' reports newly list_). #475 closed with the merge.

## Revisions

- **2026-12-03** — written, on `repo/m3-spec-report-1`.
- **2026-12-04, #475's closure acceptance** ([above](#closure-acceptance-of-475-on-2026-12-03)), recorded here on the coordinator's direction after the merge. Nothing else in the plan changed.
