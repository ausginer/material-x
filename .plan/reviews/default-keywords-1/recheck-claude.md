# Every other component's default has a keyword — recheck

**Files were read at:** `3aff2869f` (`material-x/default-keywords-1`, slot `i`, clean, equal to `origin`), the head of #889. **Diff reviewed:** `f40e74d7b` to `3aff2869f`, after the [feature proof](feature-proof-claude.md) at `690f2bdea`. **Requested by** the coordinator.

**Governing records:** the plan's [_Ruling on the feature proof_](../../default-keywords-1/default-keywords-plan.md#ruling-on-the-feature-proof) at `97f417b07`, which says that `reviewer-1` holds under `repo:RD-194` property 3 and lists what the branch owes; the implementer's [note](../../default-keywords-1/default-keywords-note.md) at `3aff2869f`.

**Lens:** a recheck limited to `reviewer-1`. I changed nothing in the tree.

**Verdict: `reviewer-1` is repaired, and the head is accepted for it. `verify` on `3aff2869f` is pending: no run for that head had started when I read CI.** Nothing is accepted for merging until `verify` passes on the head (`repo:RD-15`).

## Scope

**Covered.** The diff from `f40e74d7b` to `3aff2869f`: `fab/extended-fab.stories.tsx`, one line of the note, and the architect's ruling with its `checks/lightningcss-state-default.txt`. The material-x typecheck, and the format and lint of the changed story.

**Not covered.** Everything that the feature proof read and that the diff doesn't change. The diff changes no source file that a row tests, so I repeated no row and no mutation. The `:state(default)` ruling owes no change to the branch, and I didn't review it.

## What the ruling owes, item by item

| Owed | Reading at `3aff2869f` |
| --- | --- |
| The Playground's `extended` control offers `none`, `open` and `closed`, in `FABExtended`'s order, and passes the chosen one as it is | Holds. `argTypes.extended.options` is `['none', 'open', 'closed']`, in the order of `FABExtended`, `'none' \| 'open' \| 'closed'`. `render` passes `extended={extended}` to `mx-fab`, and `PlaygroundArgs.extended` is `FABExtended`. |
| The default arg for `extended` stays `open` | Holds. `args.extended` is `'open'`. |
| The story's other exports and `ControlledFABExtended` don't change | Holds. The story's whole diff is the one `options` line. |
| Typecheck, format and lint | Hold. `aube exec just typecheck` in material-x, the stories included: exit 0. `oxfmt --check` and `aube exec just lint` on the story: clean. |
| The note says in one line what changed and why | Holds. The note's _Commits_ list adds one item for `reviewer-1`. It names the three keywords and their order, the reason from the ruling, and the default arg. |
| `verify` passes on the head | Pending. `gh pr view 889` shows no checks at `3aff2869f`, and `gh run list` shows no run for it. A run for `f40e74d7b` was still in progress. |

## Findings

None. The recheck found no new defect in the diff.
