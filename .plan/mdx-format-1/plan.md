# `.mdx` leaves the formatter — the plan for `repo:RD-158`

**Written 2026-12-10 by the architect,** on `repo/mdx-format-1` at `29c31c71b`, for #683 and #678. [`repo:RD-158`](../decisions/RD-158.md) holds the properties and this plan restates none of them. It supersedes the work list of the [ruling](ruling.md).

## Readings, at `29c31c71b`

- [`checks/mdx-ignored.txt`](checks/mdx-ignored.txt), from [`probes/mdx-ignored.sh`](probes/mdx-ignored.sh). With `**/*.mdx` in `ignorePatterns`, oxfmt leaves the fixture byte-identical, and from `packages/material-x` it reads 36 fewer files. Given only an ignored file, it exits 2: _"Expected at least one target file"_. Without the pattern, it lists the fixture. Run oxfmt as `aube exec -- oxfmt -c …`: without the `--`, aube consumes `-c`.
- [`checks/prettier-mdx.txt`](checks/prettier-mdx.txt): oxfmt hands MDX to Prettier, and Prettier 3.8.1 damages the fixture in the same way. Prettier's #17906, _"MDX: Exported + multiline string literal incorrectly formatted"_, is closed, and its #12209, _"MDX 3"_, is open. Neither was read beyond its title.

## Work for the implementer

1. `.oxfmtrc.json`: add `"**/*.mdx"` to `ignorePatterns`, and remove `".scripts/fixtures/mdx-snippets"`.
2. The root `Justfile`: the comment above `fmt` states the exception as RD-158 property 3 says. The `lint` recipe drops `node .scripts/mdx-snippets.ts`, and its comment drops _"and that the formatter keeps every MDX snippet as written (#678)"_.
3. Remove `.scripts/mdx-snippets.ts` and `.scripts/mdx-snippets.node.test.ts`. Move the fixture with `git mv .scripts/fixtures/mdx-snippets/blank-line.mdx .plan/mdx-format-1/probes/blank-line.mdx`: no script reads it any more, and it is the record's reproduction, the upstream issue's, and the lifting test's.
4. Remove `acorn` and `acorn-jsx` from the root `package.json`, and update the lockfile with `aube install`.
5. Keep `shape.mdx`'s restored snippets.
6. Rewrite #683's description. After the pull request has a number, add RD-158's _"**Implemented** by #683"_ for properties 1, 2 and the `Justfile`'s part of property 3.
7. Verify: #678's witnesses at its current revision, the root `fmt-check`, `lint` and `tsrs`, and `git diff --check`.

The `.plan/` probes of #683's reviews that import `.scripts/mdx-snippets.ts` are history. Typecheck and lint don't read them.

## Not yet done by the architect

The coordinator's task also asked for the following, and they aren't done yet: #678's revision 2, its amendment, and the run of `node .scripts/finding.ts 678 r2`; `handoff.md`'s text on `repo/mdx-format-doc-1` and its pull request; and the draft of the upstream issue. The implementer waits for #678 r2.

**Done 2026-12-10 by the architect,** after `b8cb4b1c4`: #678 revision 2, `handoff.md`'s text in #691, and the [upstream draft](upstream-issue.md), with its [readings](checks/upstream.txt). The implementer starts from #678 r2.

**A gap outside `RD-158`:** oxfmt formats a fenced `mdx` block in a Markdown file as MDX, and `**/*.mdx` doesn't reach it ([reading](checks/upstream.txt), item 3). No tracked Markdown file outside this directory has such a block. So the upstream draft's reproduction is in a `.txt` file, which oxfmt doesn't read.
