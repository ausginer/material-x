# The scroll field's token table — plan

Written by the architect on 2026-12-03, on the coordinator's task for #454, on `repo/scroll-fields-tokens-1` from `origin/main` at `5e65f413d`. It plans a store update under [`repo:RD-28`](../decisions/RD-28.md) properties 6 and 7, and the rebuild of the scroll fields page of the spec copy under [`repo:RD-94`](../decisions/RD-94.md) property 6. It mints no decision and leaves no question to the owner.

## The answer in short

- **Upstream has the table.** At the store's own release, `2026-11-19_06-20-01`, the site serves the scroll field's token table. Its database is the store's, `41.1.12`. It holds one set, `md.comp.scroll-field`, with 28 tokens and none deprecated ([reading 1](#readings)). The store lacks the table only because its component list has no row for it. [#340](../component-tables-1/checks/token-tables.txt) added twenty components, and the scroll field wasn't one of them.
- **So the page carries its generated table,** not a statement that it has none. The store takes the table as one new manifest row, at the store's own release. Then the spec copy's offline build replaces the page's gap line with the 28 rows. Neither step needs a browser or a pull of the page ([readings 2 and 3](#readings)).
- **The freshness check doesn't change.** It answers whether the site's pages changed, and a store update can't change that answer. Keeping the copy in step with the store is `verify`'s job: `just m3-spec-check` fails a store update whose copy isn't rebuilt, and names the recipe to run ([reading 3](#readings)).
- **One unit, medium.** It changes no source. material-x doesn't read the set, so its CSS can't change.

## Readings

Taken on 2026-12-03 at `origin/main` `5e65f413d`. The [transcript](checks/reading.txt) has the commands and their output. Every change made to the store and the copy was reverted after it was read.

1. **Upstream.** The scroll fields page's token module names component `42f95ef205743188`.
   - `TOKEN_TABLE.42f95ef205743188.json` answers 200 at release `2026-11-19_06-20-01`, at database `41.1.12`, version `4ae102170fee99b1`. That is the database the store's manifest records.
   - Its one set is `md.comp.scroll-field`, _"Scroll field"_, with 28 tokens and no deprecation.
   - At the site's current release, `2026-12-01_23-50-07`, the same table has the same 28 names, at database `42.0.1`.
2. **The store with the row added.** The row is the table's `kind` and `componentId`, as the `use-tokens-db` skill says, and `update-tokens --release 2026-11-19_06-20-01` filled in the rest.
   - The converter wrote the store with 0 conflicts.
   - The report lists 28 tokens added, all in `md.comp.scroll-field`. It lists none removed, no deprecation added and no selected value changed.
   - The store's diff is the manifest's fetch date, the filled row (`"Scroll fields"`, `["md.comp.scroll-field"]`), the new set's file row and the new file `sets/md.comp.scroll-field.json`.
   - A second run wrote the same file, byte for byte.
   - No file under `packages/material-x/src` names the set.
3. **The copy, built from that store.**
   - Before the build, `m3-spec/build.ts --check` exits 1. It names `manifest.json` and `pages/components/scroll-fields.md`, and says to run `just m3-spec-build`.
   - The build changes those two files. The page's gap line becomes the set's heading and a table of 28 rows, and the copy's manifest changes only that page's SHA-256. The check then exits 0.
4. **The site and the copy, the same day.**
   - The site's current release is `2026-12-01_23-50-07`, and its database is `42.0.1`.
   - `tokens.yml` last ran on 2026-11-30, before that release, and no `tokens-release` issue is open.
   - The freshness check lists 19 pages that changed at that release. `components/scroll-fields` isn't among them. Two of the 19 are pages that `RD-94` property 13 leaves out, `components/navigation-drawer` and `styles/motion/easing-and-duration`. A pull of a left-out page checks again whether its reason still holds.

## Rulings

1. **The store adds the scroll field's table at its own release,** not at the site's current one.
   - The row is one entry of `RD-28` property 7's explicit list, added as #340 added its twenty. The update is a pull request with property 6's report, saved in this record.
   - `RD-28` property 2 fetches every table from one release and refuses tables from different databases. So the scroll field can't be taken at `42.0.1` alone: that means updating all 39 tables, which is the `tokens-release` update's unit, with its own CSS differences and review.
   - The row stays in the manifest, so that later update fetches the scroll field with the rest.
   - **The rule is the store's release, whatever it is at implementation.** If a release update has merged first, the row is added at that release. If one is open at the same time, whichever pull request merges second merges `main` and runs the update again, so its store has both.
2. **The page's generated table comes from `just m3-spec-build`,** offline, in the same pull request. The page isn't pulled: its content file didn't change at the site's current release ([reading 4](#readings)). The store's release named in the page's attribution and in the copy's manifest stays the same, because the store's release doesn't change.
3. **The freshness check doesn't change.**
   - It reads the site's content files and compares their timestamps with the copy's manifest. A store update doesn't change what it reads.
   - The other direction, copy against store, is `just m3-spec-check` in `verify`, and it already fails this update until the copy is rebuilt.
   - `RD-94` property 7 asks a token update's pull request to refresh the pages that the check lists, or to say that it leaves them. This one leaves them, and says why: they changed at a release whose database, `42.0.1`, the store doesn't hold yet. Refreshing them now would put page text from `42.0.1` beside token values from `41.1.12`, so the refresh goes with the store's update to `42.0.1`.
4. **A page whose component upstream doesn't serve keeps `RD-94` property 6's gap line.** That case doesn't arise here, and nothing in property 6 changes.

### Rejected

- **Adding the scroll field only in the update to `42.0.1`.** It would tie a 28-token addition with no effect on CSS to an update that changes material-x's CSS and waits on a `tokens-release` issue that isn't open yet. The page would keep its gap until then.
- **A page that says it has no table.** Upstream serves one at the store's own database.
- **Having `just update-tokens` also rebuild the copy.** `verify`'s check already keeps the two together and names the recipe to run. `RD-94` property 7 gives the recipe the freshness check, and a change to that isn't needed for this unit.
- **Refusing, in the copy's build, a component that the store doesn't list,** so that a future omission fails `verify`. A page that a pull adds for a new component would then wait on a store update, and that may mean a release update. The gap line and the pull's report already show the omission. Today, after this unit, no kept page has one.

## Steps and proofs

The implementer, on this branch:

1. **The row.**
   - Add `{ "kind": "TOKEN_TABLE", "componentId": "42f95ef205743188" }` to `packages/tproc/tokens/manifest.json`'s `tables`.
   - From `packages/tproc`, run `aube exec just update-tokens --release <the store's release> --report <this record>/checks/update-report.md`. The recipe ends with the freshness check, and its output goes into this record.
2. **The copy.** From the repository root, run `aube exec just m3-spec-build`.
3. **The pull request.** Its description says `Closes #454`, and it says that the pull request leaves the pages that the freshness check lists, for the reason in [ruling 3](#rulings).

- **P1 — the store.**
  - The report has 0 conflicts and 28 tokens added, all in `md.comp.scroll-field`. It has none removed, no deprecation added and no selected value changed.
  - The store's diff is the row, the fetch date, the new file's row and `sets/md.comp.scroll-field.json`.
  - A second run of the update leaves the store unchanged.
- **P2 — material-x.** Its built stylesheets are byte-identical before and after the store update. This is the CSS difference that `RD-28` property 6's report states.
- **P3 — the copy.**
  - With the store updated and the copy not yet built, `just m3-spec-check` fails and names `pages/components/scroll-fields.md`. This is the witness that `verify` holds the two together.
  - After the build, the check passes.
  - The page's token module holds the `md.comp.scroll-field` table with 28 rows and no gap line.
  - No other page changes, and the copy's manifest changes only that page's SHA-256.
- **P4 — the tools.** tproc's tests and typecheck pass, and so do the spec copy's node tests, `.scripts/m3-spec/*.node.test.ts`.
- **P5 — the freshness check.** Its output at the time of the update is in this record, and the pull request says which pages it leaves.

### Not in this unit

- The copy's two other gaps, _"Icon button"_ on `components/icon-buttons` and _"Spacing"_ on `styles/spacing`. They are set names that no set of the store matches, not a missing component.
- The store's update to the site's database `42.0.1`, and the refresh of the 19 pages that changed with it. A `tokens-release` issue starts both: the weekly run of `tokens.yml` opens it, or the run with `workflow_dispatch` owed since #452.

## Implementation

Done by the implementer on 2026-12-03, from the plan at `d626690e8`. Steps 1 and 2 ran as written, and P1–P5 hold. The [transcript](checks/implementation.txt) has the commands and their output, and the update's report is [`update-report.md`](checks/update-report.md).

- **P1.** 0 conflicts, 28 tokens added, all in `md.comp.scroll-field`, and nothing removed, deprecated or changed. The store's diff is the four parts the plan names, with the new set's SHA-256 the reading recorded. A second run left the store unchanged.
- **P2.** material-x's 54 built stylesheets are byte-identical before and after the update.
- **P3.** Before the build, `just m3-spec-check` exits 1 and names `pages/components/scroll-fields.md`. After it, the check passes. The page holds the set's 28 rows and no gap line, and the copy's manifest changes only that page's SHA-256.
- **P4.** tproc's 359 tests and its typecheck pass, and so do the copy's 83 node tests.
- **P5.** The freshness check lists the same 19 pages as reading 4, at release `2026-12-01_23-50-07`. The pull request leaves them, for ruling 3's reason.
