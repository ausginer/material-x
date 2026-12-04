# npm packs, and LICENSE is a file — recheck of #504

**Files were read at:** `4a8fc4657` (`repo/npm-pack-1`, checked out detached, clean), pull request #504. **Diff rechecked:** from `d7fc292e2`, the [feature proof](feature-proof-claude.md), to `4a8fc4657`:

- `6d37f7241`: `packages/material-x/Justfile`, `.github/workflows/release.yml`, and the implementer's report and its new witness [`publint.txt`](../../npm-pack-1/checks/publint.txt);
- `4a8fc4657`: the architect's dated clarification of [`repo:RD-100`](../../decisions/RD-100.md) property 2.

**Governing records:** RD-100 as clarified at `4a8fc4657`, and the feature proof's reviewer-1 and reviewer-2. The architect ruled reviewer-1 inside property 2's _"every pack … that is checked or published"_.

**Lens:** recheck. It covers what the remediation changed and nothing else, and nothing is repaired.

**Verdict: accepted. Both findings are resolved. The publint witness passes, and the recipe mutated back to aube is caught on an input that tells the packers apart. The clarification settles reviewer-1's reading of RD-100 property 2. No new finding. `verify` passed on this head, with all its jobs green.**

## Scope

**Covered:**

- Both findings' remediation.
- The clarification, read against `documentation.md` §6.
- The publint witness, run by me.
- One mutation, with an input that tells npm's pack from aube's, and the same mutation without that input.
- A search for any pack site left over.
- `verify` on the head.

**Not covered:** everything that the feature proof covered and that `6d37f7241` and `4a8fc4657` don't change. Its readings stand.

Transcript: [`checks/recheck.txt`](checks/recheck.txt).

## The findings, rechecked

| Finding | Reading at `4a8fc4657` |
| --- | --- |
| reviewer-1: material-x's `publint` packs with aube, and its comment says false things | **Resolved.** `Justfile:45` runs `npm pack --ignore-scripts --pack-destination …`. The comment says that the tarball is _"the pack a release checks and publishes (`repo:RD-100` property 2)"_, and it no longer cites RD-16 or RF-55. RD-100 property 2's _The pack_ now names `prepare`, `just release-check` and material-x's `just publint` as the packs that the repository runs. The witness passes: npm packs 332 files and publint reports _"All good!"_. Outside `.plan` and Markdown, `git grep` finds three pack sites, all npm, and no other. |
| reviewer-2: `release.yml:136` isn't wrapped, and it cites RD-100 for npm's JSON | **Resolved.** Lines 134 to 138 are 55 to 78 columns. `repo:RD-100` property 2 now follows _"npm packs, with no lifecycle script"_, and the bare filename is stated without a citation. |

## The mutation

The packers differ only on braces in `files` and on symbolic links, and material-x uses neither. So the mutation needs an input that tells them apart. A throwaway `files` replaced `"button"` with `"button/*.{js,ts,map}"` and `"button/styles"`, and npm still packs the unedited 332 files.

- **Unmutated, npm (B2):** 332 files, _"All good!"_, exit 0.
- **M3, the recipe packing with aube again:** exit 1, with 12 publint errors such as _"pkg.exports["./button/button.js"].types is ./button/button.d.ts but the file does not exist"_. Caught.
- **M2, aube with the unedited `files`:** _"All good!"_. It survives, and is equivalent today, because the two packers give material-x the same 332 files (the feature proof's P3).

A first try, `"{button,button-group}"` as one entry naming the two directories (B1), didn't tell the packers apart. npm packs 239 files, without the two directories' contents, and publint reports 16 missing export files under npm too. Braces that name directories don't select their contents under npm either, so M3 uses braces over files. This is a reading and not a finding: RD-100 claims brace expansion in file patterns, and B2 shows it.

## RD-100's clarification

The _Clarified 2026-12-04_ paragraph is dated and names the finding that prompted it. It quotes the bullet's former text, which matches the text at `f9ac6a663`, so nothing that the record said is lost (`documentation.md` §6, _append-only_). The new text adds the third site, and it puts _"wherever it runs"_ before the list, so the list reads as the packs that the repository runs and not as the whole scope. That settles the reading that reviewer-1 asked about.

Whether the edit is non-substantive is the architect's call, and it is consistent with the rule in its own text: the recipe was already a pack that is checked. The status sentence, _"Property 2's pack and `LICENSE` files are implemented by #504"_, stays true, because #504 now carries the publint pack.

## Engines and `verify`

The remediation changes a Justfile recipe, a workflow comment and a decision record. It changes no browser source and no test, so no row or mutation applies to Chromium, Firefox or WebKit. M2 and M3 were run once, under Node and npm.

`verify` run [47337198145](https://github.com/ausginer/material-x/actions/runs/47337198145) on `4a8fc4657` passed. `scope`, `static`, `docs`, `measurements`, the three `system-deps` jobs, `chromium`, `firefox` and `webkit` all succeeded. `records` and `deploy` were skipped. It is the first `verify` to complete on this branch since the feature proof: the runs on `2523ab619`, `f9ac6a663` and `6d37f7241` were cancelled when newer commits were pushed. So it also gives the feature proof's pending browser jobs their result.

No new finding.
