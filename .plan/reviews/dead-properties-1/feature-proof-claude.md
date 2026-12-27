# PR #1112, two dead CSS properties and two rows of the list items: feature proof

**Files were read at:** `0d9741fb6071c05812a78d69d804c80714c516a1`, the head of `material-x/dead-properties-1` and of PR #1112. **Change reviewed:** against its base `a9eb83e08`.

**Governing records:** #1111 r0, and #1069 r2 with [`repo:RD-234`](../../decisions/RD-234.md) properties 2 and 4 at `d1589f5ee`.

**Lens:** feature proof.

**Verdict: no findings in what was read at `0d9741fb6`.** The properties of both issues hold, and each new row fails on the mutation that it is for. The verdict for the unmutated pass in Firefox and WebKit waits for `verify` run `51814556954`, which was in progress on this head.

## Scope

- **Read:** the whole diff, both contracts, and the source of the items' two press listeners.
- **Ran, in a separate worktree at the head:** `css-properties.node.test.ts` unmutated and with seven mutations, each with the package's own build. The 15 test files in `tests/list` and `tests/icon` unmutated in Chromium, 1251 rows passed. #1069's two mutations in the three engines, one engine at a time. Lint, the format check and the typecheck of material-x, which pass.
- **Mutations read from the implementer's record alone:** none.
- **Baselines:** no proposal is recorded and none is owed, because every built sheet is identical to the base's.
- **Not covered:** the unmutated pass in Firefox and WebKit, which is CI's, and the visual rows. Other sessions ran tests in the container during the runs.

## #1111 property 1: neither name is in the package

- **The names are gone.** Neither is in `packages/material-x` outside `node_modules`, in the source or in a fresh build. In the rest of the repository, only records in `.plan/` name them.
- **The manifest** lists `--md-list-container-shape` alone for `mx-list` and `mx-sortable-list`, and `--md-icon-font` alone for `mx-icon`.
- **What is drawn doesn't change.** The builds of the base and of the head differ in the manifest, the source maps, and lines of declarations and JSDoc that have the two names. No built sheet and no executable line differs.

## #1111 property 2: each offered name is read by a rule

The rows read 58 documented names and all 61 typed names of the source, from a build that the run makes first.

| Mutation | Documented row | Typed row |
| --- | --- | --- |
| None | passes | passes |
| The source of `a9eb83e08` | fails on both names | fails on both names |
| `--md-icon-size` in the JSDoc alone | fails | passes |
| `--md-icon-size` in the type alone | passes | fails |
| `--md-icon-size` in both, and in the icon's sheet only as `var(--md-icon-size)` in a comment and as a declaration | fails | fails |
| `--md-icon-size` in both, and read by the icon's `font-size` | passes | passes |
| `var(--md-list-container-shape)` removed from both of the lists' sheets | fails | fails |

**The row's limit:** it searches all the sheets of the package together. With the last mutation in the default sheet alone, both rows pass, because the sortable list's sheet still reads the name for its drop zone. The contract asks for a rule of the package's styles, and the pull request states the limit, so this isn't a finding.

## #1069: the two rows

Both rows press with a real mouse on `mx-list-button-item`, with the focus on a text field outside the list. The mutations are `30` and `31` of the [second recheck of #1055](../item-press-focus-1/probes/recheck-2-mutations.txt), each applied alone to `ListInteractiveItemCore.ts`. In each run the row in the table is the only one that fails, and the text field has the focus in its message.

| Mutation | The row that fails | Chromium | Firefox | WebKit |
| --- | --- | --- | --- | --- |
| Every element with `aria-disabled="true"` is something disabled | the toolbar | 1 of 116 | 1 of 116 | 1 of 116, 4 skipped |
| A link with `aria-disabled="true"` takes no focus | the link | 1 of 116 | 1 of 116 | 1 of 116, 4 skipped |

The items' source doesn't change in this unit.
