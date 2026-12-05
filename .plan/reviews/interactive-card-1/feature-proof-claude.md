# `mx-link-card` and `mx-button-card` (RD-120, #533) — feature proof

**Files were read at:** `99f3c4dd2`, the head of #547 (`material-x/interactive-card-1`), in slot h. The base is `4fbd20e92`, the plan's commit, whose package source is `origin/main`'s at `801b1a758`. Mutations were written into slot h's `src/card` and restored after each run. Browsers: Playwright's Chromium, Firefox and WebKit, one engine at a time. No other test run was going on, though other sessions' idle `chrome-devtools-mcp` browsers were open.

**Subject:** [`repo:RD-120`](../../decisions/RD-120.md), the [plan](../../interactive-card-1/interactive-card-plan.md) with its readings and rows, the [report](../../interactive-card-1/interactive-card-report.md) with its [witnesses](../../interactive-card-1/checks/witnesses.txt), the diff `origin/main...99f3c4dd2`, and the baselines proposal #548. `repo:RD-125` (#551, not merged) is read as the owner's new rule.

**Verdict: not accepted.** `verify` failed on `99f3c4dd2`, and three of my findings are its failures:

- `reviewer-1`, tier A: the button card's width isn't `mx-card`'s. In Firefox it is as wide as its content, and in Chromium and WebKit a flex container stretches it.
- `reviewer-2`, tier B: neither element has a row in the axe file.
- `reviewer-3`, tier B: the pointer-focus rows expect that WebKit doesn't focus a pressed card, and WebKit does.

`reviewer-4`, tier C, is the report's size rows. The rest of `RD-120` holds in the three engines, as far as the rows and the mutations show it. The seven baselines in #548 show no defect.

## Scope

**Covered.**

- **Source:** `InteractiveCardCore.ts`, `link-card.ts`, `button-card.ts`, both templates, `styles/interactive/`, the entries (`files.json`, `package.json`, `react.ts`, `preflight-restore.css`), the JSDoc and `interactive-card.mdx`. `mx-card`'s files are unchanged in the diff (IC-6).
- **Rows:** the behavior files, the contract file, the visual file and the `traits-baseline` snapshot, read against IC-1 to IC-6.
- **CI:** `verify` run 47538923904 on `99f3c4dd2`, from its job logs.
  - `chromium` failed on `tests/axe.browser.test.ts` (`reviewer-2`) and on the seven visual rows. Those have no baselines at the head: #548 proposes them.
  - `firefox` failed on four rows of the contract file (`reviewer-1`), and `webkit` on six (`reviewer-3`).
  - The behavior files and `mx-card`'s files pass in the `firefox` and `webkit` jobs.
- **Local, unmutated:** in Chromium, the two behavior files, the contract file, `mx-card`'s two files, `traits-baseline` and the `preflight-restore` node test: 220 rows pass. `tests/axe.browser.test.ts` in Chromium fails as in CI. In Firefox and WebKit, the five card files fail as CI's jobs do: 4 rows in Firefox and 6 in WebKit, all in the contract file.
- **Mutations in the three engines:** 14, in [`checks/mutations.txt`](checks/mutations.txt) with the script that applies them. Table below.
- **A probe of my own,** [`probes/width-probe.browser.test.ts`](probes/width-probe.browser.test.ts) ([readings](checks/width-probe.txt)): the three elements' width in a block, a flex row, a centred flex column and a grid, in the three engines.
- **Size:** built and measured at the base and the head ([`checks/size.txt`](checks/size.txt)).
- **The baselines,** inspected by me, because `RD-112`'s `baselines` agent isn't on `main`: below.

**Not covered:** the accessibility tree in Firefox and WebKit, forced colors in WebKit, Safari, touch, and screen readers, as the plan's _Not read_ says. I didn't build Storybook. CI's `docs` job passed.

## Mutations

Each mutation alone, then the two behavior files and the contract file. _New_ counts the rows that fail and that the engine's unmutated run passes. All the implementer's nine are repeated, because each removes a property's mechanism, and focus, hover, `:active`, forced colors and the paint order are mechanisms that engines implement differently. The last five are mine.

| Mutation | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| The link card's inline padding 1px more | 6 | 6 | 6 |
| The outline as a border on `.host` | 22 | 22 | 20 |
| The outline as an inset shadow on `.host` | 18 | 17 | 16 |
| The outline element under the content (`z-index: -1`) | 2 | 1 | 2 |
| The hovered group left out | 6 | 6 | 6 |
| The pressed group left out | 6 | 6 | 6 |
| The focused group's tokens left out | 12 | 12 | 10 |
| `:focus` in place of `:focus-visible`, in the three rules | 8 | 8 | 2 |
| The slot without `border-radius: inherit` | 2 | 2 | 2 |
| `button.host` without its `inline-size` | 4 | 0 | 4 |
| `:host` without `display: contents` | 10 | 10 | 10 |
| The slotted divider's negative margin removed | 2 | 2 | 2 |
| `delegatesFocus: false` | 0 | 0 | 0 |
| `useFocusForwarding` removed | 5 | 5 | 5 |

- **WebKit's lower counts** are the forced-colors rows, which WebKit skips as the divider's do.
- **Firefox's 17 and 1** are the button card's full-bleed row, and **its 0** the three fill rows. All four fail unmutated (`reviewer-1`).
- **WebKit's 2 for `:focus`** is `reviewer-3`. The six pointer-focus rows fail unmutated. Under the mutation they fail with `outline: 'solid'` where the unmutated run fails with `'none'`, so the rows would catch it if their engine premise held.
- My `:focus` mutation also replaces the outlined outline colour's `:focus-visible`, so it fails two more rows than the implementer's.
- **`delegatesFocus: false` survives in the three engines:** see the observations.

## Findings

### reviewer-1 — tier A: `mx-button-card` isn't as wide as `mx-card` in Firefox, nor in a flex container in Chromium and WebKit

- **Current behaviour.** `button.host` declares `inline-size: -webkit-fill-available`, then `-moz-available`, then `stretch`, because HTML renders a `<button>` with an `auto` width at its content's width. Probe, with the content _Short_:
  - **Firefox 159:** `CSS.supports('inline-size', 'stretch')` is false, and the two prefixed values parse. In a 400px block the button card is 71px wide, where `mx-card` and `mx-link-card` are 400px. CI's `firefox` job fails the three _"should fill its container as mx-card does"_ rows (`expected 32 to be 400`). It also fails the button card's _"should be drawn over a direct child at the edge"_, whose pixel lies outside a 32px card.
  - **Chromium and WebKit:** in a block and in a grid the three agree. In a 600px flex row beside a 100px item, the button card is 500px and the other two 70px. In a column with `align-items: center`, it is 400px and they are 70px. In a 900px row beside an `mx-card` and an `mx-link-card` of 70px each, it is 759px. Two button cards in a row are 373px each, whatever their labels, where two `mx-card`s are 70px and 84px.
- **Requirement.** `RD-120` property 2: the native element is the card's box, and the card is `mx-card`'s variants as a link or a button (property 1). The unit's own row says _"should fill its container as mx-card does"_, and `mx-link-card` does so in the three engines. A page that swaps a link card for a button card, or puts both in one row, gets another layout. The report's _Not read_ names both cases.
- **Evidence.** [Probe readings](checks/width-probe.txt). CI run 47538923904, job `firefox`, reproduced locally in Firefox. The `inline-size` mutation fails 4 rows in Chromium and WebKit, and none in Firefox, where they already fail.
- **Required property.** The button card's box takes the inline size that `mx-card`'s takes in the same container, in each engine at `RD-20`'s floor, or the decision says where it differs.
- **Routing.** The implementer's, since the plan left the mechanism to the implementer. If that width can't hold in an engine at the floor, the plan's stopping boundary sends it to the architect, who also decides whether it is part of IC-2.

### reviewer-2 — tier B: neither element has a row in `tests/axe.browser.test.ts`, so axe has run on neither, and Chromium's `verify` fails

- **Current behaviour.** _"should have a row for each element that a runtime entry defines"_ fails in CI's `chromium` job and in my local Chromium run. `ROWS` has no `mx-link-card` and no `mx-button-card`, which `files.json` now defines. So axe-core has checked neither element, in any state or with inert content.
- **Requirement.** The file's header: _"A new element or state takes a row in `ROWS`, in one fixture of its own"_. Nothing is accepted until `verify` passes (`test-architecture.md`, _Engines in development and in review_).
- **Why it is a problem.** Axe's coverage of every defined element is the instrument the repository relies on for the rules it checks. The report's Chromium runs covered the card files and `traits-baseline`, not this file, which tests what the new entries define.
- **Required property.** Each element has its rows in `ROWS`, and the file passes.

### reviewer-3 — tier B: the pointer-focus rows expect that WebKit doesn't focus a pressed card, but WebKit does

- **Current behaviour.** _"should draw no focus indicator on a focus from a pointer press"_ expects `focused: server.browser !== 'webkit'`, with the comment _"WebKit doesn't focus a link or a button that a pointer presses."_ In CI's `webkit` job and in my local WebKit run, the six rows fail with `expected { focused: true, outline: 'none' } to deeply equal { focused: false, outline: 'none' }`.
- **Why it is a problem.** The property holds in WebKit, since no indicator is drawn, but the row fails, so `verify` fails. The row also leaves the property without a passing row in WebKit: the `:focus` mutation fails these rows with `outline: 'solid'`, and the unmutated run fails them too. The engine premise was written without a WebKit run.
- **Required property.** The row's expectation in each engine is what that engine does, and the row passes unmutated in each engine and fails under the `:focus` mutation.

### reviewer-4 — tier C: the report's size rows don't reproduce

- **Current behaviour.** The report gives `card/link-card` 3711 B, `card/button-card` 3609 B, and `complete` 41255 B at the base and 41492 B at the head, +237 B. Built and measured in slot h, I read 3399 B, 3314 B, 40775 B and 40962 B, +187 B. `card/card` is 1303 B in both readings, at the base and at the head, so IC-6 holds.
- **Why it is a problem.** The record's numbers can't be compared with a later measurement. No limit applies before the first release (`repo:RD-24`).
- **Required property.** The report's size rows are the measurement at the head and the base.

## The baselines proposal #548

#548, base `material-x/interactive-card-1`, recorded commit `3147e8238` (_record on GitHub's runner at 99f3c4dd2_), adds seven images and changes none. All are new, so none was compared with a base version. I read each image against the plan's visual row and `m3-spec/pages/components/cards.md`: _Elevated card states_ (figure `specs-3`), _Filled card states_ (`specs-6`), _Outlined card states_ (`specs-9`), which I downloaded and opened, and _Cursor_. Colours and sizes are the contract rows' subject, not the images'.

| Image | What it shows | Verdict |
| --- | --- | --- |
| `link-card-enabled` | The three variants side by side, each with an inert `mx-button` _Get started_ and the label _Buttons_: filled on the darkest container, elevated with a shadow, outlined with a 1px outline. The label is in the page's text colour and has no underline | approve |
| `link-card-hovered-filled` | The filled card hovered: a darker layer and a small shadow, as `specs-6` draws its hovered card | approve |
| `link-card-hovered-elevated` | The elevated card hovered: a darker layer and a deeper shadow | approve |
| `link-card-hovered-outlined` | The outlined card hovered: a layer, the outline unchanged, and a small shadow, as `specs-9` draws | approve |
| `link-card-focused-filled` | A ring outside the container with a gap, following its corners, and a darker layer | approve |
| `link-card-focused-elevated` | The same ring on the elevated card | approve |
| `link-card-focused-outlined` | The ring outside, and the outline darker inside it, as `specs-9` draws a focused outlined card | approve |

The inert `mx-button` shows no hover in the hovered images, as IC-5 says. Each hovered or focused image holds one card in a three-column fixture, so two thirds of it is empty, which is the fixture's choice. CI's visual rows fail at `99f3c4dd2` only because these baselines aren't yet on the branch.

## Observations, not findings

- **`delegatesFocus: false` changes no row in the three engines.** `RD-120` property 2 says that the shadow root delegates focus. Clicking the card, Tab and `focus()` behave the same without it: the native element covers the whole card, and `FocusForwarding` forwards `focus()`. I found no case that tells the two apart. Whether the property is meant to be observable is the architect's question, if anyone's.
- **Both new elements have the cursor `auto`,** in the three engines, because `.host` has `all: unset` and sets no cursor. Over the card's text that is the text cursor. The library's other native containers set `cursor: default`, `mx-link-button` and the list's link item among them. Material's _Cursor_ section asks for a hover state only, so no requirement is broken.
- **`repo:RD-125`:** the unit's script and styles read the host, the shadow tree and `::slotted(mx-divider…)`, a directly assigned element, and nothing else. The slot's `--_level` and `--_container-color` resets reach nested content by inheritance, which `RD-120` property 7 keeps until `RF-122`'s repair, as on `mx-card`.
