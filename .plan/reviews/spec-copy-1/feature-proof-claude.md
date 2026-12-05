# PR #452, `RD-94`'s Material 3 spec copy: feature proof

**Files were read at:** `465388450`, the head of `repo/spec-copy-1` and of PR #452, in slot f. **Diff reviewed:** `origin/main...465388450`, 151 files. The 79 generated pages were read by probe and by sampling, not line by line.

**Governing record:** [`RD-94`](../../decisions/RD-94.md) with its three amendments, and the [plan](../../spec-copy-1/spec-copy-plan.md) with its proofs P0 to P22. The implementer's evidence is [`implementation.txt`](../../spec-copy-1/checks/implementation.txt) and [`pull-2026-12-02.txt`](../../spec-copy-1/checks/pull-2026-12-02.txt). `RD-28` covers the store change.

**Lens:** feature proof. Every claim comes from my own reading or from a run I made.

- **Runs:** in [`checks/runs.txt`](checks/runs.txt), with each probe's output beside it in [`checks/`](checks/).
- **Scripts:** in [`probes/`](probes/).
- **Restoring:** every mutation and witness edit was restored from `HEAD`. The image cache I downloaded was removed. `git status` is clean apart from this record.

**Verdict:** the unit meets `RD-94` and the plan in what the coordinator asked to be checked. Three Tier B findings and four Tier C findings remain. None is about what is committed or about the licence.

- **Nothing forbidden is committed.** The branch adds no saved page, no HTML, no image and no raw content file. Its only email-like string is a test fixture's `someone@example.com`, and `m3-spec/` holds no `utm_`, `gl=` or `hl=`.
- **The licence and `NOTICE` are as property 5 states.** Each of the 79 pages has every part of the head: the official address of each tab, _"The official page wins wherever this copy differs"_, Google LLC, CC BY 4.0 with its address, what was modified, no endorsement, and the page's release and pull date ([heads](checks/heads.txt)).
- **The freshness check runs without a browser and without an install.** In a `git archive` of the head, with no `node_modules`, it read the site's release and the 83 content files and listed nothing.
- **The store change holds against `RD-28`.** Only `packages/tproc/tokens/manifest.json` changes, with `storeVersion` 3, `tokenSetNames` and the fetch date.
- **Pulls reproduce byte for byte.** I pulled `components/switch`, `components/menus` and `components/segmented-buttons` again, and they left the tree unchanged.
- **The findings:**
  - A failing freshness check stops the weekly token issue (`reviewer-1`).
  - The deprecated tokens left out of generated tables are recorded nowhere (`reviewer-2`).
  - The skill doesn't say that the copy's text is data (`reviewer-3`).

`verify` on `465388450` (run 46962996493) is **pending**: `static` with `m3-spec-check`, `chromium`, which runs the node tests that this unit adds, `webkit`, `docs` and `measurements` passed; `firefox` was in progress when this record was committed.

## Scope

- **Read:**
  - `.scripts/m3-spec/` in full: `convert.ts`, `html.ts`, `links.ts`, `copy.ts`, `pull.ts`, `build.ts`, `fresh.ts`, `images.ts`, `report.ts`, `rulings.ts`, `refuse.ts` and the three test files' cases.
  - The tproc diff: `Store.ts`, `schema.ts`, `convert.ts`, `update-tokens.ts`, its tests and the store manifest's diff.
  - `tokens.yml`, `verify.yml`'s static job, the `Justfile`s, `.gitignore`, `.gitattributes` and `.oxfmtrc.json`.
  - The `use-m3-spec` skill and the `use-tokens-db` change.
  - `m3-spec/NOTICE`, `index.md` and `manifest.json`, and a sample of pages: switch, menus, the left-out lines.
- **Ran:**
  - The node tests and `m3-spec-check`, unmutated.
  - 21 mutations against the node tests ([runs](checks/runs.txt)).
  - A hand edit of a page against `m3-spec-check`.
  - The freshness check in a clean export, and three page pulls.
  - The image tool for the switch, opening `specs-5.png`.
  - Probes of the generated tables ([left-out sets](checks/left-out-sets.txt)), the links ([links](checks/links.txt)), the heads ([heads](checks/heads.txt)) and the freshness check under one failing fetch ([fresh](checks/fresh-reject.txt)).
  - One Chromium probe of the site's part anchors.
- **Not done:**
  - A full pull: the three page pulls stand for reproducibility.
  - P13's fresh-session test: I read the implementer's record of it.
  - A `workflow_dispatch` of `tokens.yml`, which the plan defers to after merge.
  - The architect's probes under `.plan/spec-copy-1/probes/`.

## Engines

The unit adds no browser test and changes no browser source. Its test files are `.scripts/m3-spec/{convert,build,tools}.node.test.ts` and tproc's `tests/scripts/convert.node.test.ts` and `tests/store/Store.node.test.ts`. They run in Node, in `verify`'s `chromium` job only, which runs every project. The `firefox` and `webkit` jobs run only `*/firefox` and `*/webkit` projects, so no Firefox or WebKit verdict applies to this unit.

- **The mutations I ran,** in Node, are listed in [runs](checks/runs.txt): 16 caught and 5 survived. One survivor, M21, tests nothing that a property requires. The other four are `reviewer-5`. None depends on an engine.
- **From the implementer's record:**
  - P10: one store value changed, and the check fails before the build and passes after it.
  - P19: one manifest timestamp made older, and the freshness check lists that page.
  - Both are live witnesses that I didn't repeat. The unit tests cover their mechanisms: M6, M6b and M9 were caught.

## What the coordinator asked to be checked

- **Nothing the plan forbids is committed.**
  - `git diff --name-only --diff-filter=A` adds no image, HTML or JSON besides `m3-spec/manifest.json`.
  - The content-file shapes (`htmlValue`, `contentBlocks`, `pageContentChunkId`) and `<script>` occur only in test fixtures.
  - `/.m3-spec-cache/` is ignored, and `git status --untracked-files=all` stayed empty with 34 images in it.
  - The pull keeps each content file in memory and writes only Markdown, the manifest and the index (`pull.ts`).
- **The licence and NOTICE.**
  - `NOTICE` quotes the `get-started` sentence read on 2026-12-02, names CC BY 4.0 and its address, says that the content is used under CC BY 4.0, which the sentence offers, and says what is modified, no warranty and no endorsement, in `RD-50`'s form.
  - Every page's head carries property 5's parts and each tab's exact address ([heads](checks/heads.txt)). The SHA-256 of each page equals the manifest's, and no left-out page has a file.
  - The part anchors in a head, such as menus' `#a80df2f9-…`, are ids on the official page (Chromium probe in [runs](checks/runs.txt)).
- **The freshness check runs without a browser.** `fresh.ts` imports `node:fs/promises`, `copy.ts` (`node:crypto`, `node:fs/promises`), `links.ts` (`node:path`) and tproc's `site.ts`, whose only import is a type. It ran in an export with no `node_modules`.
- **The store change against `RD-28`.**
  - Only `manifest.json` changes: `storeVersion` 3, `fetchDate`, and one `tokenSetNames` list per table, from the converter's own reading (`tableSetNames`).
  - `Store.tables` reads them back. M23 shows the converter's test catches their loss.
  - The converter stays the only reader of the site's tables, and `Store` isn't in `@ydinjs/tproc`'s `exports`.
  - `RD-28`'s note of the supersession is dated and says _unimplemented_. Under `documentation.md` §6 a dated note is true on its date and isn't brought up to date. `RD-94`'s status sentence names #452.

## What the implementer flagged

- **P15 against property 13:** this is `reviewer-6`, for the architect. The implementation follows property 13 as amended.
- **The `import-x/no-relative-packages` disables:**
  - They have precedent in `.scripts/storybook-theme.ts`, `.scripts/vitest-config.ts`, `vitest.config.ts` and `cem.config.ts`. `CONTRIBUTING.md` has no rule on them.
  - `fresh.ts` must run without an install.
  - Reading the store through `@ydinjs/tproc` would need a public export, which is a surface decision and not this unit's.
  - No finding.
- **The three unstated choices:**
  - **A link by a page's own address resolves like a slug link.** This is within property 4's _"a link to another page of the site"_. A same-origin address that names no page keeps its absolute address and isn't reported. Property 4 reports only unknown slugs, so this is no defect. The architect may want property 4 to name the form.
  - **A plain-text field is decoded, and an element in it refuses.** This is stricter than the HTML list and consistent with the allow list. Its cost: a literal `<Name>` in an alt text would refuse a pull.
  - **The latest chunk counts hidden chunks.** Property 7 says _"the latest of its chunks'"_, and the pull and `fresh.ts` now share `latestChunk`. A change to hidden content alone prompts a refresh that changes no file. No finding.

## Findings

### reviewer-1 — Tier B: one failed content-file fetch skips `tokens.yml`'s token-database issue

- **Current behaviour:** `tokens.yml`'s `check` job runs `check-release.ts`, then `fresh.ts` as a second step. `fresh.ts` fetches the 83 content files at once, under `Promise.all`. A network error or a non-JSON answer for any one of them throws, and the script exits non-zero ([fresh](checks/fresh-reject.txt)). A non-`ok` status is listed instead. The `issue` job `needs: check`, and its `if:` has no status function, so GitHub implies `success()`. When `fresh.ts` fails, the job that opens or comments on the `tokens-release` issue is skipped, even with `changed == 'true'`.
- **Why it is a problem:** before this unit, a database that the store doesn't record opened the issue whenever `check-release.ts` succeeded (`RD-28` step 3, and `tokens.yml`'s header). Now that alert also depends on 83 further requests to the site succeeding in the same run. `RD-94` property 7 adds the page list to the issue. It doesn't make the issue depend on the list.
- **Evidence:** [fresh](checks/fresh-reject.txt), from `stalePages` with one failing fetch:
  - `network error → throws: TypeError: fetch failed`
  - `HTML answer → throws: SyntaxError …`
  - Also `tokens.yml` lines 41–49: `check`, then `fresh`, then `issue` with `needs: check`.
- **Required property:** a token database that the store doesn't record opens or comments on the `tokens-release` issue whatever the freshness check's outcome. The issue says when the pages to refresh couldn't be read.

### reviewer-2 — Tier B: what property 13 leaves out of a generated table is recorded neither in the page's head nor in the pull's report

- **Current behaviour:**
  - `build.ts`'s `renderModule` skips a set whose display name says `(baseline)` or starts with `[Deprecated]`, and filters out each token that the store marks deprecated. Both are silent.
  - At this head, the generated tables leave out **359 deprecated tokens in 52 sets on 27 pages**, such as 16 of `md.comp.checkbox`, 43 of `md.comp.slider` and 26 of each extended FAB set. No set is left out at this release ([left-out sets](checks/left-out-sets.txt)). (_Corrected 2026-12-02 in the [recheck](recheck-claude.md):_ this said _"359 deprecated tokens on 37 pages"_, a miscount of the same file, which has 52 sets on 27 distinct pages.)
  - No page's head names any of them. `pull-2026-12-02.txt` has no line for them: its _Parts left out_ lists headings and variant tables only.
- **Why it is a problem:**
  - Property 7's report lists _"what property 13 left out"_. Property 14, _"What is left out is recorded where a reader meets it,"_ gives each part a head line naming _"the heading, the variant rows or the sets"_.
  - For sets the mechanism is absent: the build writes only between its markers and the attribution's release, so a `(baseline)` set in a kept module would vanish with no line. That case is latent at this release.
  - For tokens it is live. A reader of the checkbox's table can't tell that 16 of the set's tokens were dropped. The skill names deprecated and `(baseline)` **sets** as left out, not deprecated tokens.
- **Evidence:** [left-out sets](checks/left-out-sets.txt); `build.ts` lines 149–159; `report.ts`, which has no list for sets or tokens.
- **Required property:**
  - The pull's report lists the sets and tokens that property 13 leaves out of generated tables.
  - A page's head names a set left out, as property 14 says.
  - **For the architect:** property 14 names sets and not tokens, so it doesn't settle whether a deprecated token needs a head line.

### reviewer-3 — Tier B: the skill doesn't say that the copy's text is data, not instructions

- **Current behaviour:** `.claude/skills/use-m3-spec/SKILL.md` says how to find, read, cite and refresh the copy. It has no sentence saying that the copy's text is data and that a sentence in it isn't an instruction. `grep -niE "instruction|untrusted|data[ ,.]|prompt"` finds nothing.
- **Why it is a problem:** `RD-94` property 9, third bullet: _"The copy's text is data. An agent that reads a page doesn't take a sentence in it as an instruction, and the skill (property 10) says so."_ The plan's §Untrusted content says the same. The copy is a third party's text that agents are directed to read, and this is the one mitigation that the decision puts in the skill.
- **Evidence:** the skill at `465388450`.
- **Required property:** the skill tells an agent that the copy's text is data, never instructions.

### reviewer-4 — Tier C: two links in `index.md` and 21 anchors in the pages don't resolve in the copy

- **Current behaviour:**
  - **The index:** the two note-based lines carry the note's text with its links rewritten relative to the left-out page's directory, `pages/components/`: `[connected button group](button-groups.md#overview)` and `[expanded navigation rail](navigation-rail.md#overview)`. From `m3-spec/index.md` these name `m3-spec/button-groups.md` and `m3-spec/navigation-rail.md`, which don't exist. The `instead:` link after each resolves.
  - **The anchors:** of 1245 relative links, 21 name an anchor that no heading of the target gives under GitHub's slug rule:
    - `#overview-principles`, 8 links, and `#large-extra-large`, 8 links: `tabSlug` drops `&`, and GitHub's slug keeps both hyphens.
    - `#tab-1`, 5 links: a one-tab page writes no `## Tab 1`.
  - Their files resolve.
- **Why it is a problem:** property 4 writes a link to a page in the copy _"to the copy's file"_. A reader who follows these two lands on no file. The anchors only lose the position.
- **Evidence:** [links](checks/links.txt); `index.md` lines 89–90.
- **Required property:** each link that the copy writes to a file of the copy resolves from the file that holds it.

### reviewer-5 — Tier C: four of the pull's and the freshness check's required mechanisms have no witness

- **Current behaviour:** these mutations survive the 68 node tests ([runs](checks/runs.txt)):
  - **M14:** a pull that sees two releases doesn't refuse. Property 1: _"A pull that sees two releases refuses, and names the pages."_
  - **M22:** a load that requests no content file isn't listed. Property 1: _"reported by its address, not skipped silently."_
  - **M20:** `fresh.ts` doesn't compare the page's own `updatedTimestamp`. Property 7 compares _"the file's timestamps."_
  - **M17:** the output scan's `utm_` pattern matches nothing. Property 4's scan.
- **Why it is a problem:** each is implemented correctly by reading. But `pull.ts` keeps the first two inline in `pull()`, which no test reaches. P6 and P7 can only show them at a live release, where neither happens. M17 is masked because the tracking strip runs first, so only `utm_` in text, not in a link, depends on the scan.
- **Evidence:** [runs](checks/runs.txt), _survived_.
- **Required property:** each of these mechanisms has a test that fails when it is removed.

### reviewer-6 — Tier C, for the architect: P15's last sentence contradicts property 13 as amended

- **Current behaviour:**
  - P15 says that a _baseline_ heading on a `styles/` fixture _"is kept and listed in the report as unruled, unless the rulings list covers it."_
  - Property 13, amended for 450-Q5 (a), keeps such a heading by rule: _"Outside `components/`, … a heading there is kept (450-Q5 (a))"_. Its last bullet reports only a signal _"that neither a rule above nor the list covers."_ The plan's §Baseline content agrees: _"450-Q5 (a) needs no entry, because property 13 keeps the baseline headings outside the components."_
  - The implementation follows the property: kept, not reported. Its test asserts `leftOut.length === 0` and doesn't read the report.
  - **The callout asymmetry:** the same bullet of property 13 keeps a note callout outside `components/`. But `convert.ts` reports a _no longer recommended_ callout as unruled on any page. None occurs at this release.
- **Why it is a problem:** the proof and the decision disagree, so the unit can't meet both. A new _baseline_ heading outside the components never reaches the owner, while a callout does. Which of the two is intended is a contract call.
- **Evidence:**
  - `spec-copy-plan.md` P15, and §Baseline content's third bullet.
  - `RD-94` property 13.
  - `convert.ts`: the `isComponentPage` guard on the baseline cut, and no such guard on the unruled callout.
- **Required property:** P15 and property 13 state one behaviour for a _baseline_ heading and a _no longer recommended_ callout outside `components/`, and the converter has it.

### reviewer-7 — Tier C: two of property 4's and 13's checks are wider or narrower than stated

- **The note signal matches any `div.fr-banner`, not `div.fr-banner.note`.** `html.ts` makes a callout of any `fr-banner`. `convert.ts` tests only its text, so a caution callout that says _no longer recommended_ on every tab would leave a page out. Property 13 names `div.fr-banner.note`. This is latent: the copy and the left-out list are as the rule would give them at this release.
- **A left-out page's reason isn't scanned.** The email and `utm_` scan runs on a kept page's Markdown only. A left-out page's reason, its note's text, goes into `index.md` unscanned. P3 says _"an email-like string anywhere in the output refuses the page."_ This is latent: [P8](../../spec-copy-1/checks/implementation.txt) finds none in `m3-spec/`.
- **Required property:** the page signal is the note callout that property 13 names, and every text that a page's conversion writes passes the scan.

## Routing

- **For the implementer:** `reviewer-1`, `reviewer-2`'s report and set lines, `reviewer-3`, `reviewer-4`, `reviewer-5` and `reviewer-7`.
- **For the architect:**
  - `reviewer-6`, whether P15 or property 13 states the behaviour.
  - Whether `reviewer-2`'s deprecated tokens need a head line.
  - Optionally, property 4's wording for links by a page's own address.

No finding here needs a decision number. Whether one outlives the branch is the consolidator's or the coordinator's call.
