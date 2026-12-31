# The settled texts in the project documents (#1119): feature proof

**Files were read at:** `0d4d20fcb`, the head of `repo/settled-texts-1`, in slot `j`. **Diff reviewed:** `3b12349b3..0d4d20fcb`, on `main` at `3b12349b3`.

**Governing record:** the coordinator's list of texts for this pull request, and the record that each of its entries names.

**Verdict: accepted at `0d4d20fcb`, once `verify` passes on its head.** Each text is its record's final text and agrees with `main`'s code where I read or ran it. No entry of the list is missing. One finding, of tier C, doesn't block.

| Finding | Tier | Claim |
| --- | --- | --- |
| `reviewer-1` | C | The row of `trait-binding-shadowed` still speaks only of copied source, and the check also reads a member that isn't copied |

## `reviewer-1`: the row of `trait-binding-shadowed`

- **Current text.** `.agents/docs/trait-flattener-plugin.md`, _Diagnostics_: _"The component's module or class binds a name that copied source reads, …"_. This pull request adds to _The copy_: _"The check reads every member of a trait, also one that isn't copied because another source supplies its key."_
- **Why it is a problem.** The row and the section describe one check and disagree about what it reads. A reader who looks the code up in the table finds a condition that his component doesn't meet.
- **Evidence.** A component defines the trait's only member `make`, so nothing of the trait's is copied, and its module binds the `Map` that the trait's `make` reads. The build fails with `trait-binding-shadowed` in `rolldown`, `tsdown` and Vite's build ([probe](probes/left-out-member.ts.txt), [readings](checks/readings.txt)). `analyzeSite` in `plugin.ts` gives `checkMemberScope` every trait's members, before the ones that lose their key go.
- **Where it comes from.** `fp-2` of [#987's feature proof](../duplicate-member-1/feature-proof-claude.md) and [#987's report](../../duplicate-member-1/duplicate-member-report.md#sentences-that-no-longer-hold), which the list names for #967, both name this row beside _The copy_. The architect's [final text](../../trait-keys-1/trait-flattener-plugin-text.md) changes only _The copy_. So the implementer followed the text that he was given, and the gap is in that text.
- **Required property.** The row and _The copy_ say the same about which members the check reads.
- **Routed** to the architect, whose text it is.

## Each entry of the list

I compared each new text of the seven text files with the documents by a script, and read the other entries by hand. Each old text is gone, and each new one is there once.

| Entry | Result |
| --- | --- |
| #981, `accessibility.md` | The two changes of `186742d09..4e002cc26` are there |
| #967 | The report's sentences and `fp-2`'s are changed, except the row of `reviewer-1` |
| #949 and #952, `architecture.md` | Both sentences are gone. No template of `src/toolbar` has the class `host`, and no card has `FocusForwarding` |
| `repo:RD-206`'s third case, `CONTRIBUTING.md` | The two bullets and the row of the Change record are the record's |
| #1009 | The three paths are corrected, and the files are there |
| #966, #988's text | There |
| #950, #1047's text | Its five parts are there. `ChipCore.ts` and `useButtonARIA.ts` do what the new bullet says, also with `removeonly` |
| #992, #993, #994 and #1002, #1024's text | Its 18 parts are there, with the sentences of `architecture.md` and `packages/core/README.md` |
| #976, #977, #978 and #995, the Windows unit's three texts | There. The job `windows`, its runner, its recipe and its condition in `verify.yml` are as the text says, and no row of the three packages is skipped |
| #1029 | There |
| #671 | There, after the line on engines without style queries |

**The adapted texts.** The task says that the pull request names three. Its description doesn't mark any text as adapted, and it has no comment. I found these differences from the records, and each is right:

- the row of `plugin.ts` joins #988's text with the Windows unit's, as the latter's part 4 asks;
- the first bullet of Tooltips joins #981's sentence, #950's and #1009's path;
- the four new rows of the plugin document's change record have 2026-12-25, the date on which they land, as the records ask.

## The documents against each other

I read the whole of `trait-flattener-plugin.md` except its older change record, the changed sections of the other five, and what else the six say about chips, a tooltip's text, the jobs of `verify`, Windows and a second name for a value. `reviewer-1` is the one contradiction.

## The evidence for #1072

It holds. The probe passes 12 rows of 12 at this head. Without the test of the name, 12 of 12 fail, in the two ways that `checks/unnamed-manifest.txt` gives. With a name in the inner `package.json`, the package is read as two, as the fifth rare form says.

## Runs

- **Node:** `just test-build-plugins` passes: 926 rows of `vite-traits-plugin`, 75 of `vite-custom-element-assets` and 304 of `macros` ([readings](checks/readings.txt)).
- **Links:** every relative link and anchor of the six documents and of `RD-206.md` resolves, and every source path that the four files of `.agents/docs/` give in backticks from `src/`, `tests/`, `packages/` or `.plan/` exists, by a scratch script.
- **Mutations:** one, in Node alone, because it is in a build plugin. None is owed in the three engines.
- **Browsers:** none run. No source, test or style changes.
- **`verify`:** no check is reported on `0d4d20fcb`, whose commits have `[noci]`. Pending.
- **Baselines:** no proposal is owed.

## Not covered

- Whether #949, #950, #976, #978, #992 and #993 close, and the implementer's two open questions, which are the architect's.
- The plugins on Windows. I read the job's definition and not a run of it.
- WebKit's two limits, of #671 and #981, and the chips' behavior in a browser. I read them from their decisions, records and source.
