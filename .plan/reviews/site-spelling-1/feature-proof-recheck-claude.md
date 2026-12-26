# Recheck: the check of American spelling (#1146)

**Verdict: accepted, once `verify` passes on this head.** `spelling-1` and `spelling-3` are repaired. `spelling-2` is repaired for _catalogued_, and one rare word, _cataloguer_, still gets a form that isn't a word. It is tier C and doesn't block.

- **Read at:** `663178c0c`, on `repo/site-spelling-1`, 2026-12-26.
- **Contracts:** #1082 r2; `repo:RD-243` property 4 as amended at `43019fd70`. The head changes only its status sentence.
- **Scope:** the check and its tests, and the merge of `main`, `1978f1ed2`. The site's pages were not read again, because no file of them changed. #1137, which the merge brings, has its own review.

## The findings of the [feature proof](feature-proof-claude.md)

| Finding | State | Evidence |
| --- | --- | --- |
| `spelling-1`, Material's token names | Repaired | All 6478 token names of the store pass. `.grey50`, `.grey-variant0` and `md.sys.color.grey`, which aren't names of the store, are refused, as the amended property says |
| `spelling-2`, the American form of _catalogued_ | Repaired, with a remainder | See below |
| `spelling-3`, an unstaged deletion | Repaired | With `packages/site/src/packages/pre-release.ts` deleted in a copy of the tree, the check exits 0 before and after the deletion is staged. A test also shows that the other files are still read |

### spelling-2, the remainder, tier C

- **Current behavior:** _cataloguer_ is refused with the American form _catalogr_, and _cataloguers_ with _catalogrs_.
- **Evidence:** 764 British forms, made from the words of an American dictionary (hunspell `en_US`) by turning each rule of the check around. The check refuses 761 and names the right form for all but these two. The three that it passes, _analyser_, _analysers_ and _analysable_, are missed words, which the decision accepts.
- **Required property:** as before, each American form that a failure names is a word. No file that the check reads has the word.
- **Whose:** the implementer's.

## The implementer's other change

_cataloguing_ is refused now, and its form is _cataloging_. _colourise_ gives _colorize_, and so do its other endings: _colorized_, _colorizing_, _colorization_, _colorizable_. The rule for _-our_ has to stay before the one for _-ise_, and a test fails when it doesn't.

No ordinary American word is refused by the new rules. Of the dictionary's 168,613 words the check refuses the 19 that it refused before: British variants, and names with _grey_ such as _greyhound_.

## The merge of main

The merge commit's tree is the one that Git makes by itself, so nothing was changed by hand in it. With the manifest built from the merged sources, the check passes.

## The open pull requests, again

#1126 at `0d49f64a3`, #1138 at `449011151` and #1141 at `363b00fe1` pass the check. #1144 at `1809b750c` still fails it by _cancelled_ in `button.ts` and `icon-button.ts`, and conflicts there. #1138 now conflicts in `useTextFieldARIA.ts`, which #1137 changed on `main` and this unit doesn't change.

## Runs

- **The check's tests:** 42 of 42 pass in Node. Format, oxlint and ESLint pass on the two files.
- **Mutations:** 13, of which the tests catch 12. The other one, a token's name with only its first digit matched, changes no result, because digits aren't part of a word. [The list](checks/recheck-mutations.txt).
- **Engines:** none was run. The repair changes a Node script and its test, and no browser reads either.
- **CI:** [run 51970127071](https://github.com/ausginer/material-x/actions/runs/51970127071) on the reviewed head was in progress when this was written, so its result is pending.
- **Baselines:** the repair draws nothing, and no proposal exists.
