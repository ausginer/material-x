# The site's spelling and its plain English

**Status: planned, with no question open.** The owner accepted the whole table below on 2026-12-25 ([`repo:RD-243`](../decisions/RD-243.md) Q1 (a)). The unit starts when the units in [_Order_](#order-and-other-units) have merged. Written by the architect on 2026-12-24 for [#1082](https://github.com/ausginer/material-x/issues/1082), on `repo/site-spelling-1`, from `main` at `d1589f5ee`. The decision has the properties, and the issue has their witnesses.

## What was read

[`readings.txt`](checks/readings.txt) has the lists.

- **The live site:** the site's own pages have twelve texts with a British word. Two of them, _Recolour this page_ and _Seed colour_, are names in the chrome of every page. The API reference has four words, in two functions of core.
- **Storybook,** from its sources: 51 words in 24 MDX pages and stories, and 23 in the descriptions of the elements.
- **`packages/site`:** 193 words in 54 files, the visible ones among them. `labelled` in `aria-labelledby` isn't counted.
- **Material's pages** have a few British words of their own, such as _labelled_ and _grey_. They stay.
- **The rest of the guide:** the architect read each text of the site's own pages. The packages' documentation was read for its spelling only. It needs no further reading in this unit: each page was written and reviewed with its component, and it is reference text.

Not read: Storybook's rendered pages, and the texts of units that haven't merged.

## The sentences

In place of each text on the left, the one on the right. Texts whose only fault is the spelling aren't listed.

Each of the 25 texts is still on `main` at `8bbc48fc7`, and on the branches of the six open pull requests that _Order_ names, read on 2026-12-25. The owner accepted these sentences and no others. When a unit that merges first has changed a text on the left, the implementer leaves that row out and reports it, and the architect rules on it. Another sentence that breaks the guide, in a page that came later, is reported too and not changed.

| Where | Now | Proposed | Why |
| --- | --- | --- | --- |
| Home, a reason's title | Small and fast by construction. | Built to be small and fast. | Idiom |
| Home, coverage | Every component page of the Material 3 specification, and where Material X stands on it. | Every component page of the Material 3 specification, with the component's status in Material X. | Idiom |
| Home, spec | Release stamps on pages and on tokens | The release of each page and of its tokens | "Stamp" is this project's word |
| Home, roadmap | What lands next. | What comes next. | Idiom. The Roadmap page already says "what comes next" |
| Home, packages' heading | Four packages, one core. | Four packages. | drag and box-quad don't use core |
| Home, packages | Each stands on its own. Material X is built on core, and its sortable list on drag. | Material X is built on core, its sortable list on drag, and drag on box-quad. You can use those three without Material X. | Two of the four need another one |
| Home, closing (`pre-release.ts`) | Ready when 0.1 is. Start reading now. | Start reading now, before 0.1 is released. | Hard to parse. The number is the build's |
| Components, introduction | An available component shows a live instance and has a page of its own, with its elements, such as `<mx-button>`; filter by status to read the page as a catalogue or as a roadmap. | An available component shows a live instance, and its own page lists its elements, such as `<mx-button>`. Filter by status to see what is available and what is planned. | Two sentences in one, and a metaphor |
| Components, sources | From the spec copy, material-x's custom elements manifest and the roadmap's reading of the work queue, read on … | The list comes from the spec copy. Each status comes from material-x's custom elements manifest and the project's work queue, read on … | No verb, and "reading" is this project's word |
| Get started, step 3 | They are standard custom elements: attributes in, events out. | They are standard custom elements. The page sets their attributes and listens to their events. | Idiom |
| Get started, step 5 | Nothing to wrap. | The elements need no wrapper. | No subject |
| Roadmap, introduction | Where each entry stands comes from the project's work queue | Each entry's place comes from the project's work queue | Idiom |
| Roadmap, map's heading | Where this leaves the map | Coverage of Material 3 | Idiom |
| `roadmap.json`, #418 | A select with a text field's face. A select whose face is a text field's input, with an optional filter. | A select drawn as a text field. A select that looks like a text field, with an optional filter. | "Face" is this project's word |
| Component and spec pages, the labels' name for assistive technology | Stamps | Page details | "Stamp" is this project's word |
| Buttons, FABs, extended FABs, icon buttons | Enter or Space activates it, as a native button. | Enter or Space activates it, as on a native button. | It can be read as "in the role of" |
| Lists, keyboard | Each interactive item is a tab stop, activated as a native button or link. | Each interactive item is a tab stop, and the keys of a native button or link activate it. | The same |
| Lists, role | The list is a list, and each item a list item. | The list has the role list, and each item the role listitem. | It says nothing as it is |
| Menus, roles | A menu is a menu and each item a menuitem. A select is a combobox with a listbox of options. | A menu has the role menu, and each item the role menuitem. A select has the role combobox, and opens a listbox of options. | The same |
| Tabs, roles | Each tab of mx-tabs is a tab that controls its panel. | Each tab of mx-tabs has the role tab and controls its panel. | The same |
| Loading indicator, summary | A loading indicator shows that content is on its way, for waits too short to measure. | A loading indicator shows that content is loading, during a short wait. | Idiom, and a short wait can be measured |
| Navigation rail, menu button | The page keeps the menu button's aria-expanded in step with the rail's expanded. | The page sets the menu button's aria-expanded to match the rail's expanded. | Idiom |
| Progress indicators, value | While determinate, its value is value, from 0 to max. Without value, it is indeterminate and has none. | With value, the indicator is determinate and reports that value, from 0 to max. Without value, it is indeterminate and reports none. | Unclear references |
| Radio button, grouping | Wrap a set in an element with role="radiogroup" and a name: the radio doesn't add one. | Wrap a set in an element with role="radiogroup" and a name. The radio button adds neither. | "One" can mean the role or the name |
| Text fields, keyboard | The field is focusable and editable as a native input. | The field takes focus and text, as a native input does. | It can be read as "in the role of" |

## The approach

- **The words are changed by hand or by a script, and each change is read.** A name that another project owns must not change, and a record's quotation in a comment keeps its words.
- **`exact-versions.ts` is the pattern for the check:** a function that a test calls with a directory, and a `lint` step that prints each refusal.
- **After the build,** the implementer reads `.docs` once with the check's list, without Material's text, and saves the result beside this plan. It shows that no shown text comes from a source that the check doesn't read.

## Order and other units

1. **The documentation pull request went first,** as #1085, merged 2026-12-24 as `ec274d1a6`, so the open units write American words.
2. **This unit goes last of the site's open units:** after the pull requests #1084, #1089, #1090, #1091, #1092 and #1093, and after the issues #1071 and #1061, which had no pull request on 2026-12-25. #1066 has merged. The table names issues, but for #1066, which is a pull request.

| Unit | Where they meet |
| --- | --- |
| #1066 | Its descriptions are the components' summaries, so they change with them, by the spelling and the loading indicator's row. The owner accepted those texts on 2026-12-24. The picture has none of the changed words |
| #1071, #1078 (#1091) | The picker's styles and controls, and the two names |
| #1073 (#1084) | Home's styles, where `.recolour` is renamed |
| #1079 (#1090) | The component and spec pages, their styles and the tokens' note |
| #1080 (#1089) | Its new page is new text, which this unit reads. Core's and box-quad's JSDoc meets it only by being shown |
| #1081 (#1092) | `CodeCard.astro` and the code examples, by a few words |
| #1086, #1088 (#1093) | The component pages' texts and styles. The rows for menus and the radio button are in two files that it changes |
| #1061 | `roadmap.json`, by two entries' texts |

A unit that merges after this one fails `lint` on a British word in those files, so its author corrects it there. #1009, which moved many of material-x's sources, merged as `047b046a7`, so this unit starts from its files. This unit changes only MDX pages, stories and descriptions there.

## Cost

- **For a visitor:** no script, style, font or request, and a few bytes of HTML.
- **For CI:** one step of less than a second in `lint`.
- **Links:** `#recolour` on Home becomes `#recolor`. Nothing links to it.
