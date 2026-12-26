# Feature proof: the site's American spelling and plain sentences (#1146)

**Verdict: accepted, with three findings of tier C.** None of them changes what a visitor sees, and none stops a file that is in the tree today. CI passes in the three engines on the reviewed head.

- **Read at:** `b1e50c212`, on `repo/site-spelling-1`, 2026-12-26.
- **Contracts:** #1082 r2; `repo:RD-243` properties 2 to 5, whose text is the same at `431675c27` and at the head but for its status sentence; the [plan](../../site-spelling-1/site-spelling-plan.md) with its table.
- **Not covered:** Storybook's pages as rendered, whose words were read in their sources and in the implementer's reading of the built files; the packages' comments that no page shows, which the decision leaves as they are.

## The properties

| Property | What was found |
| --- | --- |
| 2, what a visitor reads | Holds. A reading of my own of the 273 built HTML pages outside Storybook, in text, titles, descriptions and names, with a longer list of British words than the check's, finds only the DOM's `ariaLabelledByElements`. Material's articles under `/spec/` were left out. `llms.txt` and the other text files have none. The words of the sources that the check reads were also compared with an American dictionary (hunspell `en_US`), and none of the unknown ones is British. |
| 3, `packages/site` throughout | Holds. The check passes on the head. On the tree of `d1589f5ee` it refuses 54 files of `packages/site`, the same 54 that the readings list. |
| 4, the check | Holds, with the findings below. It refuses a word in each kind of source and in a file's name, and names the file, the line, the word and the American form. `just lint` exits 1 with `// The colour.` added to `packages/site/src/site.ts`. CI's `static` job ran the step and passed. |
| 5, the sentences | Holds. Each of the 25 rows is on its built page word for word, the rows for several pages on each of them, and none of the old texts is left there. _Page details_ is the name on 107 pages, and _Stamps_ on none. |

**Nothing broke with its new spelling.** In core, box-quad and material-x only comments and shown texts change. The `localStorage` keys are the same. No old class, file name or identifier is left in `packages/site`, and each path to a record in the read files resolves. No link goes to a renamed heading of Storybook. The anchor `#recolour` on Home is `#recolor` now, as the plan says, and no page links to either.

## Findings

### spelling-1, tier C: the check refuses 13 of Material's own token names

- **Current behavior:** the check passes `md.ref.palette.grey-variant0` and refuses `md.ref.palette.grey50`: _grey is British; the American form is gray_. The token store has 26 names with _grey_: 13 of `grey-variant` and 13 of `grey`, from `grey0` to `grey100`.
- **Why it is a problem:** property 1 keeps the spelling of a name that another project owns, and gives a token of this same palette as its example. An author who names such a token in a site file, a story or an MDX page fails `lint`, and the message gives a name that doesn't exist.
- **Evidence:** a directory with both names in one file; the check refuses the second line alone. No file that it reads names such a token today, and none of the open pull requests adds one.
- **Required property:** the check passes each name of Material's token store.
- **Whose:** the implementer's.

### spelling-2, tier C: the American form that the check prints for _catalogued_ isn't a word

- **Current behavior:** `catalogued` is refused with _the American form is catalogd_.
- **Why it is a problem:** property 4 says that a failure names the American form.
- **Evidence:** a list of 97 British and American words through the check. Each other form that it printed is right. It also passes _cataloguing_, a word of the same family, which the decision accepts as a missed word.
- **Required property:** each American form that a failure names is a word.
- **Whose:** the implementer's.

### spelling-3, tier C: the check ends with an unhandled error when a tracked file is deleted and the deletion isn't staged

- **Current behavior:** `git ls-files` still lists the file, so the check fails with a stack trace, _ENOENT: no such file or directory_, and prints no refusal.
- **Why it is a problem:** `just lint` runs before a commit, so a deletion is often unstaged then. The check fails on a tree that has no British word, and hides any that it has.
- **Evidence:** `packages/site/src/packages/pre-release.ts` moved away in a copy of the tree: exit 1. With the file back: exit 0. CI can't meet it, because it checks out a whole commit.
- **Required property:** an unstaged deletion of a file doesn't fail the check.
- **Whose:** the implementer's.

## The difference that the implementer names

The check reads the whole manifest, and property 4 names its descriptions. **It is a real difference in what is refused, and it has no effect today.**

- The manifest's other texts are names, types, defaults, paths and package names. It also has 21 private members, such as `#timer`. Storybook doesn't show those.
- **Witness:** a private field `#cancelled` in `mx-snackbar`'s class makes the check fail, at the line of its `name` in the manifest. The same name in a hook passes: `useSliderPress.ts` has the state `'cancelled'`.
- A name refused this way is new or changed code of ours, and property 1 wants it American. So it refuses nothing that is right. It does check a part of material-x's sources that the decision's reasons leave out.
- **For the architect:** whether property 4 says the whole manifest, or the check reads the descriptions alone.

## The open pull requests

Each was merged with this head in a scratch copy, its manifest was built, and the check ran on the result.

| Pull request | Head | Result |
| --- | --- | --- |
| #1126 | `0d49f64a3` | Passes |
| #1138 | `449011151` | Passes |
| #1141 | `363b00fe1` | Passes |
| #1144 | `1809b750c` | **Fails.** Its text for the `click` event has _cancelled_ in `button.ts`, line 73, and `icon-button.ts`, line 59. The same two comments conflict with this branch, so the merge has to be resolved by hand, and the word is corrected there |

#869, #1097, #1128, #1134, #1137 and #1145 pass too, at the heads that they had at 14:58. #1137 has merged since. Of those, #1128, #1134 and #1145 have newer heads now, which weren't read.

## Runs

- **Chromium, locally:** the 13 changed files of site rows, and those of the code card and the page's chrome: 777 of 777 pass. The check's 36 tests pass in Node.
- **CI:** [run 51964308338](https://github.com/ausginer/material-x/actions/runs/51964308338) on the reviewed head. `static`, `chromium` with the visual rows, `firefox`, `webkit`, `docs` and `windows` pass. In `firefox` and `webkit` each affected file passes, except `back-forward-cache`, whose rows are Chromium's alone.
- **Mutations repeated in the three engines:** the British name of the picker's button with that of the seeds' group, and that of the dialog alone. The rows fail in each engine.
- **Mutations in one engine:** the old selector of Home's bar, in Chromium. 20 of the check, in Node: its tests catch each. [The list](checks/mutations.txt).
- **Read from the implementer's record:** the reading of the built Storybook, and `docs-smoke`. It names no mutation.
- **Baselines:** no proposal exists. CI's visual rows pass against the committed images, so there was none to inspect.
