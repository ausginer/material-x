# A rule that names what it animates and sets no duration — implementation report

#651 r4, implemented from `833250ec8` on `vite-custom-element-assets/motion-property-only-1`. [`repo:RD-148`](../decisions/RD-148.md) is unchanged: properties 2 and 4 stand, and #651's property 1 adds to property 4's refusals. Q1 is (a): a rule that sets a duration and no delay builds. Q2 is (a): the elevation sheet's rule is deleted.

## What changed

- **`packages/vite-custom-element-assets/src/css/motion.ts`.** In each rule's own cascade, the visitor notes, for transitions and for animations separately, whether the rule sets a duration (the shorthand or the duration longhand). It also notes the first declaration that names what the rule animates: `transition-property` or `animation-name` with a name other than `none`, or `animation-iteration-count`. When there is such a declaration and no duration, the build fails. The error names the file and that declaration. A nested block is its own rule, as for property 4. The error text of a parsed `animation-iteration-count` now prints its counts, which the old printer left empty.
- **`packages/material-x/src/core/styles/elevation/elevation.styles.css`.** The `:host { transition-property: --_level }` rule is deleted, and the sheet sets no `transition` or `transition-*` (property 3). No other declaration took its place. The diff only removes those four lines.
- **`packages/vite-custom-element-assets/tests/motion.node.test.ts`.** This file has property 1's rows, as below. One earlier row, _a duration longhand in nested declarations that name no properties_, had an outer rule of `transition-property: scale`, which property 1 now refuses first. Its outer rule is now `transition: scale 0s`, so the row still reaches the nested `transition-duration`.
- **`packages/material-x/tests/reduced-motion.browser.test.ts`.** The new describe is _#651 property 2: the hosts of the cards_. It mounts `mx-card` in each variant, and `mx-button-card` and `mx-link-card` in each variant, at rest and hovered: 15 rows. It reads only the host's own transitions and finite animations, with and without `reduce`, and finds none that takes time.

## Witnesses

| Property | Witness | Result | Check |
| --- | --- | --- | --- |
| 1 | The four refusal rows of r4, two of them `transition-property` (top level and nested), one `animation-name` and one `animation-iteration-count` | Each fails the build at the head, naming `case.css` and the declaration. With `833250ec8`'s visitor, each of the four builds, so the row fails. | [base](checks/visitor-rows-base.txt): 4 failed, 26 passed. [head](checks/visitor-rows-head.txt): 30 passed |
| 1 | `:host(:hover) { transition-property: none }` | Builds and is left as written | the same files |
| 1 | `:host { transition: opacity 1s 1s } :host(:hover) { transition-property: scale; transition-duration: 1s }` | Builds, and the second rule's duration is `calc(1s * var(--_motion, 1))` | the same files |
| 2 | The reduced-motion file, Chromium: the button, FAB, list item and menu rows, and the 15 card-host rows | 80 passed | below |
| 2 | Mutation: `833250ec8`'s visitor, plus `transition: --_level 1s` added to the elevation `:host` rule | All 15 card-host rows fail. For example: `expected { 'mx-card --_level': 1000 } to deeply equal {}` | [card-hosts-mutation.txt](checks/card-hosts-mutation.txt) |
| 3 | The head's visitor, with the elevation rule as at `833250ec8` | The material-x build fails: `elevation.css: a rule that names what it animates and sets no transition duration takes another rule's duration, in "transition-property: --mx-sm"`. The head builds. | [build-elevation-rule-restored.txt](checks/build-elevation-rule-restored.txt) |

The whole material-x suite passed in Chromium after `nx run-many -t build` at the head: 133 files, 7236 passed and 13 skipped ([material-x-chromium.txt](checks/material-x-chromium.txt)). The `vite-custom-element-assets` suite also passed: 2 files, 42 tests. CI runs Firefox and WebKit.

**The error names the declaration as the build renamed it.** The file is `elevation.css`, and `--_level` is `--mx-sm`, because the private-property renaming runs before the visitor. This holds for every error of the visitor, property 4's included, and this unit leaves it as it is.

**A delay isn't a duration** (#657's feature proof, `reviewer-1`). A rule that names what it animates and sets only a delay longhand gets the same refusal as one that sets no time. Two rows pin it: `transition-property: scale; transition-delay: 1s` and `animation-name: reveal; animation-delay: 1s`. With the mutation that counts a delay as a duration (`entry.durations || entry.delays`), both fail and the other 30 pass. At the head, all 32 pass ([visitor-rows-delay.txt](checks/visitor-rows-delay.txt)).

## Size

`aube exec just size`, Brotli bytes. The two `checks/size-*.json` files hold every row. Of the 42 rows, 21 changed and 21 didn't, and none is over its limit:

| Row                                 | 833250ec8 |  Head |   Δ |
| ----------------------------------- | --------: | ----: | --: |
| button/button                       |      5858 |  5855 |  −3 |
| button/icon-button                  |      6135 |  6132 |  −3 |
| button/link-button                  |      5870 |  5860 | −10 |
| button/link-icon-button             |      6263 |  6252 | −11 |
| button/switch-button                |      6400 |  6408 |  +8 |
| button/switch-icon-button           |      6806 |  6823 | +17 |
| button/split-button                 |      9565 |  9545 | −20 |
| button-group/button-group           |      4231 |  4219 | −12 |
| button-group/connected-button-group |      5641 |  5629 | −12 |
| card/card                           |      1598 |  1591 |  −7 |
| card/link-card                      |      4002 |  3992 | −10 |
| card/button-card                    |      3907 |  3893 | −14 |
| fab/fab                             |      4939 |  4941 |  +2 |
| fab/link-fab                        |      4977 |  4978 |  +1 |
| menu/menu                           |      4693 |  4684 |  −9 |
| list/list-item                      |      3254 |  3270 | +16 |
| list/list-button-item               |      5924 |  5913 | −11 |
| list/list-link-item                 |      6159 |  6158 |  −1 |
| select/select                       |      9506 |  9545 | +39 |
| text-field/text-field               |      9823 |  9816 |  −7 |
| complete                            |     45658 | 45659 |  +1 |

The deletion removes one rule from the elevation sheet's built CSS. The other deltas, positive ones included, aren't explained by that alone, and the cause wasn't traced. One likely cause is that the build renames private properties from a list shared across the package, and the deleted rule held one reference to `--_level`. That would also explain changes in rows that don't adopt the elevation sheet, such as `text-field`. It wasn't read.

## Limits

- Firefox and WebKit didn't run locally. CI runs them.
- In WebKit, the card-host rows can skip themselves for #655, through `durationsOf`'s context, like the file's other rows.
