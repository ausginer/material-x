# The build plugins with CRLF sources

A reading by the architect on `repo/crlf-sources-1`, at `be900149d`, on Linux, 2026-12-23. It answers the question that the plan of the Windows unit left open: `.plan/windows-plugins-1/windows-plugins-plan.md`, on `repo/windows-plugins-1` at `3d829ba41`.

## Outcome

- **`@ydinjs/vite-traits-plugin`, `@ydinjs/vite-custom-element-assets` and `@ydinjs/macros` read sources with CRLF line ends correctly.** Nothing is to be repaired in them, and the unit for #976, #977, #978, #979 and #995 gets no work from this reading.
- **The repository itself doesn't work in a clone in which git converts line ends.** That is #1011. Its repair is in `.gitattributes` and in none of the three packages, and Linux proves it, so it is a unit of its own and not part of the Windows unit.

## The repair of #1011

At `db5c29d02`, [`.gitattributes`](../../.gitattributes) gives every file `text=auto eol=lf`, and the transcripts under a record's `checks/` have `-text`. [`repair.sh`](probes/repair.sh.txt) compares clones of that commit and of its parent, on Linux, and gives [these readings](checks/repair.txt).

- **With `core.autocrlf = true`,** no file that is committed with LF has CRLF on disk, `entry.sh` prints the entry, tproc's token store loads, and `oxfmt --check packages/core/src` passes. At the parent each of the four fails. Every file, the 483 that are binary for git included, has the bytes that it has in a clone without the setting.
- **Without the setting,** `.gitattributes` is the only file that differs from the parent's checkout, and `git status` shows nothing changed, also after git reads each file again.
- **One text file outside `checks/` was committed with CRLF,** `packages/site/fonts/LICENSE-roboto-flex.txt`, so at `db5c29d02` it had CRLF on disk against the rule, and `git add --renormalize .` rewrote it. A later commit gives it LF and changes nothing else in it. Nothing in the repository compares its bytes. After that commit, a renormalization [changes no file](checks/renormalize.txt), and this licence is the one file besides `.gitattributes` whose bytes the repair changes.
- **A new file with CRLF gets LF when it is added,** on every machine. `-text` keeps a new transcript as it was captured, which `.gitattributes` promises.

A clone from before the repair keeps the line ends that it has until git writes its files again.

## What was compared

[`plugins.sh`](probes/plugins.sh.txt) makes two clones, one with `core.autocrlf = true`, and gives [these readings](checks/plugins.txt). tproc's token store stays LF in both, because of #1011.

| Reading | Result with CRLF |
| --- | --- |
| The build of `core`, `tproc`, `material-x` and the three plugins, 842 files | Every `.js`, `.d.ts` and `.css` file has the same text. 18 source maps have other mappings, and `custom-elements.json` differs |
| The three packages' tests, with each file that they write in CRLF | 697 of 707 rows pass. The other 10 compare with a text or an offset that the test computes from its LF text |
| 1340 calls of the plugins' functions that the tests make, each made again with CRLF | The same errors at the same places, the same warnings, and the same place for each character of the output. The text is the same but for the macros' empty line, below |
| 9 errors and 5 modules, through `rolldown`, Vite's build and its dev server, with all files in CRLF, or only the entry, or all but the entry | The same message, line, column and code frame for each error. The offset counts each `\r` before it, as the file has them. The output is the same but for the template, below |

## The differences, and why none is a finding

- **Source maps:** 401 mappings are only in the CRLF build, each at the end of a line of the source, and 7 are one column further, at the `\r` that ends the same line. Each names the right line. They come from text that an edit writes at a line's end, and from a chain of calls that is broken before its `.`.
- **Macros:** where the expansion removes an import, it removes the `\n` after it and not a `\r\n`, so an empty line stays (`removeImports` in `packages/macros/src/expand.ts`). The source map counts it. A build prints the module again without it, and so does the dev server for a TypeScript module.
- **Templates:** a line break inside `<pre>`, inside `<textarea>` or in a quoted attribute reaches `innerHTML` as `\r\n`. Chromium, Firefox and WebKit make the same DOM of both.
- **`custom-elements.json`:** its descriptions keep `\r\n`. The manifest's analyzer writes it and none of the three plugins does, and the release builds it on Linux.

## Not read

- Windows itself, and paths in its form, which are the Windows unit's.
- A file with both line ends, or with `\r` alone.
- The traits plugin with #987 or #988, which weren't on `main`.
- A macro of another package that reads the module's text itself. It gets the text as written.
