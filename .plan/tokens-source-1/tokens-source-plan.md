# Material Design token source — survey and plan

**Status: accepted by the owner on 2026-11-20.** He approved step 1, answered yes to `Q1` and `Q3`, and chose (a) for `Q4` ([his answers](#the-owners-answers-to-q1-q3-and-q4)). Earlier the same day he chose a store of tproc's own in place of the stored tables, and a history rewrite for `Q2`. He has since deferred the rewrite, and step 1 doesn't depend on it. The [amendment](#amendment-tprocs-own-token-store) supersedes points 3 and 4 of the [recommendation](#recommendation), point 5's checks and the three steps of the [plan](#plan). The history rewrite is planned in [`history-rewrite-plan.md`](history-rewrite-plan.md) and proposed as `repo:RD-29`. Until these answers, this line began _"amended on 2026-11-20 with the owner's answers, and the owner accepts it or chooses otherwise"_ and said that `Q1` and `Q3` were still open. Before the amendment it said: _"proposed, and the owner accepts it or chooses otherwise."_

Written by the architect on 2026-11-20, on the coordinator's task for issue #82, on `tproc/tokens-source-1` from `origin/main` at `d69e3ddbc`. It registers `repo:RF-67` and proposes `repo:RD-28` ([`00-index.md`](../00-index.md)). `RD-27` is the highest decision number on any branch on `origin` and in any slot (`repo/release-workflow-1`), and `RF-66` the highest finding number, so these are the next free numbers. No production code or test is changed.

Canonical entries: `RD-28` — tproc keeps reading Material's own token database, from a committed, pruned snapshot of one dated site release that only an update script writes; `RF-67` — tproc's token snapshot has no recorded provenance, mixes two database versions, carries personal data, and a missing file is fetched from `latest` while tests run.

## Question

The owner, relayed by the coordinator (translated): _"today I just download the JSON tokens from the main site (m3.material.io), and I can't say it inspires me. It's essentially scraping the site; I'd like something more durable."_ Issue #82 asks for a more durable source for the Material Design specification and its tokens, or a way to read the current one that survives the site's changes.

## What tproc uses

`DB.load()` (`packages/tproc/src/DB/DB.ts:99`) loads 14 tables from `https://m3.material.io/_dsm/data/dsdb-m3/latest/`. Each one is an export of Google's design-system database, named DSDB in the data (`system.dsdbVersion`, names like `designSystems/20543ce18892f7d9/tokenSets/…/tokens/…/values/…`). The file names don't carry content hashes: `20543ce18892f7d9` is the design system's id and `TOKEN_TABLE.<id>` is the component's id (`system.components[0].name` is `designSystems/20543ce18892f7d9/components/31f16b44fe03b0c0` for the checkbox). The site builds the address from the same component id (`main.js`: `TOKEN_TABLE.${resourceName.split("components/")[1]}`).

What tproc and material-x read from the tables, and so what a replacement must keep:

1. **Every component token** material-x styles: buttons in all sizes, icon buttons, FABs, extended FABs, button groups, split buttons, checkbox, radio, list and text fields. Also the `md.sys.*` and `md.ref.*` tokens for type, elevation, shape, motion, state and measurement that they reference. `md.sys.color.*` values come from `default-theme.json`, a Material Theme Builder export, not from the tables (`resolve.ts:131`).
2. **Contextual values.** Each token has one value per combination of context tags: platform, motion scheme, theme, contrast, audience, font and iOS elevation. `DB.getValue` picks `expressive` and `web`. tproc renders the chosen value's **one-hop reference** (`value.tokenName`, which becomes a CSS `var()` chain) or its literal (`processToken.ts:21`).
3. **Reference trees** and resolved values (`getReferenceTreeAndResolvedValue`), which the `use-tokens-db` skill exposes to authors of visual-contract tests.
4. **Token sets:** names, display names and membership. Membership is a prefix test on the internal id (`DB.getSetTokens`), and `tokenNameSuffix` keys the processed set (`processTokenSet.ts:21`).
5. **Deprecation:** `deprecationMessage` with an optional replacement token, and a `[Deprecated]` prefix on a set's display name.
6. **M3 Expressive tokens,** which Material added in 2025.

## Survey

Checked on 2026-11-20. Rows marked _verified_ were fetched by the architect. The other rows come from two survey agents and cite their sources.

| Candidate | Authority | Coverage of 1–6 | Stability | Licence | Cadence | Automation |
| --- | --- | --- | --- | --- | --- | --- |
| **DSDB tables behind m3.material.io** (today's source) | The database itself, at the version the site publishes | All six | Undocumented internal addresses. Component ids have stayed the same. `latest` changes with no signal | Google Terms of Service only. No open licence is stated | Each site release, about weekly | One HTTP GET per table |
| **material-web** `tokens/versions/latest/sass` (also in `@material/web` 2.5.0) | Generated from the same database (`// Version: 34.0.21`, _verified_) | 1, 4, 5 and 6, for one context (`platform: web`, `audience: 3p`, `font: static`, _verified_). No motion-scheme tag, so no `expressive` values. Theme and contrast are split into files. One-hop references are kept. Deprecation is free text only. `custom_composite` is emitted as `null` | Repository paths are stable. The project has been in maintenance mode since 2024 (owner) | Apache-2.0 | Last token update `763a97326f`, 2026-04-06 (_verified_) | Regex over Sass |
| **Flutter `material_ui`** `packages/material_ui/tool/gen_defaults/data/*.dart` | Generated from the same database (`// Version: 38.2.83` in 159 files, _verified_) | 1 and 6. Colour and typescale references only; shapes and opacities are resolved; colour is hex. No deprecation. Platform context not stated | New since 2026-08 | BSD-3-Clause | `37bc5d65fb` 2026-08-19, `8dd3f9563f` 2026-10-01 (_verified_) | Regex over Dart |
| **Jetpack Compose Material3** `compose/material3/.../tokens/*.kt` | Generated, one version per file, from `v0_103` to `37.2.1` (`// VERSION: v0_11_0` on `ButtonSmallTokens.kt`, _verified_) | 1 and 6, under PascalCase names with no `md.` path. Android, light and dark only. No deprecation | Stable paths | Apache-2.0 | Each component is regenerated on its own schedule | Poor: names don't map back |
| **material-components-android** `res/values/*tokens.xml` | Generated (`Version: 34.0.0`) | 1 and 6 for `platform=android`. References become Android theme attributes | Stable paths | Apache-2.0 | 2026-03-06, last | Poor |
| **Material 3 Design Kit** on Figma Community, file `1035203688168086460` | Google's design kit, V1.25 (2026-05-19) | Colour, type, shape and state-layer variables under Figma names (`M3/sys/light/primary`, `Corner/Extra-large`), from third-party dumps ([1](https://github.com/humanbird/brand-playground-example-material3/blob/main/design/ingest/raw-figma.json)). No `md.comp.*` variables observed, no platform or motion contexts, no deprecation | The file id is stable. Each duplicate is a new file | Google Terms of Service, and CC BY 4.0 by Figma's default; unclear which applies | 3–6 releases a year | REST Variables API needs a Full seat in an Enterprise org (_verified_ on [developers.figma.com](https://developers.figma.com/docs/rest-api/variables/)). Otherwise a manual export or a plugin run inside Figma |
| **material-color-utilities** | Google's colour algorithms | Colour schemes only | Active | Apache-2.0 | Active | Library |
| **material-foundation `material-tokens`**, **`@material/tokens`** | Old exports | No `md.comp.*`, or pre-Expressive | Archived 2022 / published 2022 | Apache-2.0 | None | — |
| **Community mirrors** | None found that republishes the database | — | — | — | — | — |

**Every public source except the DSDB tables is a projection of the same database to one context, exported by hand and months behind.** None keeps contextual values, so none can give tproc the `expressive` + `web` values it renders today. material-web comes closest and has no motion scheme. The Figma kit has no component tokens, and it can't be read without an Enterprise plan or a manual step.

## What the site's data does

Read on 2026-11-20 ([addresses](checks/site-addresses.txt), [snapshot against `latest`](checks/snapshot-vs-latest.txt)):

- **`latest` is the data the site shows now,** and it has moved since the snapshot was committed. Today every table reports database version `41.1.12`, published 2026-11-12. The committed tables report `35.0.28` for the 10 component tables and `37.0.32` for the 4 system tables. In 8 of the 14 tables, tokens were added or a token's contextual values changed: 52 tokens added, 333 tokens with changed values or reference trees, and none removed. The added tokens are mostly `md.sys.measurement.space*`, which the button group, icon button, button and split button spacing tokens now reference. The changed values include label-text type and weight tokens in buttons, extended FABs, lists and text fields. The responses send `no-store` and no `ETag` or `Last-Modified`.
- **Each site release has its own dated address,** and an old one keeps working. The site reads the path segment from `environment.carbonVersion` (`"2026-11-19_06-20-01"` today), and `latest` is only the default. `_dsm/data/dsdb-m3/2026-11-19_06-20-01/…` returns the same data as `latest`, apart from `system.version`'s fields. `_dsm/data/dsdb-m3/2026-10-13_06-10-19/…`, the release in the bundle Wayback archived on 2026-10-29, still returns its own data 38 days later. A path named by the database version (`41.1.12`) or by the version id returns 404. How long the site keeps an old release isn't known.
- **The tables carry personal data.** `system.settings.updateEmailSettings` lists Google employees' email addresses (38 distinct ones in the committed `COLOR` table), and `revisionAuthor` carries account ids (`gaiaId`). tproc reads neither.
- **Size.** The committed snapshot is 147 MB, pretty-printed. Today's 14 tables are 105.5 MB minified, and 98.0 MB with only the fields `TokenTable.ts` declares and without revision, author and time fields. `contextualReferenceTrees` is 93.9 MB of that. The pruned tables gzip to 2.5 MB.

## Recommendation

_Points 3 and 4 and point 5's checks are superseded by the [amendment](#amendment-tprocs-own-token-store). The rest stands._

**Keep the DSDB tables as the source, and make reading them safe** (`RD-28`). No other public source has the data tproc renders: every alternative loses the contextual values, and most lose references or deprecation. Material's database is the authority, and the site's export is the only public form of it with every property tproc uses. So a different source would trade correctness for an address that looks more official.

What makes today's reading fragile isn't the address. tproc follows `latest`, keeps no record of what it took, fetches while tests run, and compares nothing when the data changes. Each of those can be fixed without leaving the source:

1. **tproc reads only the committed snapshot.** `DB.load()` has no network path. A missing or invalid table fails the load and names the file. Today a missing file downloads `latest` in the middle of a test or build run (`DB.ts:54`).
2. **One update script writes the snapshot, from one dated release.** The script takes a release id such as `2026-11-19_06-20-01`, or reads the current one from the site. It fetches every table from that release's address, so the set is consistent even if the site publishes during the download. It refuses the set unless every table reports the same `system.version.versionName`.
3. **The snapshot records its provenance** in a manifest: the release id, the database's `versionName`, version id and publish time, the fetch date, each table's kind, component id and name, and each stored file's SHA-256.
4. **The stored tables are pruned and deterministic.** Only the fields `TokenTable.ts` declares are kept, in upstream array order. Revision, author, time and settings fields are dropped, which removes the personal data. Serialization is fixed, so storing the same release twice gives byte-identical files. The files are minified and marked `-diff` in `.gitattributes`: a line diff of 98 MB of JSON can't be reviewed, and the update report below is the instrument.
5. **The update script checks the shape** before it writes, against what tproc reads: the fields and types in `TokenTable.ts`, and that every one-hop reference, reference-tree node and set prefix names something present in the loaded tables. A violation refuses the update and names the table, the token and the field.
6. **An update is a pull request with a report.** The script writes a Markdown report: tokens added and removed, deprecations added, and for the selected tags (`expressive`, `web`) each changed one-hop reference and literal, grouped by token set. material-x's generated CSS before and after is compared and the difference attached. The visual and spec-contract suites run as for any change. The report is saved in the pull request's record, so a data change is reviewed like a code change.
7. **The component list stays explicit.** Adding a component is one manifest row with its component id. The site names the id in the page content it loads (`_dsm/content/m3/<release>/…`, `resourceName: components/<id>`).

**If the site goes away or its addresses change,** the snapshot still builds and tests everything, and nothing breaks until an update is wanted. The update script fails loudly on a 404 or on a shape it doesn't know, and that is the signal to look again. material-web's Sass is the fallback for a web-context reading then, at a cost the survey states.

**Not recommended:**

- **A second source as a cross-check,** such as material-web's or Flutter's export. Their versions lag the site's by 3 to 7 database versions, and their contexts differ, so the comparison would report mostly noise.
- **Following `latest` on a schedule and committing automatically.** A data change alters what material-x renders, so a person reviews it (point 6).

## Plan

_Superseded by the amendment's [steps](#steps-revised). This section is kept as it was proposed._

The steps are for the implementer, on a branch of their own, in this order. Each step lists its proofs.

### Step 1 — mechanism, with today's data

Change how the snapshot is stored and loaded, and leave the data where it is.

- `DB.load()` reads tables through the manifest from `packages/tproc/.data/tokens/`, and the module has no `fetch` (point 1).
- The update script exists, with points 2–5 and 7, and a mode that normalizes the committed tables without fetching. This mode is used once here, because the committed versions `35.0.28` and `37.0.32` can't be fetched again. The manifest records their provenance as _committed before `RD-28`, release unknown_, with both versions.
- The `use-tokens-db` skill and tproc's documentation describe the snapshot, the manifest and the update script, and no longer mention download on first load.

Proofs:

- **P1.** With one table file removed, `DB.load()` rejects with an error that names the file, and makes no network request. Witness: a test with `fetch` replaced by a function that fails the test.
- **P2.** Normalizing twice gives a tree with no `git diff`.
- **P3.** `git grep -c -e emailAddress -e gaiaId -- packages/tproc/.data/tokens` finds nothing.
- **P4.** material-x's generated CSS is byte-identical before and after the step, and tproc's and material-x's suites pass as on `main`. This shows that pruning dropped nothing tproc reads.
- **P5.** Each check in point 5 refuses a mutated table: a removed `contextualReferenceTrees`, a renamed `resolvedValue`, a one-hop reference to a missing token, and two tables with different versions. Each refusal names the table, the token and the field. Recorded as mutation witnesses.

### Step 2 — the first update, to a dated release

Run the update script against the current release, in a separate pull request.

- The report (point 6) and the CSS difference go into that pull request's record.
- Each changed rendering is reviewed. Where material-x's styles or tests relied on a token that changed, the change follows `RF-29`'s and `RD-8`'s rules for a failing row.

Proofs:

- **P6.** The manifest names one release, and every table reports its `versionName`.
- **P7.** The report lists, for a known token with a different value in today's data, its old and new value. One example is `md.comp.button-group.connected.xsmall.between-space`, whose tree changed between `35.0.28` and `41.1.12` ([snapshot against `latest`](checks/snapshot-vs-latest.txt)).
- **P8.** The visual and spec-contract suites run in the gate's three engines, and each failure is read against the report.

### Step 3 — change notification (only if the owner wants it, `Q1`)

A scheduled workflow reads the site's current release and database version and compares them with the manifest. When they differ, it opens one issue, or comments on the open one, naming both versions. It never fails a build, commits or opens a pull request, as `RD-7` treats size. Proof **P9**: a run with the manifest's version edited opens or updates exactly one issue.

## Owner questions

- **Q1 — A scheduled check that opens an issue when Material publishes a new database version?** (a) Yes, weekly, as Step 3. (b) No: updates happen when someone runs the script. **Recommended: (a).** A new database version is otherwise noticed only by chance, and a pinned snapshot that is never compared becomes the silent drift #82 is about.
- **Q2 — The committed history keeps the personal data.** Step 1 removes it from the tree. Removing it from history needs a history rewrite, which `AGENTS.md` reserves to the owner. **Recommended: no rewrite.** The same data is served publicly by the site, and a rewrite would change every commit since the snapshot was added.
- **Q3 — The database export is published under Google's Terms of Service with no open licence,** and the repository republishes it. material-x ships only values derived from it, as CSS, and tproc is private. Is a public, committed snapshot acceptable to the owner? If not, the snapshot moves out of git into a cache that CI restores, and the manifest's hashes stay committed. **Recommended: keep it committed.** Material publishes the same tokens under Apache-2.0 in material-web, and tproc's use matches theirs.
- **No hands-on Figma check is needed.** Even with component variables, the kit has no contextual values and no headless read without Enterprise. If the owner wants the coverage confirmed, one look at the kit's variable collections settles it.

## What stays open

- How long the site keeps an old release's address isn't known. The plan doesn't depend on it: the committed snapshot is the durable copy, and the dated address makes a release consistent and repeatable while it lasts.
- `default-theme.json` comes from Material Theme Builder, whose repository is archived. Colour generation could move to `material-color-utilities`. That's outside #82.

## Amendment: tproc's own token store

**Amended on 2026-11-20 by the architect,** on the owner's answers relayed by the coordinator. On the personal data in the committed tables: _"ВАТАФАК 😱 Вот это жесть, конечно... Да, конечно, всё переписываем, не хватало мне ещё претензий от гугла, хотя они сами виноваты..."_ ("WTF 😱 That's really bad... Yes, of course, we rewrite everything; claims from Google are the last thing I need, though it's their own fault..."). That answers `Q2` with a history rewrite, which [`history-rewrite-plan.md`](history-rewrite-plan.md) plans. On the design: _"Кстати, можно tproc заставить не просто парсить таблицы тогда, а прям на лету их конвертировать в удобочитаемый json, и уже на его основе делать интерфейс для генерации. То есть: — Скрипт скачивания и конвертации - сохраняем уже наш родной, safe-json, а не таблицу с персональными данными гуглеров. Поля и данные остаются ещё оригинальными, не адаптированными под CSS. — Удобный API уже для конвертации JSON -> CSS."_ ("By the way, tproc could convert the tables on the fly into readable JSON instead of only parsing them, and build the generation interface on that. That is: a download and conversion script, which stores our own safe JSON rather than a table with Google employees' personal data, with fields and data still original, not adapted to CSS; and a convenient API for converting JSON to CSS.")

`Q1` and `Q3` are still open. The source doesn't change: the update script still reads the database tables of one dated release.

### Four layers

1. **The update script downloads and converts.** It fetches the tables of one release, converts them in memory, and writes only the store. A raw table is never written into the repository. `packages/tproc/.data/` is git-ignored, so a table kept for debugging can't be committed by accident.
2. **The store** is committed. It is tproc's own JSON, with upstream's field names and values for everything it keeps.
3. **The reader** is a typed query API over the store. It replaces `DB`.
4. **The CSS layer** turns stored values into CSS. It is today's `processToken`, `processTokenSet`, `TokenPackage`, `resolve`, `variable` and `selector`, which read the reader instead of `DB`.

### The store

**Location: `packages/tproc/tokens/`.** It isn't under `.data/`, because the history rewrite removes every `.data/tokens/` path from every commit.

- **`manifest.json`:**
  - `storeVersion`, an integer that changes when the store's shape changes;
  - the source: the site's base address, the release id, and the database's `versionName`, version id and publish time;
  - the fetch date;
  - each converted table's kind, component id and component name;
  - each store file's SHA-256.

  For the snapshot that step 1 converts, the source reads _committed before `RD-28`, release unknown_, with both database versions.

- **`context.json`:** each context tag group's name (`contextTagGroupName`), `displayName`, `description` when present, `specificity` and default tag. For each tag of the group, its `tagName`, `displayName`, `description` when present, and `tagOrder` ([step 2 rulings](#rulings-for-steps-2-and-3)). Until then, neither had a `description`.
- **`sets/<tokenSetName>.json`,** one file per token set, such as `sets/md.comp.checkbox.json`:
  - the set's `tokenSetName`, `displayName`, `description`, `tokenType`, `custom.token_class` and `order`, when a table carries the set, and only its name when none does;
  - its display groups, in upstream order ([second rulings](#field-rulings-from-the-feature-proof)). Each keeps `displayName`, `parentGroup` as the parent's path when the group has one, and `description`, `orderInParentTokenSet` and `orderInParentDisplayGroup` when present. A group's path is its ancestors' `displayName`s and its own, from the top;
  - its tokens, in upstream order.
- **Each token keeps:**
  - `tokenName`, `displayName` and `tokenValueType`, and `description` when present;
  - `displayGroup`, as the display group's path instead of its id, and `orderInDisplayGroup`;
  - `deprecationMessage`, with `message` and `replacementTokenName`, when present.
  - **`values`:** the token's own value entries, in upstream order. Each has `contextTags` and `specificityScore` when upstream gives them, and exactly one value field: `tokenName` (the one-hop reference) or one of upstream's literal fields, `color`, `length`, `shape`, `type`, `opacity`, `numeric`, `durationMs`, `cubicBezier`, `motionPath`, `customComposite`, `axisValue`, `textTransform`, `fontNames`, `fontWeight`, `fontSize`, `fontTracking`, `lineHeight`, `elevation`, `svgPath` and `undefined`. Each is kept as upstream gives it ([field rulings](#field-rulings)).
  - **`contextualReferenceTree`:** upstream's entries, in upstream order. Each has `contextTags`, `value` (the index of the `values` entry its tree starts from), `referenceTree`, and exactly one of `resolvedValue` and `resolvedCustomCompositeValue`.
    - `resolvedValue` holds exactly one of the literal fields above. `resolvedCustomCompositeValue` holds, for each property of a `customComposite`, that property's `resolvedValue`.
    - `referenceTree` keeps the tree's shape: `tokenName` and `childNodes`, with `fieldNames` when upstream gives it. A child node also records which of its token's `values` the tree passes through, as an index into them. A composite has several children: 1,488 nodes in today's tables have more than one.
    - Every root in today's tables is the token's own value, so an index identifies it once ids are gone.
- **`contextTags` is an object** from tag group name to tag name, such as `{ "motion.scheme": "expressive", "platform": "web" }`, with keys sorted. It replaces lists of internal ids.
- **What the store drops:**
  - every internal id (`name`, a value's `version` and `revisionId` in trees, the tags' ids);
  - revision ids and times, `createTime`, and `state`, which is `ACTIVE` on every token, set and value in today's tables;
  - `revisionAuthor`, `author` and `settings`;
  - every system field that isn't named above.

  `tokenNameSuffix`, `tokenSetNameSuffix` and set membership aren't stored either, because they follow from the token's file and name.

  The component records aren't stored: their `definition`, `componentImage`, `connectedPage`, `alternativeNames`, `componentDisplayGroup` and `tokenSets`, and the component display groups. They describe Material's component catalogue, not tokens. The manifest keeps each converted table's component id and name.

  `system.navigation` isn't stored either. It is the guideline site's page tree, not token data ([step 2 rulings](#rulings-for-steps-2-and-3)).

  The converter names each dropped key in one drop list, beside the allow list ([second rulings](#field-rulings-from-the-feature-proof)).

- **Determinism and reading.**
  - Keys come in the order the schema lists them, arrays in upstream order, two-space indentation and a final newline. Converting the same tables twice gives byte-identical files.
  - The store is generated, so the converter is its only writer. It goes into `.oxfmtrc.json`'s `ignorePatterns`, which today names the stale `packages/material-x/.data`. It is also marked `linguist-generated` in `.gitattributes`, so GitHub folds its diffs.
  - Line diffs stay readable per set file, and the update report stays the review instrument.
- **Size, estimated** from today's tables with a scratch conversion: 3,950 tokens and 73,666 contextual entries, 45.3 MB pretty-printed in about 1.9 million lines, and about 0.85 MB gzipped. Step 1 measures and reports the real figure, and no budget is set.

#### Field rulings

Ruled on 2026-11-20 by the architect, on four questions from the implementer of step 1, relayed by the coordinator. The store keeps every field that carries a token's data, whether tproc reads it or not, because the owner asked for fields and data to stay original. It drops only what the list above names. Counts are from today's 14 tables, read by field name only.

- **`elevation` is kept,** on 24 values and 253 resolved values. `processToken` maps it, and material-x renders elevation tokens. Four values and 35 resolved values carry only `unit`, and are kept so.
- **`undefined: true` is kept,** on 764 values and 9,278 resolved values. It is upstream's marker for a value left undefined. It is data, not metadata, and keeping it lets P10 compare resolved values as they are.
- **`svgPath` is kept,** on one value and one resolved value.
- **`resolvedValue` is absent on 48 entries,** which carry `resolvedCustomCompositeValue` instead, a `damping` and a `stiffness` resolved value each. It is kept. Every one of the 73,666 entries has exactly one of the two.
- **A token's `description` is kept when present,** as a set's is. It is upstream's text about the token, not personal data, and the final scan covers it as every other field.
- Until these rulings, the literal fields ended at `lineHeight`, every entry had a `resolvedValue`, and a token didn't keep `description`.

#### Field rulings, from the feature proof

Ruled on 2026-11-20 by the architect, on `reviewer-1` and `reviewer-2` of the [feature proof](../reviews/tokens-source-1/feature-proof-claude.md) at `e9f1f30ac`, relayed by the coordinator. Both apply the same rule as the field rulings above. Counts are from today's 14 tables, read by key name, count and id resolution only.

- **`reviewer-2`: the store keeps the data fields it dropped without a ruling.**
  - **`fieldNames` on a tree node** is kept as upstream gives it, on 10,764 nodes. It is always a one-element list, and it names the composite property that the child feeds.
  - **A child node's value.** A tree node's `value` is an id. On the root, the store already turns it into the entry's `value` index. On each of the 143,838 child nodes, the id resolves to a value of that child's own token, so it records which of that token's contextual values the tree passes through. It is data, and it is kept as an index into the child token's `values`. In step 1's legacy conversion, a child whose value isn't among its token's kept values is listed with the conflicts and stored without the index. From step 2 on, it refuses the update.
  - **The display groups** are kept per set, with their hierarchy and order: `parentGroup` on 664 of 1,002 group rows, `orderInParentDisplayGroup` on 623, `orderInParentTokenSet` on 395, and `description` on 15. A `displayName` doesn't identify a group, because 134 names repeat within their set. A group's path does: the 982 distinct groups are at most three deep, no two groups of a set share a path, and every `parentGroup` resolves to a group of the same set. So the path replaces the id, in `parentGroup` and in each token's `displayGroup`.
  - **The component catalogue stays out,** as the [drop list](#the-store) names it. The owner asked for tokens' fields and data to stay original, and these records aren't token data. Adding them later is a ruling of its own.
- **`reviewer-1`: every key is ruled, at every depth.**
  - Each object the converter reads, from a table's `system` down to a literal's last key, has only keys that the allow list keeps or the drop list names. A key in neither refuses the conversion, naming the table, the token where there is one, and the key's path. A field upstream adds then stops the update until it is ruled on here. It is neither copied nor dropped unseen.
  - Inside a value field there is no drop list, because nothing there is metadata. That covers a literal, a `customComposite`, a `resolvedCustomCompositeValue` and their contents: keys and types match `src/store/schema.ts` exactly.
  - A `customComposite` property has exactly one value field, as a value does. A `resolvedCustomCompositeValue` property's `resolvedValue` is an object with exactly one literal field, as a resolved value is. Anything else refuses.
  - The final scan for an email address or a `gaiaId` key stays. It is a second check, not the only one below the first level.
- **When: now, in PR #84, before it merges.** The store is first committed to `main` with its complete shape, so `storeVersion` stays `1`. The 14 tables are read from `a182ba6aa` into a scratch directory outside the repository, as the feature proof read them. The drop list, run over today's tables, is the witness that no other key is dropped without a ruling.
- **The proofs to rerun:**
  - P1, the manifest's digests;
  - P2, two legacy conversions byte-identical;
  - P3, with its witness changed (see below);
  - P4 and P10, unchanged in what they compare;
  - P11, with the unresolved child values listed if there are any;
  - P5, with new mutation witnesses: an extra key inside a `color` literal and inside a `resolvedCustomCompositeValue`, a composite property's `resolvedValue` with two literal fields, with none and as a non-object, and an unknown key on a token and on a display group. Each is refused with the table, the token and the key's path;
  - **P12, new:** read back through the tables, the store's child-node indexes give the tables' value ids, its group paths the tables' group and `parentGroup` ids, and its `fieldNames` and group orders are the tables' own. This covers every kept token and group;
  - the size, measured again.
- **P3's witness changes.** A raw token with an extra key is refused, naming the key. Until this ruling, it converted without the key. P3's property, that no personal data reaches the store, is unchanged and holds more strictly.
- **Until these rulings:**
  - a token's `displayGroup` was the group's `displayName`;
  - a tree kept only `tokenName` and `childNodes`;
  - the allow list said _"the writer emits only the fields this section names, so a field upstream adds can't pass unseen"_;
  - P3 said _"A raw token with an extra field converts without it."_

### The converter's checks

They replace point 5. A refusal names the table, the token and the field.

- **Input:** each field the converter reads is present, with its type. Each tag id resolves to a tag and a group of the same table. Each tree's root is the token's own value.
  - A value has exactly one value field, a resolved value exactly one literal field, and an entry exactly one of `resolvedValue` and `resolvedCustomCompositeValue`. A value kind that upstream adds is then refused, and doesn't vanish through the allow list. Today's tables pass, with the fields ruled on above.
- **References:** each `tokenName` in a value, `customComposite`'s properties included, and each node of a tree, names a token in the converted store, unless it is a reference into another design system ([`RD-69`](#references-into-another-design-system)). Until `RD-69`, every reference had to name a stored token.
- **Duplicates:** a token that more than one table carries has one copy that covers every other, and the store keeps that copy ([step 2 rulings](#rulings-for-steps-2-and-3)). A copy covers another when the two are identical, or when the other has no `contextualReferenceTree`, equals it in every field but `values`, and has only `values` entries that each equal a different entry of its `values`. Where no copy covers every other, the update is refused, naming both tables. Sets, context tag groups and display groups still convert to identical content.
  - In step 1, the converter kept the table that `DB.load()` reads first and listed each conflict. Each of those 704 copies was covered by the kept copy.
  - Until the step 2 rulings, this said: a token that more than one table carries _"converts to identical content"_. The 704 conflicts were put down to the mixed snapshot, _"the component tables are `35.0.28` and the system tables `37.0.32`"_, and _"from step 2 on, a conflict refuses the update"_. One release of one database has the same 704, so the mixed snapshot wasn't their cause.
- **One release:** every table reports the same `versionName`. Step 1's legacy conversion is exempt and records both versions.
- **Allow list and drop list:** at every depth, each key is kept by the allow list or named by the drop list, and a key in neither refuses the conversion. Inside a value field, keys and types match the schema exactly ([second rulings](#field-rulings-from-the-feature-proof)). A final scan refuses a store that holds an email address or a `gaiaId` key.
- **Display groups:** no two groups of a set share a path, each `parentGroup` resolves to a group of the same set, and each token's group is a group of its set.
- **Child values:** each child node's value is a value of that child's token in the store, unless the node is a reference into another design system, which has no `value` index ([`RD-69`](#references-into-another-design-system)). Step 1's legacy conversion lists the exceptions. Until `RD-69`, the rule had no exception after step 1.

### The reader and the CSS layer

- **The reader** is `@ydinjs/tproc/store/index.js`, a singleton loaded from the store as `DB/index.ts` is today, with no network path. It offers:
  - the sets, the tokens of a set, a token by `tokenName`, a token's set;
  - whether a token is deprecated: it has a `deprecationMessage`, or its set's `displayName` starts with `[Deprecated]`;
  - the context tag groups;
  - `select(token, tags)`: the chosen contextual entry, with its value entry, its reference tree and its resolved value.
- **The selection rule in step 1 is today's:** the first entry whose `contextTags` include any of the given tag names, otherwise the first entry. The default tags are `expressive` and `web`. A stricter rule, such as requiring every group to match, is a separate decision. It would change rendering, and step 2's report can show which tokens it affects. **Decided on 2026-11-23:** `RD-28` property 9, from `RF-110`.
- **`DB`, `DB/index.ts` and `TokenTable.ts` are deleted,** with their `package.json` exports. tproc is private, and material-x imports none of them. It imports `index.js`, `TokenPackage.js`, `TokenPackageProcessor.js`, `processTokenSet.js`, `resolve.js`, `selector.js`, `utils.js`, `variable.js` and `default/motion-effects.js`, and `visual-contracts.node.ts` uses `TokenPackage`'s type.
- **The CSS layer keeps its surface,** so material-x and the visual-contract tests change nothing in step 1.
  - Its value mapping becomes one exported pure function from a stored value to a CSS value, which is `processToken`'s mapping today. Each kind can then be tested without a store.
  - A redesign of the generation interface beyond that is a later unit, if the owner wants one (`Q4`).
- **The `use-tokens-db` skill** and tproc's tests move to the reader and the store's shape. The test fixture in `tests/helpers.ts` is built in the store's shape.

### Steps, revised

**Step 1 — the store, from today's tables.** It merges before the history rewrite (`RD-29`), because the rewrite removes the tables from every commit, the tip included.

- The converter and the update script, with a legacy mode that converts the committed tables without fetching. The store is written once in that mode.
- The reader, the CSS layer on the reader, and the deletions above. The 14 tables are deleted from the tree, and `packages/tproc/.data/` is git-ignored.
- The skill and tproc's documentation describe the store, the manifest and the update script.

Proofs:

- **P1.** The reader has no network path. A test with `fetch` replaced by a function that fails the test loads the store. With one set file removed, loading fails and names the file.
- **P2.** Converting the committed tables twice gives byte-identical stores.
- **P3.** The store holds no email address and no `gaiaId` key. A raw token with an extra key is refused, naming the key. Until the [second rulings](#field-rulings-from-the-feature-proof), this said: _"A raw token with an extra field converts without it."_
- **P12.** Read back through the tables, the store's child-node indexes, group paths, `fieldNames` and group orders give the tables' own ids and values, for every kept token and group.
- **P4.** material-x's generated CSS is byte-identical before and after the step, and tproc's and material-x's suites pass as on `main`.
- **P5.** Each input and reference check refuses a mutated table, and names the table, the token and the field. Recorded as mutation witnesses.
- **P10.** Parity with `DB`, read once before `DB` is deleted. For every token and the default tags, `select` gives the same one-hop reference or literal, reference tree token names and resolved value as `DB.getValue` and `getReferenceTreeAndResolvedValue`. This covers the tokens material-x doesn't render, which P4 can't see.
- **P11.** The duplicate conflicts are listed with their tables, and the kept table is the one `DB.load()` reads first.
- **Done 2026-11-20** by the implementer ([transcript](checks/step-1.txt)). All seven proofs hold:
  - **P1:** the store loads with `fetch` failing the test, and a missing or changed file fails the load with its path.
  - **P2:** two conversions give the same 103 files.
  - **P3:** `git grep` finds no `emailAddress` or `gaiaId` in the store, and a raw token's extra field is dropped.
  - **P4:** material-x's 34 compiled stylesheets, its 213 build outputs and the Storybook theme are byte-identical. tproc passes 97 tests and material-x 427.
  - **P5:** the input and reference checks refuse nine mutations of the committed tables, plus fixture cases. Each refusal names the table, the token and the field.
  - **P10:** all 3,950 tokens give the same set, deprecation, one-hop reference or literal, tree and resolved value as `DB`.
  - **P11:** 217 tokens conflict, in 704 table pairs, each kept from the first table ([list](checks/step-1-conflicts.md)). The estimate was about 223.

  The store is 53.8 MB and 1,956,718 lines, against the estimate of 45.3 MB, and gzips to 1.27 MB. The update report's diff sections are step 2's (P7). `--release` and `--current` are implemented and haven't run yet.

- **Rerun 2026-11-20** by the implementer at the [second field rulings](#field-rulings-from-the-feature-proof), from the 14 tables read at `a182ba6aa` ([transcript](checks/step-1.txt), its last section). All nine proofs hold:
  - **P1, P2 and P4** as before. tproc passes 111 tests and material-x 427.
  - **P3:** no email address or `gaiaId` key in the store, and a raw token with an extra key is refused, naming the key.
  - **P5:** sixteen mutations of the tables are refused, with the table, the token and the key's path, including the seven new witnesses. A child value that isn't its token's is listed in legacy mode.
  - **P10:** all 3,950 tokens read the same as `DB`, against `DB`'s reading regenerated from `a182ba6aa`.
  - **P11:** the same 704 conflicts for 217 tokens, and no unresolved child value.
  - **P12:** read back through the tables, all 982 groups' paths, parents and orders, all 3,950 tokens' groups, and all 129,895 child nodes' indexes and `fieldNames` give the tables' own ids and values.

  The store is now 58.9 MB and 2,134,917 lines, and gzips to 1.42 MB. `storeVersion` stays 1. The exact match closed two gaps in `schema.ts`: a `type` value's `variationAxes`, and its `FILL` and `HEXP` axes, are optional, as upstream gives them; and a resolved `type` holds literals, so it has its own type, `ResolvedTokenType`.

**Step 2 — the first update, to a dated release,** after step 1: P6–P8 as planned, and no copy that another copy doesn't cover ([step 2 rulings](#rulings-for-steps-2-and-3)). Until those rulings, this said _"and no duplicate conflict"_. It doesn't wait for the history rewrite, which the owner has deferred: the update writes only the store, and a rewrite run later rewrites any branch open then with the rest. Until the owner deferred the rewrite, this step read: _"after the history rewrite"_.

**Step 3 — change notification,** weekly, because the owner answered yes to `Q1`: P9 as planned, after step 1, whose manifest it compares. Its details are in the [step 3 rulings](#step-3). Until his answer, this step read: _"only if the owner answers yes to `Q1`"_.

**Steps 2 and 3 done 2026-11-20** by the implementer, on `tproc/tokens-update-1`, at the [rulings for steps 2 and 3](#rulings-for-steps-2-and-3) ([transcript](checks/step-2.txt), [update report](checks/step-2-report.md)).

- **The update:** the store is converted from release `2026-11-19_06-20-01`, database `41.1.12`, with no conflict. 704 copies of 217 tokens are covered.
  - 30 tokens are added, 15 in `md.ref.typeface` and 15 in `md.sys.measurement`. None is removed and no deprecation is added.
  - 104 selected values change for `expressive` and `web`, most from a length literal to an `md.sys.measurement.space*` reference.
  - `storeVersion` is 2. The store is 104 files and 63.3 MB, and gzips to 1.27 MB.
- **material-x's CSS:** one stylesheet of 34 changes. `button/styles/size/main.css.ts` gains `--_icon-label-space: 4px` for `xsmall`, because `md.comp.button.xsmall.icon-label-space` changed from `8dp` to `md.sys.measurement.space50`. It's a spec change, not a break: no token material-x uses was removed or renamed, and every behaviour and spec-contract test passes in the three engines.
- **The proofs:**
  - **P6:** the manifest names one release and one database, which all 14 tables report.
  - **P7:** the report lists `md.comp.button-group.connected.xsmall.between-space`, from a `2dp` length to `md.sys.measurement.space25`.
  - **P8:** material-x passes 427 tests in Chromium, and 1,270 with 1 expected fail in Chromium, Firefox and WebKit. The visual project compares on GitHub's runner only, so the pull request's gate runs it.
  - **P1, P2, P3 and P12** hold as in step 1. P12 covers 3,980 tokens, 983 groups and 143,717 child nodes.
  - **P5:** 21 mutations of the release's tables are refused outside legacy mode, each naming the table, the token and the field. Among them are the rulings' three witnesses, each naming both tables.
  - **The reordered-tables check:** with COLOR read after every component table, all 3,980 tokens are stored the same.
  - **P10** compared the reader with the deleted `DB`, so it doesn't apply. The covered count replaces P11.
- **Step 3:** `.github/workflows/tokens.yml` and `scripts/check-release.ts`.
  - **P9 before merge:** the check gives `changed=false` on the committed manifest, and `changed=true` with its database edited.
  - Against a stub `gh`, the issue step opens one issue when none is open, comments once on an open issue that names another database, and writes nothing to one that names the current database, or when the manifest is unchanged.
  - **Owed after merge,** on the owner's go: the `workflow_dispatch` run of the [step 3 rulings](#step-3).

### Owner questions, amended

- **Q2 is answered:** rewrite the history. [`history-rewrite-plan.md`](history-rewrite-plan.md) has the procedure and its own questions.
- **Q3 still applies to the store.** The store republishes Google's token data without the personal data, as material-web's Apache-2.0 tokens do.
- **Q4 — the generation interface.** (a) Step 1 keeps the CSS layer's surface and adds the pure value-to-CSS function. (b) A new generation interface as well. **Recommended: (a) now.** P4's byte-identical proof needs an unchanged surface, and a redesign is easier to judge on the store, once it exists.

### The owner's answers to Q1, Q3 and Q4

**Recorded on 2026-11-20 by the architect,** on the owner's answers relayed by the coordinator.

- **Step 1 is approved:** _"Шаг 1 - го."_ ("Step 1, go.")
- **`Q1` — yes:** _"Q1 - да"_. Step 3 is a weekly scheduled check.
- **`Q3` — yes:** _"Q3 - да"_. The converted store is committed, in the public repository.
- **`Q4` — (a):** step 1 keeps the CSS layer's surface and adds the pure value-to-CSS function, with no new generation interface.
  - **He first answered the other way** (translated): _"Q4: ой, сорри. Наоборот, лучше сделаем: там же CSS читается прям из таблиц, если не сделаем и удалим старые таблицы, билд сломается"_ ("Q4: oh, sorry. The other way round, let's do it: the CSS is read straight from the tables, so if we don't do it and delete the old tables, the build breaks").
  - **His concern is covered by step 1 under either option.** Today `resolve.ts`, `processToken.ts` and `processTokenSet.ts` import `DB/index.ts`, which reads the tables. Step 1 moves these modules onto the reader, deletes `DB` and the tables in the same change, and keeps the modules' exports, so the build never reads a deleted table ([the reader and the CSS layer](#the-reader-and-the-css-layer), `RD-28` property 8). P4 proves it with byte-identical CSS. `Q4` decided only whether step 1 also adds a new generation interface, option (b).
  - **Once the coordinator explained this,** he chose (a) (translated): _"🤔 А, ну если так, то окей. Я просто не подумал, что мы прям *совсем* новый API делать будем 🤔"_ ("Ah, if that's how it is, then okay. I just didn't think we'd be building an entirely new API").
- **The history rewrite is deferred** (`RD-29`, [its plan](history-rewrite-plan.md#the-owners-answer-2026-11-20)). Step 1's precondition logic is unchanged: step 1 doesn't depend on the rewrite, and the rewrite still needs step 1 on `main` first.

### Rulings for steps 2 and 3

**Ruled 2026-11-20 by the architect,** on four questions and three proposals from the implementer of steps 2 and 3, relayed by the coordinator. The owner approved both steps. The release is `2026-11-19_06-20-01`, and all 14 tables report database `41.1.12` (version `4ae102170fee99b1`, published 2026-11-12). The architect fetched the 14 tables into a scratch directory and read them, and ran `main`'s converter on them in legacy mode.

#### Step 2

The rule for the three keys is the field rulings' rule. The store keeps every field that carries token data and drops system fields, under the owner's _"fields and data stay original"_.

- **`system.navigation` is dropped,** whole, and the drop list names it.
  - In each table it is an object with one key, `guidelinesNodes`, a list of 55 nodes. Each node holds a page with its `title`, `slug`, page id, visibility flags and children, or a group of such pages, and a node id and a `legacyNodeId`.
  - It is the guideline site's page tree, `Home` and `GM3 Expressive` first. It names no token, set or value. It is not token data, as the component catalogue isn't.
- **A context tag group's `description` is kept,** in `context.json`, on 140 group records, 10 per table.
- **A tag's `description` is kept** there too, on 392 tag records, 28 per table.
  - Both are upstream's text about a context, such as _"Sets motion scheme for all springs."_ That is data about the contexts that every value's `contextTags` names, as a set's and a token's `description` are.
  - All 14 tables give each group and tag the same description, so the existing check that context records agree across tables holds with them. The final scan covers them as every other field.
- **`storeVersion` becomes 2.** `context.json` gains a key, so the store's shape changes, and the store is on `main` at version 1. The second field rulings kept 1 only because the store wasn't yet on `main`.
- **The duplicates.** What the converter keeps is a copy that covers every other copy. A conflict is a token for which no copy does.
  - **What a copy covers.** Copy A covers copy B when the two are identical, or when B:
    - has no `contextualReferenceTree`;
    - equals A in every field but `values`;
    - has only `values` entries that each equal a different entry of A's.
  - **The store keeps the covering copy whole,** with its upstream order, whichever table it comes from. A child node's index is into that copy's `values`. Where several copies cover every other, they are identical, and the first in the manifest's order is kept.
  - **Order doesn't count.** At this release, 27 partial copies of 5 tokens hold the same entries as the kept copy in another order. One is `md.sys.color.primary` in the Buttons table, which lists COLOR's ten entries in another order. The store keeps the kept copy's order, which is the one the reader's first-match rule reads.
  - **What still refuses:** a token for which no copy covers every other, naming both tables. That includes two copies with different trees, a partial copy with a value the other copy lacks, and a partial copy whose other fields differ. Sets, context tag groups and display groups still must convert to identical content.
  - **What the architect's probe shows at this release.** `main`'s converter in legacy mode, run on the 14 tables with the three new keys removed, lists 704 token conflicts for 217 tokens, and no conflict of any other kind.
    - Each kept copy has a tree, and none of the 704 other copies has one.
    - In each pair, the fields other than `values` and the tree are equal.
    - 98 other copies have fewer `values`. In 677 copies, the entries come in the kept copy's order, and in 27 they don't. Each one's entries equal different entries of the kept copy's.
    - The kept copy is always from a system table. In 7 pairs both are, COLOR and ELEVATION.

    So at this release every one of the 704 is covered, and no token conflicts.

  - **Why this is inside the owner's decision.** A covered copy holds nothing that the kept copy doesn't, apart from the order in which a component table lists another table's token. That order isn't the token's data: the token's own table gives it, and the reader reads that one. So the store loses no token data. A real disagreement between tables still stops the update.
- **The proofs added to step 2:**
  - **P5's new witnesses,** each refused with both tables and the token:
    - a partial copy with a value entry that the covering copy lacks;
    - a partial copy whose `description` differs;
    - two copies with trees that differ.
  - **The covering copy is kept wherever it comes from:** with the tables' order changed so that a component table comes before COLOR, the token's stored content is unchanged.
  - **The conversion's summary** gives how many copies were covered, and of how many tokens. At this release, that is 704 copies of 217 tokens.
  - **P3, unchanged:** the store holds no email address and no `gaiaId` key, the descriptions included.

#### Step 3

- **What counts as a change:** the database that the site's current release serves, by `versionName` or version id, isn't one that the manifest records. A new release id that serves the same database isn't a change.
  - The manifest of step 1's legacy store records two databases, and neither is `41.1.12`, so a run against it notifies.
  - The issue names the current release id and both databases, so the update can be run against that release.
- **The workflow** runs weekly and on `workflow_dispatch`. It finds the open issue by a label, `tokens-release`, as `safari.yml` finds its own.
  - **It opens the issue** when no issue with the label is open.
  - **It comments on the open one** only when the current database isn't one that the issue already names. A weekly run that finds the same database adds nothing. **Corrected:** the proposal commented every week while the versions differed, which repeats one notice until the update merges.
  - **Writing:** the issue is the workflow's only write, in its own job with `issues: write`. It doesn't fail a build, commit or open a pull request.
- **`tokens-release` isn't a queue label.** [`work-queue.md`](../../.agents/docs/work-queue.md) _Labels_ names it beside `record-baselines` and `safari`, with what the workflow does with it. The issue is the workflow's signal, which the coordinator routes to an update unit. The update's pull request closes it with `Closes #N`.
- **P9 before merge:** the issue step runs against a stub `gh`, in four cases:
  - no open issue opens one;
  - an open issue that names another database gets one comment;
  - an open issue that names the current database gets nothing;
  - an unchanged manifest gets nothing.

  The comparison runs on a manifest whose database is edited, and on the real one.

- **P9 after merge, owed:** a `workflow_dispatch` run is possible only once the workflow is on `main`. With the compared database edited, as on a scratch ref dispatched with `--ref`, a run opens exactly one issue, and a second run adds nothing. It runs on the owner's go, its result goes into `RD-28`, and the coordinator closes the issue it opens.

### References into another design system

**Ruled 2026-11-27 by the architect, as [`RD-69`](../decisions/RD-69.md),** on the owner's answer (a′) to #335's question, relayed by the coordinator. #335's update refused the Progress indicators table, `TOKEN_TABLE.6f51f7ab7775a392`, because 8 deprecated tokens reference `goog.ref.brand-color.*`, which no table of the store carries ([transcript](../component-tables-1/checks/token-tables.txt), refusal 2).

**What the architect read,** in memory from release `2026-11-19_06-20-01`, database `41.1.12`. The probes and their output are in [`foreign-references.txt`](../component-tables-1/checks/foreign-references.txt).

- **The tokens:** `md.comp.{linear,circular}-progress-indicator.four-color.active-indicator.{one,two,three,four}.color`, in the two `[Deprecated]` sets, each with a `deprecationMessage`. No other token of the table reaches another system.
- **Their values:** each has a reference to `md.sys.color.*` tagged `audience: 3p`, and one to `goog.ref.brand-color.{blue,red,yellow,green}` with no tags. That value's keys are `name`, `tokenName` and `state`, and its own id is in Material 3's system, `designSystems/20543ce18892f7d9/`.
- **Their trees:** 56 entries, each tagged `audience: 1p.baseline`, reach the other system. Their 112 nodes in it are `goog.ref.brand-color.*` at depth 1 and `goog.ref.brand-palette.*-500` at depth 2, and each node's value id starts `designSystems/1b063509fc205e38/`. Every other node's value id is in Material 3's system.
- **The other system:** `COLOR.1b063509fc205e38.json` is served at the release, as system _"Google Brand Colors"_, version `v0.01`, with one set, `goog.ref.brand-color`, of 4 literal tokens. Its `ELEVATION`, `TYPOGRAPHY`, `SHAPE`, `MOTION` and `TOKEN_TYPE_UNSPECIFIED` tables have no tokens. No served table carries `goog.ref.brand-palette.*`.
- **The selection:** in tproc's rendered context, each of the 8 tokens has one entry, tagged `audience: 3p`, and it references `md.sys.color.*`.

**The rule** is `RD-69`'s properties. A reference into another system is recognised by the value id of a tree node, and a `values` entry by the node that names its `tokenName`. It is stored as upstream gives it, without a `value` index, and the reference and child-value checks skip it. Every other reference is checked as before.

**The proofs added to step 2:**

- **P5, admitted:** a table whose token references another system's token, in a `values` entry and in a tree node with another system's value id, converts. The store keeps the name, and the node has no `value` index.
- **P5, still refused:** a missing reference whose node has Material 3's value id, and a `values` reference that no node of another system names. Each is refused with `names <token>, not in the store`.
- **The 20th table:** the manifest gains Progress indicators. The update from the same release converts it, the report lists its sets, and material-x's 44 generated stylesheets are byte-identical.
