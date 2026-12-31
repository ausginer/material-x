# #930, the project's documents: recheck

**Files read at `8b5f282c1`**, the head of `repo/project-docs-1` and of #930, in slot m. Diff rechecked: `7ea87f9f6..8b5f282c1`, which is the architect's ruling on reviewer-8 (`527e8330c`) and the repair of reviewer-1 to reviewer-8 (`8b5f282c1`). It changes four Markdown files.

Written by the reviewer on 2026-12-22.

**Governing records:** the [review](review-claude.md) at `04646e706`; [the amendment of line 15](../../aria-own-value-1/aria-own-value-plan.md#amendment-of-line-15-a-switch-in-a-group); `repo:RD-113` property 4.

**Verdict: accepted at `8b5f282c1`, on the condition that `verify` passes there.** The eight findings are resolved, and the recheck has no new finding. `verify` run 51002830341 was still running when this was written.

## The findings

- **reviewer-1, resolved.** Step 5 says that a package's typecheck reads only the root program's files that its own configuration files import, directly or through another file. That agrees with [reading 1](checks/reading.txt), and the configuration files that it depends on haven't changed since. A search of the packages' other TypeScript and Astro files found no import of a file in `.scripts/` or `.storybook/`, or of a root configuration file.
- **reviewer-2, resolved.** The bullet names the slider's accessibility tree in Safari and a screen reader, which are what wasn't read.
- **reviewer-3, resolved.** The paragraph names the search view beside the text fields and the slider, and cites `RD-113` property 4. The search view's source has no `populated` state and sets no form value, as the paragraph says.
- **reviewer-4, resolved.** The sentence on `RF-50` is gone.
- **reviewer-5, resolved.** The sentence gives the sheet to `mx-card` and `mx-list-item`. Only `card.ts` and `list-item.ts` import it.
- **reviewer-6, resolved.** The sentence says that each native container's constructor finds its native element as `.host`. The constructor of each of the 17 elements that the document lists as native containers does.
- **reviewer-7, resolved.** `@ydinjs/macros` is among the build-time packages, and its manifest says that it is private. The four packages that name their entries in `tsdown.config.ts` are the four whose file doesn't import `files.json`.
- **reviewer-8, resolved.** The bullet has the amendment's words exactly, and they hold in the source:
  - the `checked` callback writes the custom state, the button's own `aria-checked` and the form value, and the `value` callback writes the form value;
  - a group gives its `value` when a switch joins and when that `value` changes, and the switch sets `checked` from it (`SwitchCore.ts`, `useGroupMember.ts`).

## Scope

- **Read:** each changed sentence and the rest of its paragraph, against the source, the manifests and the records above.
- **What carries:** the change touches nothing else, so the rest of the review at `04646e706` stands, with its limits.
- **Not in this unit:** the coordinator sends to #934 that the controlled principle's paragraph lists `open`, while three elements own their open state.
- **No engine run, mutation or baselines proposal is owed.** The unit changes only Markdown.

## Left for the architect

The amendment says that the JSDoc of `useSwitchBehavior` is wrong too: the form value follows `checked` _only_, where it also follows the switch's own `value`. The source at this head still says so. The amendment leaves it out of this unit and names no issue for it. It outlives the branch, so it needs one.

## Checks

- `oxfmt --check` on the four files, and `git diff --check 7ea87f9f6 8b5f282c1`: clean.
- A script resolved the relative links and the heading anchors of the four files. The one that doesn't resolve is in the plan's item 9, which quotes the text of a pull request description, and it is older than this change.
