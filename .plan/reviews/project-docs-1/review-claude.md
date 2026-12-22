# #930, the project's documents: review

**Files read at `04646e706`**, the head of `repo/project-docs-1` and of #930, in slot m. Diff reviewed: `a016182f9..04646e706`, all of it, which is six Markdown files.

Written by the reviewer on 2026-12-22.

**Governing records:** #247 with its comments, #507 and #496; [For the documentation unit (#247)](../../aria-own-value-1/aria-own-value-plan.md#for-the-documentation-unit-247); the last notes of `repo:RF-132`; `repo:RD-54`, `repo:RD-55`, `repo:RD-72`, `repo:RD-113` and `repo:RD-189`; #505 for the plugin's status; [technical-english.md](../../../.agents/docs/technical-english.md).

**Verdict: not accepted at `04646e706`,** for eight tier C findings. Each is a sentence that is false of the code or the record at this head, in a paragraph that the change adds or edits. The three issues' requests are otherwise met, and nothing that is still needed was removed.

- **`verify` run 50994654437 passed on the head.** No engine run and no mutation is owed for a document, and none was made.
- **No baselines proposal is owed.** The unit changes no visual row.

## Scope

- **Read:** each added or edited sentence, and the rest of its paragraph, against the source, the templates, the styles, the tests and the decisions that it names. The readings that a command gave are in [reading.txt](checks/reading.txt).
- **Not read:**
  - the paragraphs that the change doesn't touch;
  - what #934 covers: the elements that `architecture.md`'s categories don't name, and the components without a section in `accessibility.md`;
  - a screen reader, and Firefox's and WebKit's accessibility trees. For the sentences on the scrolling card in the three engines, the source is the [card's record](../../card-1/card-plan.md#disposition-of-the-second-recheck-the-tab-stops-words-and-two-rows).

## Against the issues

- **#247: met, apart from the findings.** The card, the top app bar and the slider have their sections. The plan's lines 14, 15, 16 and 118 are in with its words, and so is `RF-132`'s sentence.
- **The disabled `mx-link-button`: the departure from the plan's line 12 is right.** `useDisableableLinkable` removes `href` and `tabindex`, sets `role="link"` and the own `aria-disabled="true"`, and stops each click and prevents its default. `link-button.ts` holds back a tab stop that a group gives while the link is disabled. The plan's line edits a sentence that says `tabindex="-1"`, which is no longer so. The element isn't form-associated, so naming only its own `disabled` and its group's is right too.
- **#507: met.** `architecture.md`, `trait-flattener-plugin.md` and the root README call the plugin private, as its manifest does. The README lists the eleven packages, and each _Private_ matches the manifest. The plugin's two entries are `index` and `parts`.
- **#496: met.** Step 5 names the root typecheck for the three kinds of file. Its reason is [reviewer-1](#reviewer-1-c).
- **material-x's README** lists the 57 runtime entries of `files.json`.

## Findings

### reviewer-1 (C)

**`handoff.md`'s step 5 says that no package's typecheck reads the root program's files. Every package's typecheck reads some of them.**

- **Current text:** _"a root configuration file such as `vitest.config.ts` or `eslint.config.ts`, run it from the repository root instead: no package's typecheck reads those files."_
- **Evidence:** the eleven packages' programs all have the root `eslint.config.ts`, which the sentence names, and `eslint.base.config.ts`. Ten have five or more files of `.scripts/`, such as `vitest-config.ts`, because their own configuration files import them ([reading 1](checks/reading.txt)). The files that no package reads are those of `.storybook/`, the rest of `.scripts/`, and the root's `vite.config.ts`, `vitest.config.ts` and `mutator.config.ts`.
- **Why it is a problem:** the instruction is right and its reason is false. A reader learns that a change to a shared script can't break a package's typecheck, and it can.
- **Required property:** the reason that the step gives is true of each file that the step names.

### reviewer-2 (C)

**`accessibility.md` says that the slider wasn't read in Safari. Its tests run there each week, and pass.**

- **Current text,** the last bullet of the slider's _Missing requirements_: _"The slider wasn't read in Safari or with a screen reader."_
- **Evidence:** in the scheduled Safari run 50800932436 on `main`, `slider.browser.test.ts` has 300 rows, 63 of them skipped and none failed, and `slider.spec.browser.test.ts` has 85, none failed ([reading 2](checks/reading.txt)). The browser file has the rows on the name's sources, the keys, the tab stop and the input's attributes, which the section cites.
- **What does hold:** Safari's accessibility tree and a screen reader weren't read, as the list's and the indicators' sections say of their trees.
- **Required property:** the bullet names only what wasn't read.

### reviewer-3 (C)

**`architecture.md` says that the text fields and the slider are the two exceptions to the controlled principle. `mx-search-view`'s text is under the text fields' exception too, and the paragraph doesn't name it.**

- **Evidence:** `repo:RD-113` property 4: _"`value` reads and sets the text. Typing changes it, as the text fields' exception in `architecture.md` has it."_ In `search-view.ts`, the `value` getter returns the field's own value, and nothing puts the text back after an `input`.
- **Why it is a problem:** the edit turns _the exception_ into a count of two, and the text half names `mx-text-field` and `mx-multiline-text-field` alone. By this paragraph the search view breaks the principle.
- **Required property:** the paragraph covers each element whose value the user changes.

### reviewer-4 (C)

**The same paragraph ends with _"The components that don't meet the principle yet are `repo:RF-50`'s."_ `RF-50` is closed, and names none.**

- **Evidence:** `RF-50` was closed on 2026-11-18. Its last note says that the checkbox and the radio meet the principle, and that _"The text fields remain the principle's one exception."_
- **Why it is a problem:** the sentence was there before the change, which edits the paragraph around it. It tells a reader that some components still break the principle, and sends them to a record that says otherwise.
- **Required property:** the paragraph doesn't state open work that is done.

### reviewer-5 (C)

**`architecture.md` says that `mx-card` draws its elevation from _"a sheet of its own"_, `host-box.styles.css`. `mx-list-item` uses the same sheet.**

- **Evidence:** `src/card/card.ts` and `src/list/list-item.ts` both adopt `core/styles/elevation/host-box.css.ts`. The sheet's comment is about any host that is its component's box.
- **Why it is a problem:** a reader who changes the sheet for the card changes the static list item too, and the document says that nothing else has it.
- **Required property:** the sentence says whose sheet it is, or doesn't say that it is the card's own.

### reviewer-6 (C)

**The same paragraph says that `useButtonCore` finds its control as `.host`. It doesn't look for a control.**

- **Evidence:** `useButtonCore` gives the host its shadow root and returns it. Each button's constructor finds `.host` and passes it to `useButtonBehavior` or `useSwitchBehavior`. The change corrects this name in two bullets of `accessibility.md` and leaves it here.
- **Why it is a problem:** the sentence was there before the change, which edits the paragraph. It sends a reader to a function that doesn't do what it says.
- **Required property:** the sentence names what finds the control.

### reviewer-7 (C)

**Two lists in `architecture.md` leave out packages that they describe.**

- **The build-time packages.** _"The workspace also contains build-time packages: the private `@ydinjs/vite-traits-plugin` … and the private `@ydinjs/vite-custom-element-assets`"_ leaves out `@ydinjs/macros`, which the README that this change edits calls _"build-time macros for Vite and tsdown"_. The document names it nowhere.
- **The tsdown entries.** _"`vite-traits-plugin` and `size-limit-preset-rolldown` name their entries in `tsdown.config.ts`, and their `files.json` feeds only the clean"_ is also true of `macros` and `vite-custom-element-assets`, whose `tsdown.config.ts` doesn't import `files.json`. So four of the nine packages that tsdown builds do this, and the sentence names two.
- **Why it is a problem:** both sentences are edited here and read as complete. Someone who adds an entry to `macros`' `files.json` gets no build of it.
- **Required property:** each list is complete, or says that it isn't.

### reviewer-8 (C)

**`accessibility.md` says that a switch button's own `aria-checked`, custom state and form value _"change only when the consumer sets `checked`"_. In a button group with a `value`, the group sets `checked`.**

- **Evidence:** `useSwitchBehavior` sets `host.checked` when the switch joins a group with a `value`, and when that `value` changes. The component pages say so. The Button Group bullet that this change writes says that the group gives each button its `value`.
- **Why it is a problem:** the switch is still controlled, because the consumer sets the group's `value`. The word _only_ is false, and the document's next section contradicts it.
- **For the architect:** the words are exactly those of the `RF-130` plan's line 15, so the implementer followed the record. Changing them departs from it.
- **Required property:** the sentence holds for a switch in a group.
