# #673's recheck: `mx-snackbar` after the feature proof

The recheck of pull request #673 (`Fixes #669`) against Mx Reviewer's [feature proof](feature-proof-claude.md) at `38c64abc8`. **Files read at `fb3727074`**, the head of `material-x/snackbar-1` when the coordinator's task was sent, from `origin`, in slot d with a detached head, after `aube exec nx run-many -t build`. The governing records are [`repo:RD-152`](../../decisions/RD-152.md) and the [plan](../../snackbar-1/snackbar-plan.md), both as amended a third time at `fb3727074`. Mx Reviewer is on #677, so I took this recheck, on the coordinator's task. Written by Mx Reviewer D on 2026-12-10.

The remediation since the proof:

- `ce79e275b`: S16's rows and `snackbar.mdx`'s snippets (`reviewer-3`, `reviewer-1`);
- `216511e78`: the JSDoc's order in `snackbar.ts`, for #677 (#676);
- `fb3727074`: records only, `RD-152` property 3's WebKit exception (`reviewer-2`).

The implementer's record is the [report](../../snackbar-1/snackbar-report.md)'s _Remediation of the feature proof at `38c64abc8`_, with [`checks/feature-proof-remediation.txt`](../../snackbar-1/checks/feature-proof-remediation.txt).

**Verdict: the three findings are resolved, and `verify` passes every engine at `fb3727074`.**

- Its `static` job fails only on two of the proof's own probe files, which the repository's formatter flags.
- This recheck's commit formats them and changes nothing else in them.
- Acceptance waits for `verify` to pass on that commit, the new head.

## Scope

- **Read:**
  - `ce79e275b` and `216511e78` in full;
  - `RD-152`'s and the plan's third amendment;
  - the architect's [probe](../../snackbar-1/probes/webkit-form-associated.ts) and its [readings](../../snackbar-1/checks/webkit-form-associated.txt).
- **Ran,** in slot d at `fb3727074`, one engine at a time with no other vitest running ([readings](checks/recheck-fb3727074.txt)):
  - S16's rows unmutated: 3 runs in Firefox, and 1 each in Chromium and WebKit;
  - the proof's two mutations that S16's rows catch, `endauto` and `60ch`, in the three engines, with the proof's [script](probes/mutations.py);
  - `snackbar.mdx` through Storybook's MDX compiler with the proof's [script](probes/mdx-snippets.mjs.txt), every exported snippet, after two passes of `just fmt`;
  - WebKit's tree of the status region with the proof's [probe](probes/snackbar-status.ts), with an `mx-button` and with a native `<button>` as the action. For the second, the copy read the snackbar's markup from the environment;
  - the built `custom-elements.json`'s `mx-snackbar` entry.
- **Read from CI:** `verify` [48535176732](https://github.com/ausginer/material-x/actions/runs/48535176732), `pull_request`, on `fb3727074`.
  - `chromium`, `firefox` and `webkit` pass, and so do `measurements` and `docs`.
  - Every affected file passes in each engine, with the skips that the proof names:
    - `tests/snackbar`'s three files;
    - `reduced-motion`, `core/hidden`, `traits-baseline`, and `axe` in Chromium;
    - `support/visual-contracts.node`.
  - `static` fails at `fmt-check` on `.plan/reviews/snackbar-1/probes/snackbar-status.ts` and `webkit-status-control.ts`, which `38c64abc8` added. It failed the same way in run 48534718652 on `216511e78`.
- **Not run again:** the proof's other 24 mutations. The remediation changes no source that they mutate: `snackbar.ts`'s change moves JSDoc only, and its text is unchanged.
- **Baselines:** no proposal is owed, and none is inspected.
  - #673 has no `record-baselines` label, and no image changes after #674's merge at `450813d54`.
  - The template change of `36ee708fb` left V1 to V8 holding: in run 48535176732's `chromium` job, `snackbar.visual.browser.test.ts` passes its 8 rows. The proof read the same on `c522fa789`.

## The findings

### reviewer-3, tier B: S16's RTL short-line row fails in Firefox. Resolved

- **Row.** S16's short-line rows now compare the start and bottom distances with `drawn()`, that is `expect.closeTo(value, 1)`: within 0.05 px.
- **Readings:**

  |  | Chromium | Firefox | WebKit |
  | --- | --- | --- | --- |
  | unmutated | 10 of 10 pass | 10 of 10 pass, in 3 runs of 3 | 10 of 10 pass |
  | `endauto`: the end margin `0`, not `auto` | the RTL short-line row fails | the RTL short-line row fails | the RTL short-line row fails |
  | `60ch` removed | both long-line rows fail | both long-line rows fail | both long-line rows fail |

  `verify` on `fb3727074` passes the spec file in the three engines. This meets the required property: the rows pass where the engine lays the container out 24 px from the start and bottom edges, and they fail with the end-margin mutation. The implementer's reading agrees.

### reviewer-1, tier B: the placement and shortcut snippets shown broken. Resolved

- **Readings.** Compiled by Storybook's MDX compiler, `placeSnippet` is two rules, each after its own `/* … */` comment, line by line. `shortcutSnippet` is two comment lines followed by the listener. Each of the page's 13 snippets compiles to the code it was written as. After two passes of `just fmt`, `snackbar.mdx` is byte for byte unchanged.
- **The formatter's defect.** That oxfmt rewrites Markdown-looking text after a blank line in an `export`'s template literal is #678, outside this unit, as the coordinator relays.

### reviewer-2, tier A plausible: WebKit keeps the slotted `mx-button` below the closed region. Ruled, nothing owed

- **The ruling.** `RD-152`'s third amendment states WebKit's exception for a slotted form-associated custom element whose box is `display: contents`, and owes no repair. The plan's _Engines_ paragraph asks the proof to read WebKit's closed region with a native `<button>` as the action too.
- **Readings in WebKit 27.2,** each in the proof's 8 states:
  - **With `mx-button`:** before the first opening, nothing is below the host. After an opening and a closing, the `group` of `<mx-button slot="action">` is below it, and nothing is below that. This stays after 3 s, without the exit transition, and after a second opening. That is the exception as stated.
  - **With a native `<button>`:** nothing is below the host while the snackbar is closed, before or after an opening. While it is open, the text's slot and the _Undo_ button are below the host.

  The plan's reading is met, and so is property 3 as amended.

### The JSDoc for #677 (#676), `216511e78`

`@tag` and `@summary` follow the description, and `@description` is gone. The built manifest's `mx-snackbar` still has its summary, one paragraph, and the full description. #677's rows aren't on this branch, so this recheck doesn't run them.

### The review's own probes, not a finding

`38c64abc8` committed `probes/snackbar-status.ts` and `probes/webkit-status-control.ts` unformatted. That is the only cause of `static`'s failure. As the coordinator asked, this recheck's commit formats them with `oxfmt`, which changes only layout, and `oxfmt --check . '!packages/**'` then passes.

## Next

- `verify` on this recheck's commit. When it passes, I expect #673 to be accepted. Arming it is the coordinator's.
