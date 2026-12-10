# #683's feature proof: the MDX snippet check, and shape.mdx's restored snippets

The reviewer's feature proof of pull request #683 (`Fixes #678`). It reviews branch `repo/mdx-format-1` at **`de1e960cb`**, from `main` `f5b0ee879`, against [#678 r0](https://github.com/ausginer/material-x/issues/678). The body names no decision.

**Verdict: not accepted at `de1e960cb`.**

- One finding, `reviewer-1`, tier B, blocks acceptance. The check passes a file in which the formatter has damaged an exported template literal, for four forms of the statement. In three of the four, Storybook compiles the damaged file and shows the damaged snippet.
- Property 2 holds: the file after the formatter has run, and the page in Chromium.
- **`verify` 48539771675 on `de1e960cb` is pending.** `static` 149128680531 passed, and its `just lint` step ran `node .scripts/mdx-snippets.ts`. `docs` 149128872397 passed. `chromium`, `firefox` and `webkit` were still running when this report was written.
- Nothing is routed to the architect. If a remediation narrows what the check covers instead, that narrowing changes the witness of property 1, and the architect decides it.

## Scope

- **Read:**
  - the diff: `.scripts/mdx-snippets.ts`, `.scripts/mdx-snippets.node.test.ts`, `.scripts/fixtures/mdx-snippets/blank-line.mdx`, `.oxfmtrc.json`, the root `Justfile`'s `lint` recipe, and `packages/material-x/src/shape/shape.mdx`;
  - `verify.yml`'s `static` job, which runs `aube exec just fmt-check`, then `aube exec just lint`;
  - the implementer's records, [`checks/check-runs.txt`](../../mdx-format-1/checks/check-runs.txt), [`checks/tests.txt`](../../mdx-format-1/checks/tests.txt) and [`checks/notes.txt`](../../mdx-format-1/checks/notes.txt), and the pull request's description.
- **Runs, in slot e at `de1e960cb`, with oxfmt 0.78.0:**
  - the check on the tree, on the fixture, and on `shape.mdx` as at `f5b0ee879`, and `oxfmt --check` on both versions of `shape.mdx` ([`checks/check-runs.txt`](checks/check-runs.txt));
  - `.scripts/mdx-snippets.node.test.ts`, unmutated and under four mutations ([`checks/mutations.txt`](checks/mutations.txt));
  - 12 authored sources, each formatted until the formatter left it unchanged, then compiled with Storybook's MDX loader and checked ([`checks/cases.txt`](checks/cases.txt), [probe](probes/cases.ts));
  - Storybook built with `nx run @ydinjs/material-x:docs:build`, served under `/material-x/`, and `shape--docs` read in Chromium ([`checks/shape-page.txt`](checks/shape-page.txt), [probe](probes/shape-page.ts)).
- **Engines.** The unit's tests are in the node project `repo`, and no browser row tests what it changes, so no run applies in Firefox or WebKit. The `repo` project runs only in `verify`'s `chromium` job, which is pending. The page was read in Chromium. Storybook renders the same `<pre>` text in each engine, and property 2 is about that text.
- **Not read:**
  - the whole root `lint` recipe locally. CI's `static` job ran it and passed;
  - `snackbar.mdx` on #673, which #678 leaves to that pull request;
  - which parser oxfmt uses for MDX, which #678 leaves unread too.
- **Baselines:** no proposal. The unit changes what no visual row draws.

## Property 1: the formatter keeps every exported template literal

**At the head, the property holds and the witness passes** ([`checks/check-runs.txt`](checks/check-runs.txt)):

- the check globs 36 `.mdx` files, the same 36 that `git ls-files` lists outside `.scripts/fixtures/`, and exits 0;
- it refuses the fixture's `cssSnippet`, which has a blank line, then `/* A comment. */` and a CSS rule on separate lines, then a second `export`, as #678's witness asks;
- it refuses both `morphSnippet` and `overrideSnippet` in `shape.mdx` as at `f5b0ee879`, which `oxfmt --check` accepts;
- `verify`'s `static` job runs it through the root `lint` recipe, and nothing under `.github/` changes;
- `.oxfmtrc.json` excludes the fixture, so `fmt` doesn't rewrite it.

**The CLI and the check's API agree.** The `format()` call that the check makes produces the same text as `oxfmt -c .oxfmtrc.json` on the fixture and on a copy without its `;`.

**The tests discriminate** ([`checks/mutations.txt`](checks/mutations.txt)). All 4 pass unmutated. I repeated the implementer's three mutations, and added a fourth:

| Mutation | Fails |
| --- | --- |
| the check never refuses | the fixture, the already-joined and the escaped-backtick tests |
| the check always refuses | the multi-line test |
| the scanner ignores `\` escapes | the escaped-backtick test |
| the probe line isn't added (I added this one) | the already-joined test |

Each mutation's result is the same as the implementer's record, or a superset of it.

**What the probe sees** ([`checks/cases.txt`](checks/cases.txt)). Each case below is formatted until the formatter leaves it alone, which is the file that `just fmt` commits. The check then runs on that committed file. It refuses the committed file when the tail after the blank line is a CSS comment and rule, a universal selector (the formatter turns `*` into the list marker `-`), or a `#` shell comment. That holds both after another export and as the last export.

### reviewer-1: the check passes four forms of a snippet that the formatter has damaged

- **Tier:** B. An instrument the repository relies on is unsound. The check's JSDoc says that it _"checks that the formatter keeps every exported template literal of an MDX file as written"_.
- **Current behaviour.** `findSnippetExports` reads a statement only when it matches ``export const <name> = ` `` and its literal ends with `` `; ``. When a statement doesn't, the check doesn't read it and reports nothing. The formatter adds the `;` and joins `=` with its literal only in a snippet that it reads whole. In a snippet that it damages, the formatter leaves both as written. So the damaged file that `fmt` commits keeps the form that the check doesn't read. Each row below starts from the fixture's literal, the formatter damages it, and the check passes the source and the committed file:

  | Form | Committed literal | Storybook compiles it |
  | --- | --- | --- |
  | no `;`, the last export | ``…}⏎⏎/_ A comment. _/ b { color: blue; }` `` | yes |
  | ``String.raw`…`;`` | the same | yes |
  | the literal on the line after `=` | the same | yes |
  | ``${`x`}`` in the literal, then a blank line | ``…⏎⏎/_ A comment. _/ el.hidden = false;` `` | yes |
  | no `;`, followed by another `export` | the same, joined with `` ` export const …`` | no: _"Could not parse import/exports with acorn"_, so `verify`'s `docs` job fails |

- **Why it is a problem.** #678's _What happens_ is a snippet that the formatter damages and that no check notices. With these forms, the damage happens and no check notices it. A semicolon-less `export` is the form that an author is most likely to write and then let `fmt` complete, and its damage reaches the page. The other three forms are less likely. The scanner's JSDoc names the substitution limit, but `checkMdxSnippets` and the module's JSDoc promise every exported template literal.
- **Evidence.** [`checks/cases.txt`](checks/cases.txt), cases _"the same, with no semicolon, the last export"_, _"tagged literal String.raw"_, _"literal on the line after ="_ and _"substitution holding a template literal"_. The CLI gives the same output as the API on the no-semicolon source, and `node .scripts/mdx-snippets.ts` exits 0 on the CLI's output.
- **Required property.** The check passes no `.mdx` file in which formatting has changed the text of an exported template literal, whatever the form of the statement that holds it.

## The interactive card's `usageSnippet`, the implementer's observation

**The check covers this case, and it isn't a gap.** In `interactive-card.mdx`, HTML follows `usageSnippet`'s blank line. The formatter reads the lines from there to the next blank line as one HTML block. That block holds `inertSnippet` and `layoutSnippet` and ends after `layoutSnippet`'s ``}`;``. The formatter keeps the block verbatim, and the check's probe line falls inside it, so the check passes the file. That verdict is correct, because the formatter changes nothing there ([`checks/cases.txt`](checks/cases.txt), _"interactive-card.mdx as it is"_).

When the context changes, the check catches the damage. With `inertSnippet` and `layoutSnippet` removed, the formatter adds a line break before `usageSnippet`'s closing backtick. The check refuses the committed file ([`checks/cases.txt`](checks/cases.txt), _"interactive-card.mdx without inertSnippet and layoutSnippet"_). Then `usageSnippet` is again a statement that the check reads.

One side effect, not a finding: the formatter doesn't format `inertSnippet` and `layoutSnippet` as JavaScript, because they are inside that HTML block.

## Property 2: `shape.mdx`'s two snippets

**Holds.** At `de1e960cb`, `oxfmt -c .oxfmtrc.json --check` accepts `shape.mdx`, and the check passes it ([`checks/check-runs.txt`](checks/check-runs.txt)). `morphSnippet` ends with `.avatar:hover {`, `  clip-path: var(--md-shape-pixel-circle);` and `}`, each on its own line. `overrideSnippet` is an `export` on its own line, and its text is `:root {`, `  --md-shape-heart: var(--md-shape-circle);` and `}`, each on its own line. On `shape--docs`, Chromium shows both `<pre>` texts that way ([`checks/shape-page.txt`](checks/shape-page.txt)).

`morphSnippet` no longer has the blank line between its two rules. #678 property 2 doesn't name that line. With it, the check would refuse the snippet.

## Observations, not findings

- **The check also refuses snippets that it isn't about.** It compares the whole formatted file with the probe. So in a file that isn't formatted, it names every statement, `importSnippet` included ([`checks/cases.txt`](checks/cases.txt), the source of the last case). `fmt-check` runs before `lint` in `static`, so CI reports the formatting first.
- **A snippet whose blank line HTML follows, followed directly by another `export`:** the formatter keeps the literal and joins the next `export` onto its closing line, and the check refuses it. The check's message names that join, so the refusal is conservative and the message is accurate ([`checks/cases.txt`](checks/cases.txt), _"HTML after the blank line, next export"_).
