# #683's second recheck: reviewer-2's remedy in the MDX snippet check

The reviewer's second recheck of pull request #683, against [#678 r0](https://github.com/ausginer/material-x/issues/678). It reads branch `repo/mdx-format-1` at **`503a3f96f`**. That commit remedies `reviewer-2` of the [first recheck](recheck-claude.md) at `92697decb`. The remedy changes `.scripts/mdx-snippets.ts`, its tests, `package.json` and the lockfile, and adds the implementer's records.

**Verdict: not accepted at `503a3f96f`.**

- **`reviewer-2`'s defect is remedied.** The check parses an ESM block with acorn and `acorn-jsx`, the parser that Storybook's MDX compiler uses. So it passes a formatted file whose export holds JSX, and it still refuses a damaged snippet beside that export.
- **`reviewer-1` stays remedied.** Every damaged form is still refused.
- **The required property of `reviewer-2` still fails, for two other causes.** In each case the file is formatted, Storybook's MDX loader compiles it, and the check refuses it as a block that doesn't parse:
  - `reviewer-3`: a block comment that spans a blank line;
  - `reviewer-4`: a prose line that starts with `export ` or `import ` inside a paragraph.

  Both are tier B, and both were introduced at `92697decb`, with `reviewer-1`'s remedy. My first recheck didn't probe them. The tree has neither case, so the check passes it.

- **`verify` 48546572995 on `503a3f96f`:** pending when this was written. `static` 149152705881 passed. `chromium`, `firefox`, `webkit` and `docs` were still running. The unit's tests are a Node file, `.scripts/mdx-snippets.node.test.ts`, which CI runs in its `chromium` job. No engine runs the check, so I ran it in Node only.

## Scope

- **Read:** the diff from `8f791fb99` to `503a3f96f`, and the implementer's records [`checks/reviewer-2.txt`](../../mdx-format-1/checks/reviewer-2.txt) and [`probes/cases.ts`](../../mdx-format-1/probes/cases.ts). I also read the MDX ESM tokenizer and `eventsToAcorn` that `@storybook/addon-docs` 10.6.7 bundles, in `dist/_node-chunks/chunk-JBIA2IBX.js`.
- **Runs, in slot e at `503a3f96f`, after `aube install` (acorn 8.19.0, acorn-jsx 5.3.2, oxfmt 0.78.0):**
  - the 14 tests, unmutated and under three mutations ([`checks/recheck-2-mutations.txt`](checks/recheck-2-mutations.txt));
  - [`probes/recheck-2-cases.ts`](probes/recheck-2-cases.ts), the implementer's cases probe with eight cases of this recheck ([`checks/recheck-2-cases.txt`](checks/recheck-2-cases.txt));
  - `oxfmt --check` and the check's CLI on the first recheck's JSX file, on two files of this recheck, and on the tree ([`checks/recheck-2-cli.txt`](checks/recheck-2-cli.txt)).
- **Not covered:** MDX files that the compiler refuses but the check passes. The required property doesn't cover that direction.

## reviewer-2: the defect is remedied

- **The parser is MDX's.** `@storybook/addon-docs` 10.6.7 bundles `micromark-extension-mdxjs`, which builds its parser as `Parser.extend(acornJsx())`, with `ecmaVersion: 2024` and `sourceType: 'module'`. The check builds `Parser.extend(jsx())` with `ecmaVersion: 'latest'`, so it accepts at least what MDX accepts.
- **The first recheck's JSX file passes.** `oxfmt --check` passes it, and `node .scripts/mdx-snippets.ts` exits 0 ([`checks/recheck-2-cli.txt`](checks/recheck-2-cli.txt)).
- **JSX whose children span a blank line passes once it is formatted.** acorn-jsx raises the error at the text's end, so the check reads the block past the blank line, as MDX does. The source isn't formatted, so the check refuses its snippet, and the formatter's output passes ([`checks/recheck-2-cases.txt`](checks/recheck-2-cases.txt)).
- **The implementer's five JSX cases reproduce** as `checks/reviewer-2.txt` records them. A damaged snippet beside a JSX export is refused at its own line, and JSX that doesn't close is refused as a block that doesn't parse, which the loader refuses too.
- **The tests discriminate** ([`checks/recheck-2-mutations.txt`](checks/recheck-2-mutations.txt)). All 14 pass unmutated.
  - **Repeated from the implementer's record:** _plain acorn, without the JSX extension_ fails the two new tests, and _only the first statement of a block is read_ fails 2. Both match the record.
  - **My own:** _a block continues when acorn raises its error one character before the text's end_ survives. It changes only where the scan resumes after a block that is refused anyway, so I make no finding of it.
  - **Read from the record:** _never refuse a probe_, _a block that doesn't parse passes_, _a block isn't read past its first blank line_ and _the probe adds no `;`_.

### The dependency

`acorn-jsx` 5.3.2 is a new root `devDependency`, and it meets `CONTRIBUTING.md`. Only `.scripts/mdx-snippets.ts` imports it, and no published file does. Its version is exact. Its peer range, `acorn` `^6.0.0 || ^7.0.0 || ^8.0.0`, admits the root's 8.19.0. The lockfile already had 5.3.2, through `espree`. The import of `acorn-jsx/index.js` resolves in Node, and `static`'s lint and typecheck passed.

## reviewer-3: the check refuses a valid MDX file in which a block comment spans a blank line

- **Tier:** B. An instrument the repository relies on is unsound. It fails `lint` on a valid file, with a false diagnostic.
- **Current behaviour.** `readEsmBlock` reads a block past a blank line only when acorn raises its error at the text's end. acorn raises _"Unterminated comment"_ at the comment's start, so the check stops there and refuses the block as one that doesn't parse.
- **Why it is a problem.** MDX's `eventsToAcorn` reads past the blank line in that case too: its `swallow` holds when the error is at the text's end _"or"_ the message is _"Unterminated comment"_, with the comment _"Broken comments are raised at their start, not their end."_ So Storybook compiles the file, `oxfmt --check` accepts it, and the check fails `lint` with a parse failure that the compiler doesn't have. The JSDoc says that the check reads a block _"as MDX does"_. For a comment across a blank line, that isn't true.
- **Evidence.** [`checks/recheck-2-cli.txt`](checks/recheck-2-cli.txt), `comment-blank-line.mdx`. The file holds `export const a = 1;`, then `/* One.`, a blank line, `Two. \*/`, and a healthy snippet in a block of its own. `oxfmt --check` passes it, and the check exits 1 at line 1. In [`checks/recheck-2-cases.txt`](checks/recheck-2-cases.txt), an author's `Two. */` is committed by the formatter as `Two. \*/` and stays there. The committed file compiles, its snippet is kept, and the check refuses `null@1`.
- **Required property.** `reviewer-2`'s: the check refuses no `.mdx` file that Storybook's MDX compiler accepts and whose template literals the formatter keeps.

## reviewer-4: the check reads a paragraph's line that starts with `export ` or `import ` as an ESM block

- **Tier:** B, as `reviewer-3`.
- **Current behaviour.** `findSnippetStatements` starts an ESM block at every line that opens with `import` or `export` and whitespace, outside a fenced code block. It does so in the middle of a paragraph too. The line's prose doesn't parse, so the check refuses it as a block that doesn't parse.
- **Why it is a problem.** MDX doesn't start an ESM block where one would interrupt a paragraph: its tokenizer returns `nok` when `self.interrupt` holds. The line is prose. The formatter joins a soft-wrapped line onto the one before it, so an unformatted source fails `oxfmt --check` too, with a false message from this check. But after a hard break (`\` at the line's end), the formatter keeps the line where it is. The file is then formatted and compiles, and the check fails `lint` on it.
- **Evidence.** [`checks/recheck-2-cli.txt`](checks/recheck-2-cli.txt), `hard-break-export.mdx`. Its paragraph is `Components that\`, then `export a slot are listed below.` `oxfmt --check` passes it, and the check exits 1 at line 8. In [`checks/recheck-2-cases.txt`](checks/recheck-2-cases.txt), the loader compiles that file and the check refuses `null@12`. The soft-wrapped `export ` and `import ` cases are there too: the check refuses each source as a block that doesn't parse, and passes the formatter's output.
- **Required property.** `reviewer-2`'s, as above.
