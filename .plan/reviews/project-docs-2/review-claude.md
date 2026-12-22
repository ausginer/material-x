# Review of the project's documents on every element of material-x (#947)

**Read at:** `23d4f0884` on `repo/project-docs-2`, whose parent is `main` at `a6a375170`. The split button and the tooltips' focus were read at `f0b1ca4f9` (#925), which merges first.

**Verdict: not accepted yet.** Six statements need a correction or an addition, `reviewer-1` to `reviewer-6`, and `reviewer-7` is the architect's. The rest of what #947 adds agrees with the source and the records. One reading is a defect of the package and not of the documents, under _For the architect_.

## Scope

- **Read:** both documents as #947 leaves them. Each statement that it adds or changes was compared with the component's source and template, and with the decisions that it cites. The sections that it doesn't change were read for statements that contradict the new ones.
- **Measured:** the category, `.host`, the part `impl`, the host's `display`, `delegatesFocus` and the role of all 57 elements, in Chromium; the accessibility trees of the names and descriptions in doubt, in Chromium; and `focus()` with and without `FocusForwarding`, in Chromium, Firefox and WebKit. [Readings](checks/readings.txt), [probes](probes/).
- **Not covered:** Safari and screen readers. The statements about Safari before 27.3 were compared with #787 and the records only. The sections of the list, the indicators, the drag package, the radio and the slider were read, and not measured again.
- **CI:** `verify`'s [run 51028407888](https://github.com/ausginer/material-x/actions/runs/51028407888) on `23d4f0884` was in progress. Only Markdown changes, so the unit has no rows, mutations or baselines.

## Findings

### reviewer-1 — tier C — `FocusForwarding` has three users that the document leaves out

- **Statement:** `architecture.md`, _Core runtime_: the trait _"is a workaround only for the components whose shadow root delegates focus and whose host is `display: contents`: they need it until Firefox delegates focus through such a host"_, and `mx-split-button` needs it in every engine.
- **Observed:** `mx-button-card`, `mx-link-card` and `mx-input-chip` have the trait too, and their hosts are boxes: `flow-root` and `inline-flex`. They are in neither group. With `HTMLElement`'s own `focus()`, each focuses the same element as with the trait, in the three engines, a remove-only input chip included. In Firefox, `mx-button` and `mx-assist-chip` take no focus that way.
- **Evidence:** `src/card/InteractiveCardCore.ts`, `src/chip/input-chip.ts`; [readings](checks/readings.txt), _focus()_. `repo:RF-68` records that the interactive list items dropped the trait for this reason: Firefox delegates focus through a host with a box.
- **Why it is a problem:** a unit that removes the workaround or adds a component by this paragraph gets a wrong list of its users.
- **Required property:** the paragraph is true of every component that has the trait.
- **Route:** implementer. Whether the three keep the trait is the architect's.

### reviewer-2 — tier C — A tooltip doesn't describe the control of a chip, a text field or a split button, and the document doesn't say so

- **Statement:** `accessibility.md`, _Tooltips_: _"The tooltip describes its anchor by its slotted text, through the anchor's `ariaDescribedByElements`"_. The next item says that a tooltip shows _"around every focusable element of the package"_. _Missing requirements_ has no item on the description.
- **Observed:** the description stays on the host of an assist chip, an input chip, a text field and a split button, and the node that takes focus has none. With an `mx-button`, an `mx-slider` and an `mx-checkbox`, the focused node has it. A text field also loses the description that its own `support` slot gives: `SUP` alone, and nothing inside a tooltip.
- **Evidence:** [readings](checks/readings.txt), the `tooltip …` trees, _tf alone_ and _tf in tooltip_.
- **Required property:** the section says for which anchors the description reaches the element that takes focus.
- **Route:** implementer for the text. The behavior is under _For the architect_.

### reviewer-3 — tier C — A menu item isn't named by its label alone

- **Statement:** `accessibility.md`, _Menu_: _"An item is named by its label."_ _Search_ says that the bar is _"named by its hinted text"_.
- **Observed:** a menu item with the label _Cut_, supporting text and a shortcut in `trail` is named _"Cut Supporting Ctrl+X"_. A search bar with a hint in `trail` is named _"Search Ctrl+K"_, unless the page hides the hint, as `src/search/search-bar.ts` tells it to. An `mx-option`'s name has its `trail` text too, which _Select_ doesn't mention.
- **Evidence:** [readings](checks/readings.txt), _menu item parts_, _search bar_ and _select_. The row _should hold its items as menuitems named by their labels_ has items with a label only.
- **Required property:** the sections say what the name is made of when the other slots have text.
- **Route:** implementer.

### reviewer-4 — tier C — The FAB section contradicts the Icon section on an icon that has a name

- **Statement:** `accessibility.md`, _FAB_: a FAB with nothing in its default slot has no name without an `aria-label`, _"because its icon's content is part of no name"_.
- **Observed:** with an `mx-icon` that has `role="img"` and `aria-label="Compose"`, such a FAB is named _"Compose"_, and with an `<img alt="Pic">`, _"Pic"_. _Icon_ and `repo:RD-59` properties 2 and 3 say that an icon with a meaning names its control. The FAB's own section says that the host's `aria-labelledby` reaches the button.
- **Evidence:** [readings](checks/readings.txt), _fab icon only_.
- **Required property:** the item agrees with `repo:RD-59`.
- **Route:** implementer.

### reviewer-5 — tier C — The Button Group section says that a host can't be labeled, and it can

- **Statement:** `accessibility.md`, _Button Group_: _"There is no labeling mechanism on the host (`aria-label` or `aria-labelledby`)"_. It was there before #947, which doesn't change the section.
- **Observed:** `mx-button-group` with `aria-label="View"` is a `group` named _"View"_, and `aria-labelledby` names it too. `tests/axe.browser.test.ts` has rows of both groups with an `aria-label`. The new _Toolbars_ and _Chips_ sections describe the same mechanism as _"The page names"_ it.
- **Evidence:** [readings](checks/readings.txt), _group label_ and _icon button in group_.
- **Required property:** the section says that the page names the group, and how.
- **Route:** implementer.

### reviewer-6 — tier C — The second node of #148 on `mx-tabs` is in no section

- **Statement:** `accessibility.md`, _Button_: the host's own node is named too _"for every native container and native control of the package that copies the attribute to its control"_. _Tabs_ names only the tab's second node.
- **Observed:** `mx-tabs` is a host box and copies its `aria-label` to its `tablist`. With one, the tree has a `generic` and a `tablist` of the same name.
- **Evidence:** `src/tabs/tabs.ts`; [readings](checks/readings.txt), _tabs_. A comment on #148 names `mx-tabs` among its elements.
- **Required property:** the two sections together cover every element that has the second node.
- **Route:** implementer.

### reviewer-7 — tier C — Three of the pull request's open points read as settled in `architecture.md`

The description lists four points as not decided. The document states three of them with no sign that they are open:

1. **The floating toolbar's class `host`.** The rule itself now has the exception: the class _"is only on an element that stands for the host …, and on the container that `mx-floating-toolbar` draws"_. `repo:RD-161` property 3 says _"on no other element"_, and that a host box has none. The code has the class, so the document describes the code and changes the recorded rule.
2. **Where `FocusForwarding` belongs.** _"`FocusForwarding` stays beside them"_ gives it a place, and the list of workarounds that `repo:RD-75` property 4 gives no longer has it.
3. **The badge, the navigation bar and the rail** are in the list of host boxes like the others. The census agrees with that category: each has no `.host` and no part `impl`, and its host is its box. Only a record of it is missing.

The fourth, the chips' references, is stated as a missing requirement and not as decided.

- **Required property:** the document states a rule that a decision has, or says that the point is open.
- **Route:** architect, with the four points.

## For the architect

**A tooltip's description doesn't reach a chip's, a text field's or a split button's control, and removes a text field's own description.** Proposed as a finding of tier A, because a screen reader's user doesn't get the tooltip's text, nor a text field's supporting text inside a tooltip. `repo:RD-155` property 16 requires that the description reach the anchor's focusable node through the anchor. The chips and the text fields copy the empty `aria-describedby` that the tooltip's list leaves on the host, and the split button passes nothing on. The chips' third open point has the same cause. #148 is about names and doesn't cover it, and a search of the issues found no other. Evidence: `reviewer-2`.

## Checked, with no finding

- **The implementer's corrections.** Who owns `open` agrees with the source and with the property that each of the six cited records states. Which elements hold focus on `.host` agrees with the census. The chips' button keeps its label's name against the host's `aria-labelledby`, and takes its `aria-label`. A text field's control takes neither the host's `aria-labelledby` nor its `aria-describedby`, and a page's `<label>` doesn't name it.
- **The categories:** 57 elements, each in one list, and none missing from `accessibility.md`. `repo:RD-91`, `repo:RD-93`, `repo:RD-154`, `repo:RD-160` and `repo:RD-198` agree with the lists.
- **The split button** agrees with `f0b1ca4f9` and `repo:RD-203`. #925 changes neither document, and the two branches merge without a conflict.
- **Form:** `oxfmt --check` and `git diff --check` pass, and the links, anchors and paths resolve. The added text has no dates and no account of what the documents said before.
