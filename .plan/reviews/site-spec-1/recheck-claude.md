# The site's `/spec/` (#190, #717, `repo:RD-162`): recheck

**Files were read at:** `6d970355c` (`repo/site-spec-1`, slot `d`, detached, clean), the head of PR #717. **Diff rechecked:** `838fca185...6d970355c`, the remediation of the [feature proof](feature-proof-claude.md) and the architect's amendment at `d28364819`, 11 files. Written by the reviewer on 2026-12-12, on the coordinator's task.

**Governing records:** [`repo:RD-162`](../../decisions/RD-162.md) as amended on 2026-12-12 (property 3's first item, an item under _Why_ and one under _Rejected_); the [plan](../../site-spec-1/site-spec-plan.md)'s amended SP3, new SP17 and their witnesses; the report's section _The remediation of the feature proof_ and [`checks/remediation-runs.txt`](../../site-spec-1/checks/remediation-runs.txt).

**Verdict: each finding is fixed at the head, each has a row or a check that fails without its fix, and nothing regresses.** No new finding. `verify` passes on `6d970355c`.

- **reviewer-1, fixed.** `content.config.ts` imports `defineCollection` from `astro/content/config`, which `astro` 7.4.13 exports. With `packages/site/.astro` and `dist` moved out of the tree, `just lint`, `just typecheck` and `just fmt-check` exit 0. `content.config.ts` as at `838fca185` fails the same lint with CI's error at `11:51`. CI's `static` job passes its lint step on `6d970355c`.
- **reviewer-2, fixed by SP17.** `.table-scroll` at `overflow-x: visible` fails SP17 in Chromium, Firefox and WebKit.
- **reviewer-3, ruled and implemented.** `drawCopy` draws an `<a>` or an `<img>` only when its address, resolved against the page's address, is `http:` or `https:`. With the rule off, SP3's new row and its row _"should draw no element from it but its line break"_ fail in the three engines. A case-sensitive deny-list on the address's text, images left unfiltered, and resolving with no base each fail a row.
- **reviewer-4, fixed.** `specFiles` lists every file under `/spec/`. A route that writes `/spec/x.txt` fails both of SP1's route rows.

## Scope

**Covered.**

- The source and row changes from `838fca185` to `6d970355c`: `astro.config.ts`, `content.config.ts`, `src/spec/markdown.ts`, the fixture copy page, `spec-files`, `spec-page` and `spec-rendering`. Also the amended `RD-162` and plan rows against them.
- **reviewer-1 from a tree without `.astro`,** after `aube install` at the head, with `packages/site/.astro` and `packages/site/dist` moved out and restored afterwards ([readings](checks/recheck.txt)). The CI job `static` on `6d970355c`.
- **Unmutated, Chromium:** the site's whole suite, `Test Files 11 passed (11)`, `Tests 296 passed (296)`, the implementer's count ([readings](checks/recheck.txt)).
- **Mutations:** the two witnesses that the coordinator named, in the three engines, and four in Chromium ([runner](checks/recheck-mutations.sh), [readings](checks/recheck-mutations.txt)).
- **CI:** `verify` run [48907659660](https://github.com/ausginer/material-x/actions/runs/48907659660) on `6d970355c` (§[CI](#ci)).

**Not covered.** Visual rows, which are CI's. No baselines proposal exists, and none is owed: the site has no visual row, and the remediation changes no `packages/material-x` file. Also the feature proof's _Not covered_, which stands.

## The findings

### reviewer-1: the site's lint before Astro syncs

- **The change:** `import { defineCollection } from 'astro/content/config'`, in place of `astro:content` with its `import-x/no-unresolved` exception. `astro`'s `package.json` exports `./content/config`, so the import is public and resolves on any tree. The comment says why, and that `astro:content`'s runtime only adds a refusal of a live collection, which this one isn't.
- **Reading:** with neither `.astro` nor `dist` in `packages/site`, `just lint` exits 0, `just typecheck` exits 0 and writes `.astro`, and `just fmt-check` exits 0. **Witness:** `content.config.ts` as at `838fca185`, with `.astro` removed again, fails `just lint` with `src/content.config.ts:11:51: error typescript(no-unsafe-call)`, exit 1. CI's `static` job on `6d970355c` passes `fmt-check`, `lint`, `typecheck`, `typecheck-declarations` and `m3-spec-check`.
- **The required property holds.**

### reviewer-2: a token table's own scroll container

- **SP17** (`spec-page.node.test.ts`) opens `components/navigation-rail` at 599px. For each table wider than `.spec-article`, it reads that the table's parent holds it alone and is narrower than it. Setting the parent's `scrollLeft` to 40 must read back 40 and move the table's first cell 40px, and the document's `scrollWidth` must equal its `clientWidth`. At least one table must be that wide. The row is what the plan's SP17 states.
- **Witness, in the three engines:** `.table-scroll` at `overflow-x: visible` fails SP17 in Chromium, Firefox and WebKit, `Tests 3 failed | 114 skipped`.
- **The required property holds.**

### reviewer-3: the copy's addresses

- **The rule** (`src/spec/markdown.ts`): `isWebAddress` resolves the address with `URL.parse` against `spec/<address>/` under the site's root, `new URL(base, site)` from `astro.config.ts`'s own `site` and `base`. It returns true for `http:` and `https:` only. `drawCopy` replaces a link that fails by its children and an image that fails by its alt text. The rule is in the hast, so a reference link and an autolink are covered too.
- **SP3's new row** reads the fixture copy page. Its seven addresses, in the plan's letter cases and a tab, show as text. No element with an `href` or a `src` has a scheme other than `http:` or `https:` once resolved against the page. The `https:` link and image remain.
- **Mutations** ([readings](checks/recheck-mutations.txt)):

  | Mutation | Engines | Failed rows |
  | --- | --- | --- |
  | the rule off (`isWebAddress` always true), the coordinator's witness | Chromium, Firefox, WebKit | SP3's address row and _"draw no element from it but its line break"_, in each: 6 |
  | a case-sensitive deny-list of `javascript:`, `vbscript:` and `data:` on the address's text | Chromium | the same two rows |
  | images left unfiltered | Chromium | SP3's address row |
  | resolved with no base | Chromium | SP4's _"lead each link between pages to a rendered page and an id on it"_: relative links are no longer drawn |

  The three Chromium mutations change only what the build writes, which the rows read with parse5. The engine projects run the same code on it, so Chromium is enough for them, as the feature proof read such rows.

- **The amended property holds.** The page draws a link or an image only at an `http:` or `https:` address, resolved as the URL standard resolves it.

### reviewer-4: SP1's files

- **`specFiles`** reads `/spec/` recursively with file types, and keeps every entry that isn't a directory.
- **Witness, Chromium:** `src/pages/spec/x.txt.ts`, which writes `/spec/x.txt`, fails SP1's two route rows, for the site and for the fixture copy. The row reads the build's files, so the engine doesn't matter.
- **The required property holds.**

## Regressions

- **The site's whole suite passes in Chromium,** 296 rows. The rows that read every rendered page's links and images (SP4, SP6) pass with the new rule, so it removes no link or image of the real copy. The feature proof counted the copy's 373 addresses with a scheme, all `http:` or `https:`.
- **The rule's links:** the mdast rewrite of `X.md` links runs before the hast rule and gives relative addresses, which resolve to `https:` against the page. The tab links and token buttons that `drawCopy` adds are `https:` or have no address.
- **CI's `firefox` and `webkit`** pass every site row file on the head, with SP17's row and SP3's new row in them (§[CI](#ci)). That is the unmutated pass in Firefox and WebKit that this recheck reads.

## CI

Run [48907659660](https://github.com/ausginer/material-x/actions/runs/48907659660) on `6d970355c`, event `pull_request`: **success**, with the `verify` check passing.

- Passed: `scope`, `static`, `system-deps` (3), `chromium`, `firefox`, `webkit`, `docs` and `measurements`. Skipped: `records` and `deploy`.
- **`static`** passes `fmt-check`, `lint`, `typecheck`, `typecheck-declarations` and `m3-spec-check` (reviewer-1).
- **`chromium`:** 353 files passed; 12371 tests passed and 28 skipped. **`firefox`:** 248 files passed and 1 skipped; 9682 passed, 1 expected fail and 415 skipped. **`webkit`:** 247 files passed and 2 skipped; 9430 passed, 3 expected fails and 665 skipped.
- In each of the three jobs, the site's row files pass: `spec-page` (39 tests, with SP17), `spec-rendering` (16, with SP3's new row), `spec-files` (12), `snapshot` (63), `snapshot-fixture` (34), `chrome` (76), `search` (12), `scheme` (7) and `output` (2).

## Next

- Nothing is owed by the implementer or the architect for the feature proof's findings. `verify` passes on `6d970355c`. This record's commit changes records only.
- The feature proof's note on the GitHub button stands as the instrument's limit it describes, and the report's _Issues_ still name #190's description, which is the coordinator's.
