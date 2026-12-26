# The site's search and the Enter of an input method (#1095): feature proof

**Verdict: no findings at `c14454d34`. `verify` is still open.** Both properties of #1095 hold in Chromium, Firefox and WebKit. When this was written, the `chromium` and `firefox` jobs of [run 51801153368](https://github.com/ausginer/material-x/actions/runs/51801153368) had not ended. Its `webkit`, `static`, `docs`, `windows` and `measurements` jobs had passed. Nothing is accepted until that run passes.

- **Read at** `c14454d34747683bc2d673d5c4e5641e2e5dcaa2`, the head of `repo/site-search-ime-1` and of #1101, by the reviewer on 2026-12-25.
- **Against** #1095 revision 0 and the [plan](../../site-search-ime-1/site-search-ime-plan.md). One architect session wrote the plan and the code, so I read its records as claims.
- **Scope:** the listener in `search-results.ts`, the two new rows, the rest of `search.node.test.ts`, and the plan's reasons.
- **Not covered:** a real input method, and Safari itself. #1096 isn't part of this unit.

## The required properties

| Property | State | Evidence |
| --- | --- | --- |
| 1. An Enter that confirms a composition doesn't leave the page | holds | In the three engines, a dispatched Enter starts no navigation with `isComposing` and 229, with `isComposing` and 13, or with 229 alone. In Chromium, neither does an Enter during a composition through CDP |
| 2. Any other Enter opens the first result, also the first one after a composition | holds | A real Enter opens it in the three engines. In Chromium, so does the first Enter after the composition is committed |

The [readings](checks/readings.txt) have each run, and the [probe](probes/enter-forms.ts.txt) has the dispatched forms.

**The whole file, unmutated:** 16 of 16 rows pass in Chromium. In Firefox and WebKit 15 of 15 pass, and the row with CDP is skipped. I read both locally, because CI's jobs had not ended. The `webkit` job then passed, this file with it, 15 rows and one skipped.

## Mutations

I changed the built listener. The first four ran in the three engines, and no mutation was only read from the author's record.

| Mutation | Row with CDP (Chromium only) | Row with key code 229 | Existing row of Enter |
| --- | --- | --- | --- |
| No check, as on `main` | fails | fails | passes |
| `isComposing` alone | passes | fails | passes |
| `keyCode` 229 alone | fails | passes | passes |
| No Enter opens the result | fails | passes | fails |
| No Enter opens the result once a composition has ended, in Chromium only | fails | passes | passes |

- **Each engine gives the same result** for the rows that it runs.
- **`keyCode` 229 alone passes every row in Firefox and WebKit.** That isn't a finding: #1095 asks for the row that catches it through CDP, which only Chromium has. My probe catches it in both.

## The plan's reasons

- **Safari's order of events** is as the plan says. WebKit's bug 165004 is closed as a duplicate of 311717, whose repair 317127 turned off on 2026-06-15. `InputMethodUsesCorrectKeyEventOrder` is `false` on WebKit's `main` today.
- **The precedent in `@ydinjs/drag`** exists as cited, in the source and in the row.
- **`repo:RD-139` property 9** says "Enter in the field follows the first result", and doesn't mention a composition. I read that as the visitor's own Enter, so I report no contradiction.
- **Baselines:** the unit changes nothing that a visual row draws, and there is no proposal to inspect.
