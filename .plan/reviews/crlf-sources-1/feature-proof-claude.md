# #1012 (Closes #1011): feature proof

**Files read at `3f4dca833`** (`3f4dca8338a884b407306bff941fd75a82ff95f0`), the head of `repo/crlf-sources-1` and of #1012, in slot j. The repair is `db5c29d02`, and its parent is `866837044`.

Written by the reviewer on 2026-12-23, on the coordinator's task.

**Governing record:** finding #1011 r0, its two required properties and their witnesses.

**Verdict: no blocking finding. #1012 is accepted at `3f4dca833`, on the condition that `verify` run [51316009158](https://github.com/ausginer/material-x/actions/runs/51316009158) passes on it.** The run was queued when this was written. Both properties hold on Linux. One finding, reviewer-1, is tier C and doesn't block.

## Scope

- **Read:** `.gitattributes`, the report's section on the repair, `checks/repair.txt` and its probe.
- **Ran:** my own [script](probes/review.sh.txt) and [a second one](probes/more.sh.txt), in full clones in a scratch directory, with these [readings](checks/review.txt). The setting came from a user's configuration file, as a developer's does, and not from `git clone -c`. The saved copy of the second script stops when a `cd` fails, which was added after its run.
- **Not covered:** the reading of the three build plugins, which #1011 doesn't ask for. **Nothing ran on Windows.** The Windows unit (`repo:RD-231`) reads that later.
- **Engines and baselines:** the unit changes no source, no test and nothing drawn, so no row, no engine run and no baselines proposal is owed.

## The two properties

Each file's bytes on disk were hashed without git's filters and compared with its committed blob. That covers 11622 regular files at the head and 11620 at the parent.

| Clone | Files that aren't their blob | `i/lf` with `w/crlf` | `git status` | `entry.sh` | Token store | `oxfmt` on `core/src` |
| --- | --- | --- | --- | --- | --- | --- |
| Parent, no setting | 0 | 0 | clean | prints | loads | passes |
| Head, no setting | 0 | 0 | clean | prints | loads | passes |
| Parent, `autocrlf=true` | 11127 | 11127 | clean | fails | fails | 31 files fail |
| Head, `autocrlf=true` | 0 | 0 | clean | prints | loads | passes |

- **Property 1 holds.** The head's clone with the setting is the same as its clone without it, file for file. The same holds with `core.eol=crlf`.
- **Property 2 holds.** Without the setting, the checkouts of the parent and the head differ only in `.gitattributes` and in the three record files that `3f4dca833` adds or changes.

## The `-text` pattern

**It takes in what it should and nothing else.** The files with `text` unset are exactly the 3946 tracked files under a `checks/` directory of a `.plan/` record, at the root and in packages. Paths that only look alike, such as `packages/x/src/checks/a`, `.plan/u/checks.txt` and `.plan/u/mychecks/a`, keep `text=auto`.

- The pattern is the one that had `-whitespace` before. It also holds scripts, JSON and Markdown that a record saves there, so git converts no CRLF in those either.
- The rule is needed: three saved transcripts have mixed line ends, and without `-text` a renormalization rewrites them.

## `git add --renormalize .`

**It changes one tracked file,** `packages/site/fonts/LICENSE-roboto-flex.txt`, with and without the setting. That is reviewer-1. The 483 files that are binary for git stay as they are, and no file with an image, font or archive extension is text for git.

## Mutations

| Mutation | Result |
| --- | --- |
| The whole rule removed (the parent) | Property 1 fails: 11127 files |
| `eol=lf` removed, `autocrlf=true` | Property 1 fails: 7324 files |
| `-text` removed, then renormalized | The three transcripts with mixed line ends change |

Git runs these and no browser does, so each ran once. None is read from the implementer's record.

## Finding

### reviewer-1 — tier C: one tracked text file is committed with CRLF, against the new rule

- **Current behavior.** `packages/site/fonts/LICENSE-roboto-flex.txt` is committed with CRLF on each of its 93 lines, since `340be317`. Its attributes are now `text=auto eol=lf`. It has CRLF on disk in every clone, and `git add --renormalize .` stages the whole file as changed.
- **Why it is a problem.** The comment in `.gitattributes` says that a text file has LF on disk whatever the settings say, and for this file it isn't so. An unrelated change that renormalizes the tree picks up a rewrite of a licence text. The unit's record doesn't name the file.
- **Why it doesn't block.** Property 1 is about files committed with LF, and property 2 asks for the parent's bytes, which the file has. `git status` is clean, and a plain `git add` after an edit keeps its CRLF. The site copies the file as it is, and its row compares only the file names.
- **Evidence.** `git ls-files --eol packages/site/fonts` gives `i/crlf w/crlf` for it alone. In the readings it is under _git add --renormalize_, and not under _committed with CRLF or mixed_, because the script lists those after it staged the renormalized file.
- **Required property.** The file's committed line ends and its attributes agree, so that a renormalization of the tree changes nothing.

## A clone from before the repair

The record says that such a clone keeps its line ends, and it does: a clone of the parent with `autocrlf=true`, updated to the head, still has 11125 files with CRLF, `git status` is clean and `entry.sh` still fails. In that clone, `git rm -rq --cached . && git reset -q --hard` gave every file LF. It discards uncommitted changes. #1011 leaves this case out, so it isn't a finding.
