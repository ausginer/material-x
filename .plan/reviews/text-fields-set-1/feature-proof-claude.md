# The token store with Material's new set of the text fields: feature proof

The reviewer's feature proof of pull request #1365, against [#1287](https://github.com/ausginer/material-x/issues/1287) at revision 1 and [`repo:RD-28`](../../decisions/RD-28.md) properties 2 and 6. Files were read at **`d54b1b25d`** on `tproc/text-fields-set-1`, against the base `2992e0828`. The readings are in [`checks/readings.txt`](checks/readings.txt), and the scripts in [`probes/`](probes/).

**Verdict: the finding is repaired at `d54b1b25d`, and no defect was found in the unit.** One Tier B finding, which the unit doesn't cause, is on two rows of the site that fail on a busy machine. The architect decides whether to register it.

## Properties

| Property | Result | Evidence |
| --- | --- | --- |
| #1287 property 1, the store | Holds | The store and all 83 pages in the copy's manifest are of release `2026-12-17_12-20-16`, database 42.1.24, which the site served on 2027-01-01. The set has 50 tokens, none deprecated, each with a selected value |
| #1287 property 2, the page | Holds | The page's 50 rows have the store's names, values and order, and no line starts with _Gap:_. The built site's page has the same 50 names in the same order |
| #1287 property 3, material-x | Holds | No file of `packages/material-x` is in the diff, and no built file differs |
| `RD-28` property 2, one dated release | Holds | All 39 tables report one database version. Converting them again gives the committed store, byte for byte |
| `RD-28` property 6, the report | Holds | The update, run again, writes the same report byte for byte. The pull request states the difference in the generated CSS, which is empty |

## The store against Material

- **The conversion repeats.** I ran the update from the base's store in a separate clone. The Git trees of `packages/tproc/tokens` and, after a build of the copy, of `m3-spec` are the head's.
- **Without the converter,** I read Material's own table in memory. Its 50 tokens have the names, the order and the values that the store has.
- **The rest of the store is unchanged.** Each of the base's 6470 tokens has the same record and the same selection at the head. The 50 new tokens are the only addition.

## `md.sys.measurement.json`

`space25` moved from the fourteenth place to the eighth, and its record is the same. Material's release lists it there, because the repeated conversion gives the same file.

**It reaches nothing.** No source, test or tool outside the store names `md.sys.measurement`, so nothing reads that set's order. Other tokens refer to its tokens by name. No table of the copy shows the set, and no built file changed.

## The copy's diff

81 of the copy's 82 files changed, and `NOTICE` didn't. A script replaced the old release with the new one in each base file and compared the result with the head:

- **79 files are then equal.**
- **`text-fields.md`** differs in one place: the _Gap:_ line became the set's title and its table.
- **`manifest.json`** differs in the hashes of the 79 pages, and in no other field of a page. Each hash matches its page.

## The built files

**No built file differs, in material-x or in any other package that the tests' builds cover.** I built each state in a separate clone from which every earlier build was deleted, and compared the SHA-256 of every file that Git doesn't track: 1137 files, 849 of them material-x's, with 93 `.css.js` files and `custom-elements.json`.

- **The comparison can fail.** With `space100` changed from 8 to 9 in the store, 26 files of material-x differ.
- **The build is repeatable.** A second build of the head gives the same 1137 files.

**The implementer's 853 files** include four left from an older build, whose sources no longer exist (`core/utils/fns.js`, `fab-menu/hooks/useItemClickFocus.js` and their maps), and one source file, `preflight-restore.css`. The result doesn't change, so the report needs no repair.

## The merge with `main`

**The branch merges without a conflict** with `main` at `b45776b88`, which has #1319, and at `55b8f56d5`, the latest when this was written. The two sides change no file in common, and the merged copy matches the merged store in both.

At `b45776b88`, the merge's 1124 built files are the same as `main`'s. I didn't build the later `main`.

## Findings

### reviewer-1: two rows of the site's spec pages fail on a busy machine

Tier B, not caused by this unit. Proposed for registration, to the architect.

- **Current behavior.** Two rows of the site failed in my runs at the head, with a load average of about 40 to 90 on 12 cores:
  - `spec-page.node.test.ts`, _should find navigation-rail by a word of its article alone, in the section Spec_: once in Chromium and once in Firefox. In Firefox, the search's status was still empty when the row's poll ended.
  - `spec-rendering.node.test.ts`, _should draw each label's line under its image or video …, in the dark scheme and a window of 1440px_: once in Firefox, at the test's limit of 30 s.
- **Why it is a problem.** The rows can fail with no defect in the site, and hold up a pull request or the merge queue.
- **Evidence.** Both pass in the next Chromium run, in WebKit, and in `verify`'s Chromium run on this head. In Firefox, at a load of 4 to 10, they pass in two runs with the new store and in two with the old one. That the load is the cause is inferred: I didn't reproduce a failure with the old store.
- **Required property.** Each row passes on a busy machine when the site is right.

## Not this unit's

The two rows of the sortable list that the implementer saw fail are [#1366](https://github.com/ausginer/material-x/issues/1366).

## Engines

The unit changes no test and no source. The affected files are those that read the store or the copy.

| Files | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| The site's `spec-files`, `spec-page` and `spec-rendering` | 139 pass | 136 pass, 1 skipped, and the 2 of reviewer-1 pass when run again | 138 pass, 1 skipped |
| The store's two rows of the site's `components` | 2 pass | 2 pass | 2 pass |

- **In Node:** tproc's 379 tests and the copy tool's 111 pass.
- **`verify`** passes on `d54b1b25d`, run 53079237779, with Chromium alone.
- **Mutations repeated in the three engines:** none, because no property has a mechanism in an engine.
- **Mutations repeated in Node:** the changed `space100` above, and the old store under the new copy, which `just m3-spec-check` refuses.
- **Mutations read from the implementer's record alone:** none.

## Scope

- **The `comments` pass wasn't launched:** the unit changes no comment and no JSDoc.
- **No baselines proposal exists,** and no visual row can change, because no built file does.
- **Not run:** material-x's own tests. Its built files and every selection of the store are the same as the base's, and `verify` ran them in Chromium.
- **Not read:** the merged site's page. `main` has since changed how the spec pages draw token names (#1343), and the merge queue runs the site's rows on the merged tree.
