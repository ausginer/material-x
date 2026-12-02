# PR #338, `RF-157` after the by-name oracle ruling: second recheck

**Files were read at:** `f6d6eb521`, the head of `material-x/checkbox-colors-1` and of PR #338. I read it in slot e without changing anything there. I ran everything in a temporary detached worktree of that commit, which I removed afterwards. **Diff reviewed:** `3b823addd..f6d6eb521`, round 3, all of it: `18f127bdc` (the ruling), `c5cacbc3f` (the implementation) and `f6d6eb521` (`RF-157`'s status sentence).

**Governing record:**

- `RF-157` in [`00-index.md`](../../00-index.md): the architect's ruling dated 2026-11-27, read at `3b823addd`, and the implementer's note after it, from `18f127bdc`.
- The first [recheck](feature-proof-recheck-claude.md) at `2642a3baf`, whose `reviewer-3`, `reviewer-4` and observation the ruling decides.
- Still in force, from the ruling before: a keyboard activation is the pressed state.

**Lens:** a recheck of what round 3 changed. Every claim comes from my own reading or from a run I made, unless it says it is read from the implementer's record.

- **Runs:** in [`checks/recheck-2/`](checks/recheck-2/).
- **Scripts:** in [`probes/recheck-2/`](probes/recheck-2/). The matrix probe and `edit.py` are the first recheck's, unchanged ([`probes/recheck/`](probes/recheck/)).
- **Readings named after a commit** use the head's tree with that commit's `src/checkbox/styles/utils.ts`, `styles/default/tokens.ts` and `styles/default/main.styles.css`. `main` is `aca446b94`, whose checkbox styles are `origin/main`'s (`b8b21286f`). No file under `packages/material-x/src`, `packages/material-x/tests` or `packages/tproc/src` differs between the two.

**Verdict:** round 3 meets the ruling's properties in Chromium, Firefox and WebKit, with one exception.

- **Done as ruled:**
  - The six by-name rows compare with the Material token they name, through `resolveMaterialTokens`.
  - Each append's removal fails its row in each engine, on the drawn colour.
  - Only `selected.hover` ← `unselected.hover` remains of this unit's graph parents, and removing it fails the two hover rows in each engine.
  - Against `main`, the 48-state matrix differs only in the amended table's states.
  - `reviewer-3` and `reviewer-4` are resolved.
- **The exception:** the ruling says that removing `unselected.pressed`'s outline append is equivalent. At this head it isn't (`reviewer-5`, Tier B, routed to the architect).
  - By removing that state's parents, round 3 made the append emit its own `:host(:active)` block.
  - For a host that matches only `:active`, that block is the only thing that draws `on-surface`, in each engine.
  - No row catches its removal.

**CI:** `verify` run 46070770869 on `f6d6eb521`. The affected files pass in its `firefox` and `webkit` jobs. Its `chromium` job fails only `checkbox.visual.browser.test.ts`'s three expected rows, and `verify` fails because of them.

## Scope

- **Read:**
  - Round 3's diff of `utils.ts`, the spec file, `browser-commands.ts`, `visual-contracts.node.ts` and its node test, and the `00-index.md` notes.
  - tproc's `resolveSet` and `resolve` (`packages/tproc/src/resolve.ts`), and how `TokenPackageProcessor.build` resolves an append.
  - The checkbox's `defaultTokens` and `errorTokens`.
  - The compiled sheet at the head, at `3b823addd` and at `main` ([sheet](checks/recheck-2/sheet.txt)).
  - PR #338's title and description.
- **Ran:**
  - The affected files unmutated in Chromium ([run](checks/recheck-2/unmutated.txt)).
  - 9 mutations in Chromium, 8 of them again in Firefox and WebKit ([mutations](checks/recheck-2/mutations.txt)).
  - The matrix in Chromium, at the head, at `main` and at `3b823addd` ([matrix](checks/recheck-2/matrix.txt)).
  - The implementer's `witness.sh` at `main` and at `29f5597d6`, in Chromium ([witness](checks/recheck-2/witness.txt)).
  - A probe of a host that matches `:active` without `:hover` or `:focus-within`, in the three engines ([active](checks/recheck-2/active.txt)).
- **Read from CI:** the unmutated Firefox and WebKit pass ([CI](checks/recheck-2/ci.txt)).
- **Not reread,** because round 3 doesn't change them:
  - The press wave's mechanism and its rows: `tokens.ts` and `main.styles.css` are unchanged since `2642a3baf`. The first recheck's wave mutations stand, and CI passes the Space and pointer rows in the three engines at this head.
  - The radio, which is `RF-158`.
  - The images, which are CI's.
  - Touch, beyond one Chromium case in the active probe.

## The ruling, property by property

### 1. The bridge resolves a named Material token in the package's form

**Holds, by reading and by mutation.**

- **The form.** `resolveMaterialTokens` calls tproc's `resolveSet` on `{ [name]: name }`. `TokenPackageProcessor.build` resolves an append's node with the same `resolveSet`, plus the package's adjusters.
  - The checkbox's one adjuster, `fixFullShape`, touches only `state-layer.shape` entries, so a colour token resolves the same way on both paths.
  - A system colour becomes `CSSVariable.ref(name, light-scheme value, true)`, which is `var(--md-sys-color-…, #…)`. So `resolveComputed` applies to it unchanged.
- **Unknown names.** `resolveSet` drops a token that resolves to `null`, and the bridge then throws `Unknown Material token "…"`.
- **`bridge-raw`** strips the `var()` and returns the fallback hex. It is killed in each engine by the node form row and by the two disabled icon rows. Those rows set `--md-sys-color-surface` to `rgb(4, 5, 6)`, so they read the theme's property and not the fallback.
- **`no-unknown-throw`** is killed by the node row _"should reject an unknown token"_. The command runs in Node, so it has no engine.
- **The command is registered:** `tokenContractCommands` has `resolveMaterialTokens`, and `browser-commands.ts` declares it.

### 2. The six by-name rows compare with the token they name

**Holds.** The spec file's three unselected outline rows name `md.comp.checkbox.unselected.{hover,focus,pressed}.outline.color`. The disabled outline row names `md.comp.checkbox.unselected.disabled.outline.color`, and the two disabled icon rows name `md.comp.checkbox.selected.disabled.icon.color`. Each goes through `namedColor` → `resolveMaterialTokens`.

### 3. The other rows keep `effective`

**Holds.** `color`, `opacity`, `contractColor` and `errorColor` still go through `resolveTokenContract`. Round 3 changes no other row.

### Witness

**Holds in each engine, except for the pressed row's own append, which is `reviewer-5`.**

| Id | Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- | --- |
| `no-uhover-outline` | `unselected.hover`'s outline append removed | **killed:** hovered row | **killed:** the same | **killed:** the same |
| `no-ufocus-outline` | `unselected.focus`'s removed | **killed:** focused row | **killed:** the same | **killed:** the same |
| `no-upressed-outline` | `unselected.pressed`'s removed | **survives**; the sheet loses `:host(:active) { --_outline-color }` | **survives** | **survives** |
| `no-outline-appends` | all three removed | **killed:** hovered, focused and pressed rows | **killed:** the same | **killed:** the same |
| `no-udisabled-outline` | `unselected.disabled`'s removed | **killed:** disabled outline row, `rgb(66, 73, 55)` for `rgb(25, 29, 19)` | **killed:** the same | **killed:** the same |
| `no-sdisabled-icon` | `selected.disabled`'s removed | **killed:** both icon rows, `rgb(255, 255, 255)` for `rgb(4, 5, 6)` | **killed:** the same | **killed:** the same |
| `sel-hover-no-uhover` | `selected.hover` without `unselected.hover` | **killed:** both hover-layer rows, `on-surface` for `primary` | **killed:** the same | **killed:** the same |
| `bridge-raw` | the bridge returns the fallback hex | **killed:** node form row, both icon rows | **killed:** the same | **killed:** the same |
| `no-unknown-throw` | the bridge's throw removed | **killed:** node reject row | (Node only) | (Node only) |

- **Each disabled row fails on the drawn colour,** not because the bridge throws. The assertions compare two colours.
- **The two earlier notes' witnesses still hold.**
  - With `main`'s styles, 12 rows fail: the first note's six, and the six of the second note's rows that `main` draws otherwise.
  - With `29f5597d6`'s styles, the second note's 8 rows fail. Both match the implementer's reading.
- **Repeated in the three engines:** every mutation that removes a required property's mechanism, and `no-upressed-outline`, which the ruling calls equivalent. Each mutation gives the same result in each engine.
- **Read from the implementer's record:** the same mutations in Chromium ([`named-witness.txt`](../../checkbox-colors-1/checks/named-witness.txt)). Each result matches mine.
  - The record says _"without `unselected.pressed`'s alone, no row fails, as the recheck found"_. The row result matches. The recheck's reason doesn't hold here (`reviewer-5`).
  - The note also says that _"`selected.pressed` ← `unselected.pressed` is removed too: without it no row fails"_. Its reading has no run of that mutation: `mutate.sh`'s `sel-pressed-no-upressed` isn't in `named-witness.txt`. The removal meets the property either way, and the matrix covers what it draws.

### The graph parents that no row needs

**Holds.**

- **`createExtensions`** differs from `main`'s only in `selected.hover`'s added parent, `unselectedHover`, and in its comment. That is `git diff aca446b94 f6d6eb521 -- …/utils.ts`; the `errorAllowedTokensSelector` comment changed in an earlier round.
- **The comment** names the remaining parent and why it is there: `unselected.hover`'s selector also matches a selected host and sets the `on-surface` hover layer.
- **The compiled sheet, `3b823addd` → head** ([sheet](checks/recheck-2/sheet.txt)):
  - `:host(:active)` loses `--_state-layer-color: primary` and gains `--_outline-color: on-surface`.
  - `:host(:state(checked|indeterminate):focus-within)` no longer shares the selected hover block's `--_state-layer-color: primary`.
  - Nothing else changes, and no error block changes.
- **The matrix, `3b823addd` → head:** one drawn value changes. The hover layer of a pressed unselected host goes from `primary` back to `on-surface`, `main`'s value, as the ruling says. The `:focus-within` change draws nothing, because a focused host's layer draws the focus layer's own tokens.

### The matrix against `main`

**Holds** ([matrix](checks/recheck-2/matrix.txt)).

- `main` → head reads 46 drawn differences in 48 states. They are line for line the 46 in the implementer's [`matrix.txt`](../../checkbox-colors-1/checks/matrix.txt).
- Every difference is in a state of the amended table: the unselected outline, the press wave, the selected hover layer, and the disabled outline and icon.
- The matrix doesn't contain a host that matches only `:active`. That host draws `on-surface-variant` at `main` and at `3b823addd`, and `on-surface` at the head. That is the table's _"Unselected, pressed"_ row, so the change is the table's (`reviewer-5`).

### `reviewer-4`: the PR's title and description

**Resolved.**

- **The title** now says _"values"_.
- **The description** says _"Every other state draws what it drew before, against `main`"_. The matrix and the active probe agree.
- **Its account of the witness and the graph** matches the runs above: one parent added to `main`'s graph, and _"without all three, the pressed one does too"_.

### Baselines

**Unchanged by round 3.**

- Round 3 changes what a pressed host draws, and no image draws a pressed host (`checkbox.visual.browser.test.ts`).
- CI's `chromium` job fails exactly _"should match the disabled state matrix"_, _"should match the hovered checkbox"_ and _"should match the keyboard-focused checkbox"_. Those rows record `checkbox-disabled.png`, `checkbox-hovered.png` and `checkbox-focused.png`, the three images that the unit names.

## CI

**`verify` run 46070770869** (`pull_request`, head `f6d6eb5217bbadf7834519cffd64f5e3d9ce5ccd`) concludes `failure` ([reading](checks/recheck-2/ci.txt)).

- **`firefox` and `webkit`:**
  - Each job passes.
  - `checkbox.spec.browser.test.ts` (31 rows), `checkbox.browser.test.ts` (15), `focus-layer.spec.browser.test.ts` (74) and `ripple.browser.test.ts` (30) pass in each.
  - `visual-contracts.node.test.ts` runs only in the Node project, in the `chromium` job, where its 7 rows pass.
- **`chromium`:** 3 rows fail, the three visual rows above. Every affected file passes.
- **`verify`** fails on `chromium`'s result alone. As the coordinator says, the owner records those baselines after this recheck.
- **Locally, unmutated, in Chromium:** the five affected files pass, 157 rows.
- **The pull request:** GitHub reports it `MERGEABLE`, and `BEHIND` `main` by two commits (#342 and #301). Neither touches the checkbox, the bridge or tproc.

## Findings

| Id | Tier | Blocks | Owner | Claim |
| --- | --- | --- | --- | --- |
| reviewer-5 | B | not the behaviour, which holds; the pressed outline row doesn't prove its own state until ruled | architect, to rule | Since round 3, `unselected.pressed`'s outline append emits a `:host(:active)` block. That block is the only thing that colours an unselected host matching only `:active`, and no row fails without it, in any engine. The ruling calls the mutation equivalent on the first recheck's evidence, and that evidence no longer holds. |

### reviewer-5 — the pressed outline's own append is no longer equivalent

- **Observed:**
  - At `f6d6eb521`, removing `defaultTokens`' `.append('unselected.pressed', { 'outline.color': … })` (`no-upressed-outline`) removes this block from the compiled sheet ([sheet](checks/recheck-2/sheet.txt), [mutations](checks/recheck-2/mutations.txt)):

    ```css
    :host(:active) {
      --_outline-color: var(--md-sys-color-on-surface, #191d13);
    }
    ```

  - The spec file still passes 31 of 31 in Chromium, Firefox and WebKit.
- **The block is drawn,** in each engine ([active](checks/recheck-2/active.txt)):
  - A consumer prevents `mousedown`'s default, which keeps focus out of the input. A pointer press on an unselected checkbox is then moved outside it while held. The host matches only `:active`.
  - The head draws its outline `rgb(25, 29, 19)`, `on-surface`. Under the mutation it draws `rgb(66, 73, 55)`, `on-surface-variant`, the resting colour.
  - A plain press moved out stays `:focus-within :active`, and a held press stays `:hover :active`. Both draw `on-surface` under the mutation too.
- **The cause, by reading:**
  - At `2642a3baf` and `3b823addd`, `unselected.pressed` extended `unselected.hover` and `unselected.focus`. Its `on-surface` outline was deduplicated against theirs, so the append emitted nothing. The first recheck found the sheet identical, and on that ground it called the mutation equivalent.
  - The ruling removes those parents. Without them, the append's value differs from `unselected.default`'s `on-surface-variant`, so it is kept and rendered under `:host(:active)`.
  - The pressed row's `press` hovers and focuses the host, so `:host(:hover)` and `:host(:focus-within)` give it `on-surface` whatever `:host(:active)` sets.
- **What it contradicts:**
  - The ruling's witness clause: _"the pressed row fails without the three outline appends. Its own append alone is equivalent, as the recheck found"_. The implementer's note repeats it. At this head the mutation changes the sheet, and the drawn colour of a state that the table names (_"Unselected, … pressed"_: `on-surface`).
  - `repo:RD-62`'s mutation set: a mutation that changes a required property's drawn value, in a state the property names, is caught by no row in any engine.
- **What it isn't:** a defect in what is drawn. The head draws `on-surface` for every pressed unselected host I probed, as the amended table asks. Round 3's change for the `:active`-only host goes from `on-surface-variant` to `on-surface`, toward the table.
- **Why it is routed:** the ruling's witness clause decided this mutation's status as equivalent. Whether a row has to cover a pressed host that is neither hovered nor focused, or the record says why not, is the architect's to rule.
- **Tier:** B. No consumer-observable behaviour is wrong. The instrument that the property relies on can't detect the loss of one state's own mechanism.
- **Required property:** in each engine, either a row fails when `unselected.pressed`'s outline append is removed, or the contract says why that state needn't be covered.

## Observations

- **The disabled rows' independence holds** apart from their states' parents. `no-udisabled-outline` and `no-sdisabled-icon` now fail on the drawn colour, where the first recheck said the bridge's throw was what protected them.
- **`mutate.sh`'s `sel-pressed-no-upressed`** can't apply at this head, because `unselectedPressed` no longer exists. It is a record of round 3's pre-removal state, not a defect.

## Queue

- **`reviewer-5` waits on the architect.** `RF-157`'s required behaviour holds in the three engines.
- **The three baselines** are the owner's, as the coordinator says. After them, `verify` on the head is the gate.
- **#331** closes with #338.
- **No open issue's description stops holding because of this record.**
