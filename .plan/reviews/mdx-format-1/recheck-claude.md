# #683's recheck: reviewer-1's remedy in the MDX snippet check

The reviewer's recheck of pull request #683, against [#678 r0](https://github.com/ausginer/material-x/issues/678). It reads branch `repo/mdx-format-1` at **`92697decb`**, which remedies `reviewer-1` of the [feature proof](feature-proof-claude.md) at `de1e960cb`. The remedy changes `.scripts/mdx-snippets.ts`, its tests, `package.json` and the lockfile, and nothing else.

**Verdict: not accepted at `92697decb`.**

- `reviewer-1` is remedied. The check now refuses every damaged form that the feature proof found, in the source and in the committed file.
- One new finding blocks acceptance: `reviewer-2`, tier B. The remedy refuses an ESM block that acorn can't parse. So it refuses a valid, formatted MDX file whose `export` holds JSX, which Storybook compiles. Its message says that the block doesn't parse.
- **`verify` 48542458437 on `92697decb`:** `static` 149138198556 passed. Its `lint` step ran `node .scripts/exact-versions.ts` and `node .scripts/mdx-snippets.ts`. `chromium` 149138352633 passed: 335 files; 11158 rows passed and 27 were skipped. It ran `.scripts/mdx-snippets.node.test.ts`, 12 tests, all passing. `webkit` and `docs` passed. `firefox` was still running when this was written. The unit has no browser row, so the result doesn't change this recheck.

## Scope

- **Read:** the diff from `e45fb08ea` to `92697decb`, and the implementer's record [`checks/reviewer-1.txt`](../../mdx-format-1/checks/reviewer-1.txt).
- **Runs, in slot e at `92697decb`, after `aube install` (acorn 8.19.0, oxfmt 0.78.0):**
  - the 12 tests, unmutated and under five mutations ([`checks/recheck-mutations.txt`](checks/recheck-mutations.txt));
  - [`probes/cases.ts`](probes/cases.ts), adapted to the check's `{ name, line }` result, with four more cases ([`checks/recheck-cases.txt`](checks/recheck-cases.txt));
  - the check on the tree, and on a formatted file whose `export` holds JSX ([`checks/recheck-jsx.txt`](checks/recheck-jsx.txt)).
- **Engines:** node only. The check and its tests run in Node, and no browser row tests them.

## reviewer-1: remedied

- **Each form that the feature proof found is refused, in the source and in the committed file** ([`checks/recheck-cases.txt`](checks/recheck-cases.txt)): a statement with no `;` that is the last export, ``String.raw`…` ``, a literal on the line after `=`, and a substitution that holds a template literal. With no `;` and followed by another `export`, the committed file is refused as a block that doesn't parse, `null@1`.
- **The four cases that I added:**
  - a snippet in an arrow function, and a snippet in an object, are each refused by their statement's name;
  - a snippet after a fenced code block that holds an `export` is refused at its own line, 7. The fence doesn't hide it;
  - the JSX case is `reviewer-2`.
- **The earlier results stand.** The check passes the tree's 36 `.mdx` files, and passes `interactive-card.mdx` as it is. It refuses `usageSnippet` in the committed file when the two exports after it are removed.
- **The tests discriminate** ([`checks/recheck-mutations.txt`](checks/recheck-mutations.txt)). All 12 pass unmutated. I repeated three of the implementer's seven mutations: _never refuse_ fails 7 tests, _no `;` added_ fails 1, and _a block isn't read past its first blank line_ fails 7. Each matches the implementer's record. I added two that its list doesn't have. _A block that doesn't parse passes_ fails _"should refuse an ESM block that does not parse"_. _A statement with no template literal is probed too_ fails 5.

### The dependency

`acorn` 8.19.0 is a new root `devDependency`. It meets `CONTRIBUTING.md`:

- _Dependencies of a published package_, rule 1. Only `.scripts/mdx-snippets.ts` imports it, and no published file does, so it belongs in `devDependencies`. The root manifest isn't published.
- _Exact dependency versions._ `8.19.0` is exact, and `static`'s `exact-versions.ts` passed.

Before, the script imported `acorn` without declaring it, and resolved it only through the hoisted 8.17.0. The lockfile now keeps 8.17.0 as nested copies under `acorn-jsx`, `espree` and `mlly`. Those are development-only copies, and they don't conflict with anything.

## reviewer-2: the check refuses a valid MDX file whose export holds JSX

- **Tier:** B. An instrument the repository relies on is unsound. It fails `lint` on a valid file, with a false diagnostic.
- **Current behaviour.** `readEsmBlock` parses each ESM block with plain acorn, which doesn't read JSX. When the parse fails before the text's end, the check returns the block as one refused statement. So a file whose ESM block holds `export const icon = <span>add</span>;` is refused. The refusal comes before any template literal is probed, and the message is _"the ESM block doesn't parse, or the formatter changes a template literal of the statement or joins the line after it"_. That holds even when every snippet is healthy and the file is formatted.
- **Why it is a problem.** MDX's ESM accepts JSX. Storybook's MDX loader compiles that file, and `oxfmt --check` accepts it. So the check fails the root `lint` recipe on a page that builds and renders as written, and it reports a parse failure that the compiler doesn't have. The check's JSDoc says that it parses each block _"as MDX does"_, and refuses a block that doesn't parse _"as Storybook's MDX compiler does"_. For JSX, neither is true. The tree has no such export today, so the check passes it.
- **Evidence.** [`checks/recheck-jsx.txt`](checks/recheck-jsx.txt): the formatted file, `oxfmt --check` passing, and `node .scripts/mdx-snippets.ts` exiting 1 at line 3. In [`checks/recheck-cases.txt`](checks/recheck-cases.txt), case _"recheck: an export whose value is JSX, and a healthy snippet"_: the loader compiles it, the formatter changes nothing, and the check refuses `null@1`.
- **Required property.** The check refuses no `.mdx` file that Storybook's MDX compiler accepts and whose template literals the formatter keeps.
