# How the MDX snippet check finds ESM — the architect's ruling

**Superseded 2026-12-10 by [`repo:RD-158`](../decisions/RD-158.md),** the owner's decision that `.mdx` leaves the formatter and that the MDX snippet check is dropped. Its work list is replaced by [the plan](plan.md). This record stays unchanged below as #683's history.

**Ruled on 2026-12-10 by the architect,** on `repo/mdx-format-1` at `8ae9c6fe9`, on the coordinator's task for #683. After three rounds without acceptance, the owner called a lack-of-progress checkpoint and chose to have the architect rule on the approach. His recommended direction was to find ESM blocks with MDX's own parser, the one that Storybook's loader uses. **The ruling takes that direction.** The properties and witnesses that the remedy owes are in [#678](https://github.com/ausginer/material-x/issues/678) at revision 1, and this record doesn't restate them. It holds the reasons, the reading and the work.

## The ruling

**The check finds an `.mdx` file's ESM by compiling the file with Storybook's own MDX compiler, and holds no rule of its own for where ESM starts or ends.** It calls the public `@storybook/addon-docs/mdx-loader` with the docs build's compile options and one remark plugin in `mdxCompileOptions.remarkPlugins`. `.storybook/main.ts` sets no MDX option today, so those are the loader's defaults. That plugin reads the top-level `mdxjsEsm` nodes of the tree and the statements of each node's `data.estree`, at the source offsets that they carry. The formatter probe of each statement that holds a template literal stays as it is at `8ae9c6fe9`. A file that the compiler refuses is refused with the compiler's message.

## Why

- **Each of the three remedies reimplemented a rule of MDX's, and each review found the next one** (reviewer-1 to reviewer-4). The rules come from two parts of MDX: micromark's flow, which decides where an ESM block may start (not in a paragraph, a fenced code block, a block quote or a list), and `eventsToAcorn`, which decides where it ends (past a blank line when acorn stops at the text's end, or on an unterminated comment). A copy of either is a second implementation that drifts whenever MDX changes.
- **Storybook's loader is the compiler that decides whether a page builds.** So the check agrees with the build about what is ESM by construction, in whichever version of Storybook the repository installs. In #678's property 5, _"the compiler accepts"_ names the compiler that the check runs.
- **It gives what the probe needs** ([reading](checks/mdx-esm-ranges.txt), from the [probe](probes/mdx-esm-ranges.ts)):
  - each `mdxjsEsm` node's `position.start.offset` and `position.end.offset` bound exactly its `value`, in each case and in all 140 ESM blocks of the tree's 36 files;
  - each `data.estree` statement's `start` and `end` are offsets in the file, not in the block, and bound exactly the statement's text;
  - reviewer-2's JSX, JSX across a blank line, reviewer-3's comment across a blank line, reviewer-4's `export ` line after a hard break, an `import ` line in a paragraph, an `export` in a fenced code block, a block quote and a list item: each compiles, and no prose is an ESM node;
  - reviewer-1's damaged form with no `;`, followed by another `export`, is refused by the compiler: _"Could not parse import/exports with acorn"_;
  - compiling the tree's 36 files takes 208 to 242 ms in three rounds, which is small beside the formatter's probes.
- **It adds no dependency and removes two.** `@storybook/addon-docs` is a root `devDependency` already. Nothing but the check imports `acorn` and `acorn-jsx`, so they go.
- **The extension point is a supported one.** `mdxCompileOptions.remarkPlugins` is what Storybook's `mdxPluginOptions` documents for remark plugins. `./mdx-loader` is a public export of the package, and the reviewers' probes already call it.

## Rejected

- **A pinned copy of MDX's parser,** `mdast-util-from-markdown` with `micromark-extension-mdxjs` and `mdast-util-mdx`, or `@mdx-js/mdx`. It parses only, and it has types. But none is installed. It is a second copy of MDX, whose version can differ from the copy that Storybook bundles, so the check would again judge with rules that aren't the build's. It also adds three or four `devDependencies`.
- **Narrowing the check, with its limits recorded:** keep the check's own block finder, and refuse a comment that spans a blank line and a line that starts with `export ` or `import ` after a hard break, as known false refusals. That breaks the property that the owner stated, that no valid file is refused. It also keeps the reimplementation, whose next edge nobody has found yet.
- **Refusing every blank line in an ESM template literal.** It still needs to find the ESM. It also refuses `interactive-card.mdx`'s `usageSnippet`, which the formatter keeps.
- **Moving the snippets out of `.mdx` into modules that the pages import.** It avoids the formatter's hazard instead of detecting it. #678's property 1 asks for a check, and a snippet written in an `.mdx` file again would bring the hazard back unnoticed.

## Work for the implementer

1. `.scripts/mdx-snippets.ts` finds statements as [the ruling](#the-ruling) says. `findSnippetStatements`, `readEsmBlock` and the parser go. The loader has no types, so the check declares the shape that it calls. The JSDoc says how the check finds ESM, and no longer that it parses _"as MDX does"_.
2. `acorn` and `acorn-jsx` leave the root `package.json` and the lockfile, unless something other than the check imports them by then.
3. The rows and mutations of #678 r1, in `.scripts/mdx-snippets.node.test.ts`, with the report of each mutation and the rows that it fails.
4. The tree passes, the fixture is refused, `shape.mdx` passes, and the root `lint` recipe passes.

**Stop and return to the architect** when the loader can't be called without Storybook's webpack or Vite context, when a top-level statement's offsets aren't the file's, or when the repository's Storybook configuration has come to set MDX options that the check can't pass on.
