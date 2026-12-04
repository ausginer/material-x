# PR #380, `RD-78`'s host defaults and `preflight-restore.css`: feature proof

**Files were read at:** `eaece627b`, the head of `material-x/divider-2` and of PR #380, in slot h. **Diff reviewed:** `6442389a1..eaece627b`, the implementation and its records, and the plan's commits before it for the contract. `main` was read at `dd43766a3` for the merge that CI tests. Slot h was used for runs only: each mutation was reverted with `git checkout`, and `git status` is clean.

**Governing record:** [`RD-78`](../../decisions/RD-78.md), with the owner's answers to Q1 (b), Q2 (a) and Q3 (a). The [plan](../../host-defaults-1/host-defaults-plan.md)'s rows D1–D6, C1–C6 and R1–R4, their witnesses and its work items 1–9. The implementer's [report](../../host-defaults-1/host-defaults-report.md), [`witnesses.txt`](../../host-defaults-1/checks/witnesses.txt) and [`mutate.py`](../../host-defaults-1/probes/mutate.py).

**Lens:** feature proof. Every claim comes from my own reading or from a run I made.

**Verdict: not accepted.** `verify` fails on the head ([run 46486069878](https://github.com/ausginer/material-x/actions/runs/46486069878), [reading](checks/ci.txt)).

- **On the merge that CI tests, the restore file is missing two tags,** and R1 fails (`reviewer-1`, Tier A). `main` added `mx-select` and `mx-option` in #362 after this branch left it.
- **On the branch itself, the implementation meets `RD-78` properties 1–6 and the plan's work list:**
  - Each row with a witness in the plan fails under its witness in Chromium, Firefox and WebKit, except D4. The results agree in all three engines.
  - The published file, its `exports` entry and the README are as the contract says.
  - No baseline changes.
  - CI's `firefox` and `webkit` jobs pass the affected files.

The four findings:

- `reviewer-1` (A), the implementer's: the tag list on the merge result.
- `reviewer-2` (B), the architect's: D4 can't fail.
- `reviewer-3` (B), the architect's: no row reads the file's `::before` selector, though R1's title says it does. `main`'s `mx-option` draws a `:host::before`, so after the merge the selector has an effect that nothing checks.
- `reviewer-4` (C): an omission in the implementer's report.

## Scope

- **Read:**
  - The diff of every source, test, packaging and documentation file.
  - `RD-78`, the plan and the report.
  - `.scripts/package-files.ts` in full, its `clean` included.
  - The tags that each runtime entry of `files.json` defines, on the branch and on `main`.
  - Every host pseudo-element rule in `src/`, on the branch and on `main`.
  - `main`'s `!important` declarations.
  - The PR's title and its `Closes #369`.
- **Ran:**
  - **Build and pack:** `nx run-many -t build` for material-x. `git status` stayed clean, so tsdown writes the `exports` that `package.json` commits. Then `just publint` and `aube pack` ([package](checks/package.txt)).
  - **Unmutated, in Chromium:** the affected files ([run](checks/unmutated-chromium.txt)). These are `divider.browser`, `divider.spec`, `card.browser`, `card.spec`, `preflight-restore.browser` and `preflight-restore.node`.
  - **The implementer's `mutate.py`, unchanged,** for each browser witness, one engine at a time:
    - [Chromium](checks/mutations-chromium.txt), [Firefox](checks/mutations-firefox.txt) and [WebKit](checks/mutations-webkit.txt).
    - The engine came from `MX_TEST_ENGINES`. The script's printed label always says `chromium`, so I confirmed the engine by the project labels of a verbose run (`browser/firefox (firefox)`, `browser/webkit (webkit)`).
    - R1's two mutations ran in [Node](checks/mutations-node.txt).
  - **My own mutation**, which removes the file's `::before` selector ([run](checks/mutation-no-before.txt)).
  - **CI:**
    - The baselines run [46486034333](https://github.com/ausginer/material-x/actions/runs/46486034333) on `ce7a4be30`.
    - `verify` on the head ([reading](checks/ci.txt)).
- **Not run:**
  - **Visual rows:** they stay CI's.
  - **The restore's cascade itself:** the plan says it needs no feature proof, because `restore.txt` and `revert-layer.txt` read it in the three engines.
  - **The size gate:** CI's `measurements` job passed.
  - **The list's three `!important` declarations:** they are #373's.
  - **`mx-select` and `mx-option` under a reset with the restore:** they aren't on this branch, and no row is owed for them.

## Rows and witnesses

| Witness (plan) | Rows that fail: Chromium · Firefox · WebKit | Implementer's record |
| --- | --- | --- |
| D1, `!important` back on the inset padding | `start`, `middle` · same · same | same |
| D2, `box-sizing: content-box !important` back | D2 · same · same | same |
| D3, D4, D6, `mx-divider` removed from the file | D3 `start`, `middle` in both placements, D6 full-width and `start` (6) · same · same. **D4 and D6 `middle` pass** | same |
| D5, `!important` back on the card's `::slotted` margin | D5 · same · same | same |
| C1, `!important` back on the card's padding | C1 × 3 variants · same · same | same |
| C2, C3, `mx-card` removed from the file | C2 × 3, C3 (4) · same · same | same |
| C4, C5, C6, `!important` back on `outline-offset`, `outline`, `box-sizing` | each alone · same · same | same |
| R1, `mx-slider` removed; `mx-nothing` added | R1 each time (Node) | same |
| R2, the `::after` selector removed | R2 · same · same | same |
| R3, `:where()` replaced by the plain tag list | R3 and R4 · same · same | same |

- **Which mutations I repeated in the three engines:** each browser witness above. Each one removes the mechanism of a required property: an `!important`, a tag in the file, the `::after` selector, or `:where()`. Each of them rests on the cascade's layers, origins or specificity, which engines implement separately. D4's and D6 `middle`'s survivals are in that set. R1's are engine-independent and ran in Node.
- **What I read from the implementer's record:** nothing beyond the above. My runs reproduce [`witnesses.txt`](../../host-defaults-1/checks/witnesses.txt) exactly.
- **No mutation is caught in one engine and not in another.** WebKit skips one divider row, the forced-colors row (`describe.skipIf(server.browser === 'webkit')`), mutated or not.

**D6 proves its property.** The property is that, with the restore, the card's `::slotted` margin and the divider's padding both apply to the divider's element. The full-width and `start` rows fail without the restore, in each engine.

The `middle` row survives only the removal of both. Without the restore, the reset zeroes the margin and the padding, and the line then runs from the card's content edges. A `middle` line also starts 16px from each card edge, so the two read the same.

A restore of one property without the other would make the `middle` row fail. With the restore, the margin puts the divider's box at the card's edges, and with the padding zeroed the line spans them. With the padding and no margin, the line starts 32px in. The file's one declaration, `all`, restores both together, so the other two rows witness the same mechanism. The coincidence is the implementer's to note, and they noted it.

## Packaging

- **`exports`:** `./preflight-restore.css` maps to `./preflight-restore.css`. `packageFilesToCustomExports` returns the module entries first, then the assets and `package.json`. A build writes back exactly the committed `package.json`. The new parameter defaults to `[]`, so other packages' exports are unchanged.
- **`files`** names `preflight-restore.css`. `publint` reports _All good!_ on the tarball that `aube pack` writes. The tarball holds `package/preflight-restore.css`, byte-identical to the source ([package](checks/package.txt)).
- **`.gitignore`:** the negation `!/packages/material-x/preflight-restore.css` follows the blanket `*.css` rule, and the file is tracked.
- **`clean`:** it names entry directories, entry files and the `extras` only, so it doesn't remove the stylesheet.
- **The rows read the published file,** through `../preflight-restore.css?raw` in `tests/browser.ts`, not a copy.

## R1 and the tag list

**On the branch,** the file names 23 tags in each of its three `:where()` lists. `src/` defines 23 tags, each with `customElements.define('mx-…'` in the module of a runtime entry, and no tag is defined anywhere else. R1 reads each entry's module and compares the sorted lists. It fails with a tag removed and with a tag added.

**R1 does its job on the merge result:** it catches the two tags that `main` added (`reviewer-1`). For what it doesn't read, see `reviewer-3`.

## Documentation

- **README:** _Page styles and resets_ sits after _Usage Notes_ and matches the plan's Q2 draft word for word, with `preflight-restore.css`. I checked this with a diff of the extracted blocks.
- **`divider.ts`, `divider.mdx`, `card.ts` and `card.mdx`:** they carry work items 2–4's sentences. The placements the report explains are acceptable:
  - the padding sentence in `divider.ts` ends the no-margin paragraph;
  - `card.mdx` has no padding sentence to replace.
- **The stylesheet comments** are as work items 1 and 4 say.
- **The search for item 4** finds what the report lists, and one more hit (`reviewer-4`).

## Baselines

The `record-baselines` run on `ce7a4be30` recorded the visual project, 8 files and 34 rows, all passing. Its `propose` step ended at the empty file list, the branch where the workflow writes _"Every baseline matches on the runner … Nothing was pushed or opened."_ `eaece627b` changes only records, so no visual baseline changes for this unit.

## Findings

### reviewer-1 — Tier A — On the merge with `main`, the restore file omits `mx-select` and `mx-option`, and `verify` fails

- **Where:** `packages/material-x/preflight-restore.css:18-93`, all three tag lists.
- **Contract:** `RD-78` property 3 says the `<tags>` are exactly the tags that the package's runtime entries (`files.json`) define, and R1 keeps the list in step.
- **Observed:**
  - `verify` run 46486069878 tests `refs/pull/380/merge`, `01fec0d61`, whose parents are `main` at `dd43766a3` and `eaece627b`.
  - Its `chromium` job fails R1, `tests/preflight-restore.node.test.ts:45`: the expected lists have `mx-option` and `mx-select`, and the file has neither ([reading](checks/ci.txt)).
  - On `main`, `files.json` lists `select/option` and `select/select`, which define `mx-option` (`src/select/option.ts:108`) and `mx-select` (`src/select/select.ts:547`). #362 brought them in after this branch left `main`. The merge has no conflict, so nothing on the branch shows the gap.
  - The `firefox` and `webkit` jobs pass, with the affected files passing in each. The `chromium` job is the one that runs the `node` project.
- **Consequence:** if the PR merges as it stands, the published file leaves `mx-select` and `mx-option` under a page's reset. A Tailwind page that imports the restore as the README says still gets a select and options with the reset's margin, padding, border and box-sizing. That includes `mx-select`'s `:host::after` and `mx-option`'s `:host::before`.
- **Required property:** on the merge result, the file names exactly the tags that the runtime entries define, and `verify` passes on the head.
- **Routed to the implementer:** bringing `main` into the branch is mechanical, without a rewrite, and so is the list. It needs no decision.

### reviewer-2 — Tier B — D4 has no failing witness, and under any usual reset it reads the same without the restore

- **Where:** `packages/material-x/tests/divider/divider.spec.browser.test.ts:260`, and the plan's row D4, `.plan/host-defaults-1/host-defaults-plan.md:29`.
- **Contract:** D4 is _"With the restore, the line's thickness is the token's"_. Its witness is _"The same"_ as D3: it should fail with `mx-divider` removed from the file.
- **Observed:** with `mx-divider` removed, D4 passes in Chromium, Firefox and WebKit.
  - The row's reset sets `margin`, `padding` and `border` only. The line's thickness is the host's `block-size`, which the reset doesn't reach, so the thickness is the token's with or without the restore.
  - Tailwind's preflight doesn't reach `block-size` on `*` either. It sets `height` only on `img`, `video` and `hr`.
- **Why it matters:** the row's title promises that the restore keeps the thickness. It proves only that this reset never touched it, and no mutation of the package's file can make it fail. As written, the plan's witness can't be met.
- **Required property:** each row with a witness fails under that witness. Otherwise the plan says why it has none, as R4 does.
- **Routed to the architect:** the plan's row and witness are the architect's. The choices include a reset that reaches the thickness, no witness with a reason, or no row.

### reviewer-3 — Tier B — No row reads the file's `::before` selector, and R1's title says it does

- **Where:** `packages/material-x/tests/preflight-restore.node.test.ts:42-45`, and `packages/material-x/preflight-restore.css:67`.
- **Contract:** `RD-78` property 3 makes the rule's selectors `:where(<tags>)`, `:where(<tags>)::before` and `:where(<tags>)::after`. Its `::before` and `::after` sub-bullet adds that _"Tailwind's preflight includes both pseudo-elements."_ R1's title is _"…define, for the element, ::before and ::after"_.
- **Observed:** with the second selector's `::before` removed, R1 and every row of `preflight-restore.browser`, `divider.spec` and `card.spec` pass ([run](checks/mutation-no-before.txt), Chromium).
  - R1 compares the three `:where()` tag lists. It doesn't read which pseudo-element follows each list, so three lists of the same tags pass whatever their suffixes.
  - On the branch, no component has a `:host::before` rule. The only host pseudo-element rule is `mx-checkbox`'s `:host::after`, so no browser row can observe the selector.
  - On `main`, `mx-option` draws its state layer as `:host::before` (`src/select/styles/option/main.styles.css:28`, and its `:hover`, `:state(active)` and `:active` variants).
- **Consequence:** none for a consumer on the branch alone. After the merge and `reviewer-1`, an edit that drops or changes the `::before` selector would leave `mx-option`'s state layer under the reset. It would pass every check, while R1's title says the selector is checked.
- **Required property:** R1's title doesn't claim more than R1 reads. Whether a row reads the `::before` selector, which the contract names, is decided.
- **Routed to the architect:** whether `::before` is owed a row, such as one for `mx-option`'s state layer, or a check in R1, is the contract's question. R1's title is the implementer's once that is settled.

### reviewer-4 — Tier C — The report's list of remaining search hits omits one

- **Where:** `.plan/host-defaults-1/host-defaults-report.md:56`.
- **Contract:** work item 4 says to search `src/` for _"doesn't apply"_, _"universal reset"_ and _"`!important`"_, and to report each remaining hit that the list doesn't name.
- **Observed:** `src/list/styles/item/static-box.styles.css:28` says _"because a page rule such as a universal reset beats `:host` and none reaches the shadow tree"_. It isn't in the report's list.
- **The comment itself is right.** It is `RF-68`'s structure, which `RD-78` property 1 keeps by name. Only the record is incomplete.
- **Required property:** the report lists every remaining hit.

## Mutations

- **Repeated in the three engines:**
  - D1, D2, D3/D4/D6, D5, C1, C2/C3, C4, C5, C6, R2 and R3, with `mutate.py` unchanged.
  - The survivals, D4 and D6 `middle`, are among them.
- **Run in Node only:** R1's two mutations.
- **The reviewer's own, run in Chromium only:** removing `::before`. Its question is whether any check reads the selector. That doesn't depend on the engine, because no component on the branch draws a `::before` on its host.
- **Read from the implementer's record:** none.

## Recheck

Once `reviewer-1` is repaired, a recheck reads:

- `verify` on the new head;
- R1 on the merged tags;
- the `::before` question, if the architect has answered it.
