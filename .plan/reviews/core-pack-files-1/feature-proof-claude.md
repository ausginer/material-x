# PR #815, the files that core publishes (#499): feature proof

**Files were read at:** `7f193c86a788b818c08cf9606875e511a634cc1f`, the head of `core/pack-files-2` and of PR #815, in slot g, clean and equal to `origin`. **Change reviewed:** `3b6e73927..7f193c86a`.

**Governing records:** #499 r3, read with `.scripts/finding.ts`; [`repo:RD-100`](../../decisions/RD-100.md) property 2, whose file is the same at the head as at `e148763e1`.

**Lens:** feature proof.

**Verdict: accepted at `7f193c86a`. #499 r3 is met, and the review found no defect.**

## The properties

| #499 r3 | Reading | Result |
| --- | --- | --- |
| Property 1, the tarball holds the files that core publishes | The release check lists no `pack-files` problem. The pack has the `.js`, `.js.map` and `.d.ts` of each of the 32 modules that `exports` names, `package.json`, `README.md` and `LICENSE` | Holds |
| Property 2, it holds no other file | The release check lists no `pack-excluded` problem. The pack has those 99 files and nothing else | Holds |
| Property 3, `files` lists `CHANGELOG.md` | The pack lists a scratch `CHANGELOG.md`, and doesn't without the entry | Holds |
| The shape of `files`, Q1 (a) | One brace entry for the top level and one each for `controllers/`, `traits/` and `utils/`, and `CHANGELOG.md` | Holds |

**The tree.** Every built file of `packages/core` was removed first, and what was left, `node_modules/` apart, was exactly the tracked files. The release check then built core. The [readings](checks/pack.txt) have the commands and the output, and the implementer's [record](../../core-pack-files-1/checks/witnesses.txt) lists the same 99 files.

**Nothing else of the package changes.** Without `files`, the manifest is the one on `main`, key for key, and no other file under `packages/` changes.

**The release check exits 1** for the missing `CHANGELOG.md` and for `repository`'s URL and directory, which aren't this finding's. With a scratch changelog and a `repository`, it exits 0, so nothing else refuses the tarball.

## The limit that the finding names

The entries match by extension, so a built file that a removed module left in the tree is packed too: a scratch `emitter.js` was. #499 r3 records this, and the description of #815 says it. It isn't a finding.

## Scope

- **Read:** the whole diff; #499 r3 and its amendments; `.scripts/release-check.ts`'s pack checks; the description of #815.
- **Ran, in slot g:** the witnesses of the three properties and the controls below.
- **From CI:** `verify` passes on the head, run [50007973287](https://github.com/ausginer/material-x/actions/runs/50007973287), with `chromium`, `firefox` and `webkit`.
- **Mutations:** the manifest without `files`, and without each of its five entries in turn. Each makes a witness fail. They change what npm packs and reach no engine, so none was repeated in the three engines. The implementer's record has no mutation.
- **Test files:** the unit adds and changes none, and changes no source, so no file was run locally in an engine.
- **Not covered:** the release workflow itself, and a publish to the registry.
- **Baselines:** none is owed, because the change draws nothing.
