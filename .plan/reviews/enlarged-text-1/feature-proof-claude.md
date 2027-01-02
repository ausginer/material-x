# The site's pages with enlarged text: feature proof (#1349, #1339)

By the reviewer, on the coordinator's task, 2027-01-02.

**After the repairs, the unit is accepted at `33ce26c31`,** as the [recheck](#recheck-at-33ce26c31) says. What follows is the proof of `56a1ad94c`, with what it said of PC2 corrected.

**Verdict: the unit isn't accepted at `56a1ad94c`.** What it is for works: none of the 120 pages is wider than its window in any case that was read, in Chromium, Firefox and WebKit. Three findings block, and a fourth needs the architect's ruling before the merge:

| Finding | What it is | Blocks |
| --- | --- | --- |
| proof-1 | `verify` fails, because one changed file isn't formatted | Yes |
| proof-2 | On Home with the text at 200%, a number runs into the band's padding and two names touch | Yes |
| proof-3 | In WebKit, Home's size chart moves by up to 3.2px at the text's own size | Yes, unless the architect allows it |
| proof-4 | On Home, a package's badge covers its name, as on `main` | The architect rules |
| proof-5 | Two mutations fail no row in Firefox | No |
| proof-6 | Two comments say what the code doesn't do | No |

- **Read at** `56a1ad94c`, the head of `repo/enlarged-text-1`, against `5c538454f`. It merges with `main` at `ed388116c` without a conflict.
- **Contract:** [#1339](https://github.com/ausginer/material-x/issues/1339) r3, [`repo:RD-292`](../../decisions/RD-292.md) at the head, and the [plan](../../enlarged-text-1/enlarged-text-plan.md). The [report](../../enlarged-text-1/enlarged-text-report.md) is the implementer's.
- **Not covered:** a real phone, Safari itself, every text enlarged in Firefox and WebKit, and `verify` in those two engines. The site has no visual rows, so there is no baselines proposal to inspect.

"Base" is a build of `5c538454f` whose titles have the size of property 5, as witness 9 asks.

## Findings

### One changed file isn't formatted, so `verify` fails (proof-1, tier C)

- **Current behavior:** `just fmt-check` fails on `packages/site/src/roadmap/CoverageGlyphs.astro`, in `verify`'s `static` job ([run](https://github.com/ausginer/material-x/actions/runs/53209590047)) and here. The steps after it, `lint` and `typecheck` among them, didn't run there. Here the site's `typecheck` and the `lint` of its changed files pass.
- **Why it is a problem:** nothing is accepted until `verify` passes on its head.
- **The formatter's result is safe.** It puts line breaks around the two `<wbr />`. A build with the formatted file has the same HTML there, and the count is as wide as before.
- **Required property:** `just fmt-check` passes, and `verify` passes on the head.

### On Home with enlarged text, content goes into a band's padding and two names touch (proof-2, tier A)

- **Finding:** property 2 says that in Home's bands the content stays out of the padding. In the band _Why Material X_ it doesn't ([readings](checks/readings.txt) §1).
- **Current behavior** at 320px with every text at 200%, in Chromium:
  - The number _80.5_ ends 22px into the padding, 1.9px from the band's edge. With the root's font size at 200% it ends 17px into it, in the three engines.
  - The names _checkbox_ and _slider_ have no space between them, and read as one word, _checkboxslider_. At 340px they are 1px apart.
  - The word _Component_ ends 6.6px into the padding, and 3.6px at 240px with the text at its own size. A name at the chart's edge ends 4px into it in some windows.
- **On the base,** the number and the word end as far out, and two names overlap by 30px. So the unit improves the names and leaves the other two.
- **Why no row fails:** ET5 reads the boxes of a band's children and of their children. The number's text is 38px wider than its box, and it is deeper. The row on the names fails only when they overlap by more than 0.
- **Required property:** in the three cases of property 1, each line of text in Home's bands ends before the padding, and two names of the chart have a space between them that a reader sees. A row reads the text and not only the boxes. Where a small amount is acceptable, property 2 names it, as it does for the facts card.

### In WebKit, Home's size chart moves by up to 3.2px at the text's own size (proof-3, tier A)

- **Finding:** property 4 allows a drawn part to differ by at most 0.2px. In WebKit the chart differs by more in windows from 1200 to about 1247px.
- **Current behavior:** at 1200px a part of the chart is 3.2px from its place on the base, and the first column is 49.1px wide and was 49.6px. The difference falls to 0.1px at 1248px. Chromium has at most 0.02px from 1200 to 1264px, and Firefox has no difference over 0.2px at 1200px ([readings](checks/readings.txt) §§3 and 5).
- **Why it is a problem:** the property and the pull request's description say that nothing else changes. The implementer's reading was in Chromium alone, and its report says so. Hardly anybody would see it, so the architect may choose to allow it.
- **Required property:** the chart is drawn in WebKit as property 4 says, or property 4 names this exception.

### On Home, a package's badge covers its name (proof-4, tier A, on the contract)

- **Finding:** in the table of packages on Home, the badge _pre-release_ or _on npm_ lies over the package's name.
- **Current behavior** ([readings](checks/readings.txt) §2), in Chromium:
  - **At 320px with the text at 200%,** three of the four names are covered, by 60 to 144px: _@ydinjs/core_ shows as _@ydinjs/c_. The label _Source_ of one row is divided, _Sou/rce_.
  - **At 412px with the text at 200%,** two names are, by 52 and 2px. **At 320px with 130%,** one is, by 2px.
  - **At 240px with the text at its own size,** _@ydinjs/material-x_ is, by 21px.
- **The base has the same amounts,** so the unit doesn't cause it. Neither #1339 nor the plan names this table, and no row reads it.
- **Why it is a problem:** `RD-292` promises the fit _"with nothing cut off"_, and its property 2 refuses covered text only where that is done _"to make a page fit"_. So its title is wider than its property, and the unit leaves text that a visitor can't read in the very cases that it is for.
- **Required property:** the architect rules whether this unit repairs the table or a finding of its own does, and `RD-292`'s words then agree with that.

### Two mutations fail no row in Firefox (proof-5, tier C)

- **Current behavior:** without the rule that breaks the facts' addresses, and without the one that divides a path in Get started's first step, the rows pass in Firefox. They fail in Chromium and WebKit.
- **The reason:** Firefox breaks a line after a slash by itself, and the other two don't ([readings](checks/mutations.txt)). So the site is right there without the two rules.
- **Required property:** the rows or the contract say why these two mutations fail in two engines alone.

### Two comments say what the code doesn't do (proof-6, tier C)

The agent `comments` found both in `home.styles.css`, and I confirmed each in the code.

- **Lines 309 and 310:** _"The margin lets the column be a gap narrower than the word, so two words don't meet."_ The margin is what lets them meet. The column's least width keeps words apart, and the margin takes 8px off it, which is the whole gap. At 320px and 200% the two names touch (proof-2).
- **Line 128:** _"A button has no greatest height, so the row would stretch it."_ A button has one, `max-block-size` in `button/styles/default/main.styles.css`. It is `chrome.styles.css` that takes it away in these rows, and the comment doesn't say so.

**Required property:** each comment is true of the code at its place.

## What holds

- **Property 1, the fit: holds** ([readings](checks/readings.txt) §4). I read all 120 pages with every section and every list open.
  - **In the three engines:** at 240, 280 and 300px, and at 320px with the root's font size at 200%.
  - **In Chromium:** at 320px with the text at 150 and 200%, and at 360 and 412px at 200%.
  - **What a visitor opens:** the search view with results, the message after a page is copied, and the _Markdown_ view of three more pages don't widen the page.
- **Property 2, buttons and rows of choices: holds.** No label on the 120 pages is out of its button, and no two buttons overlap.
- **Property 3, divided words: holds.** I found no word of a title or a heading that is divided while it is narrower than its line.
- **Property 4, the text's own size: holds but for proof-3.** In the three engines, I compared ten pages at the eight widths and every page at 320px with the base. They differ by more than 0.2px only on the four named pages, and in WebKit's chart.
- **Property 5, the titles: holds** in the three engines.
- **Property 6, the cards: holds** in the three engines. In Firefox I read the 113 pages at 53 widths. In WebKit I read them once and the 35 that differed a second time, because the first reading didn't wait for the page to settle. Only the four pages differ, up to 350 and 356px. Side by side, the two cards are at most 1.6px unequal.

## The two rows that the coordinator asked about

**PL-7, the snapshot's second serialization: the unit doesn't make it slower.** It reached its 240 seconds here too, beside eight other files of rows.

- **On the two builds in turn,** it takes 115 and 141 s on the base, and 118 and 136 s on the branch.
- **In `verify`** it took 87.5 s and passed. That is 7.3% of the job's tests, and it is 7.3 to 7.4% in three runs of other branches, so that runner was slower as a whole.

**PC2, the cross-fade: the unit caused the failure.** _Corrected on 2027-01-02. This proof first said that the unit didn't cause it, and that was wrong._

- **The cause:** the unit's rules made the shared sheet larger than 4,096 bytes, so the build wrote it as a file, with the fade's rule in it. Chromium then loses the fade on some presses, and a visitor misses it.
- **Why I didn't see it:** my base wasn't `main`. It had the rule for the titles' size, for witness 9, and that rule alone makes the sheet a file. So both builds had the defect: no transition after 19 of 50 presses on the base, and after 11 of 50 on the branch ([readings](checks/readings.txt) §8).
- **On `main` itself,** no press lost the fade. The [recheck](#pc2-the-cross-fade) has the reading.

## Runs

**The affected files, unmutated,** one engine at a time. They are the unit's three files and those of the component pages, the picker, Roadmap, the API reference and the chrome. Chromium also ran the snapshot's.

| Engine   | Passed | Skipped | Failed |
| -------- | -----: | ------: | -----: |
| Chromium |    880 |       0 |      1 |
| Firefox  |    809 |      12 |      5 |
| WebKit   |    783 |      34 |      5 |

**None of the failures is the unit's:**

- **Chromium:** PL-7, above.
- **CC4, five rows in Firefox and three in WebKit:** they need the browser to draw a frame within a pause of 200ms. #1075 is open on such rows. In two more turns on each build, four failed on the base and four on the branch in Firefox, and none in WebKit.
- **AL2 and SP13 in WebKit:** they wait 1 s for the search's results, which is #1376. Its repair is on `main` and not in this branch. Both passed in WebKit in two more runs, and SP13 failed once in Firefox.

**`verify` fails on this head:** `static` for proof-1, and `site-chromium` for PC2 alone, which the unit caused, with 1520 rows passed.

**The mutations:** I repeated all 29 of the implementer's second part, so none is read from the record alone ([results](checks/mutations.txt)).

- **In the three engines:** 22 of them, four of #1278 and two of the toolbar's layout. Each fails a row in each engine, but for the two of proof-5.
- **In Chromium alone:** seven, which fail only the rows at 200%. Each fails a row.
- **The two rows whose measure the unit changed** still do their work: the mutations of #1278 and of TB2 fail them in the three engines.

## Comments and JSDoc

The agent `comments` read whole `controls.styles.css`, `CoverageGlyphs.astro`, the styles `chrome`, `components`, `coverage`, `get-started`, `home` and `neighbors`, and `enlarged-text.node.test.ts`. It read `spec.styles.css` in part, and `api.styles.css`, `home.node.test.ts` and `spec-page.node.test.ts` in the diff only. It found no lost condition, and the unit rewrites no JSDoc. The growth report:

```
No JSDoc of an exported declaration or its member changed.
```

## Outside the unit

For the architect, and no finding on this unit:

- **`mx-list-item` cuts its text when every text is enlarged.** At 320px and 200%, each result of the search loses the lower half of its line _Spec_ or _Components_, and a list item on the Lists page loses the second line of _24 new messages_. The element is material-x's, as the icon of #1344 was, and the unit changes no rule of it. No open issue has it.
- **The word _available_ on `/roadmap/` ends 1px from its card's edge at 300px,** 23px into the padding. That is a phone of 360px at 120%. It is the same on the base, and property 2 doesn't name this card.

## Evidence

[Readings](checks/readings.txt), [mutations](checks/mutations.txt) and the [probes](probes/).

## Recheck at `33ce26c31`

Requested by the coordinator on 2027-01-02, after the [rulings](../../enlarged-text-1/enlarged-text-plan.md#rulings-on-the-feature-proof) and the [third part](../../enlarged-text-1/enlarged-text-report.md#the-third-part). The contract is #1339 r4 and `repo:RD-292` with its two amendments of 2027-01-02.

**Verdict: the unit is accepted at `33ce26c31`, and no finding blocks.** `verify` passed on it, with the site's rows in Chromium only. Two new findings, proof-7 and proof-8, are of tier C.

| Finding | Result | What shows it |
| --- | --- | --- |
| proof-1 | **Closed** | `verify`'s `static` job passes, and the count's HTML has no new space |
| proof-2 | **Closed** | Two names of the chart are at least 8px apart in every window read, and no name goes into the padding. The reasons go up to 6.6px into it and the number stays inside the band, as property 2 allows |
| proof-3 | **Closed by the ruling** | The chart moves by at most 3.23px at 1200px and by nothing over 0.2px at 1250px, in the three engines |
| proof-4 | **Closed** | No badge is over a name, and no word of a row but the name is divided, in every window read |
| proof-5 | **Closed** | #1339 r4 says why the two mutations pass in Firefox |
| proof-6 | **Closed** | The first comment is gone with its rule, and the second names the sheet that takes the height's limit away |
| PC2 | **Closed** | Below |

**Scope:** what the third part changes, and the width of all 120 pages again, because `main` came in. **Not covered:** a real phone, Safari itself, every text enlarged in Firefox and WebKit, and the other properties on the pages that the third part doesn't change.

### PC2, the cross-fade

**The rulings are right:** the unit caused the failure, and the repair ends it ([readings](checks/recheck-readings.txt) §1). Presses from Components to Spec that lost the fade, in Chromium:

| Build | Where the fade's rule is | Lost |
| --- | --- | --: |
| `main` at `3d36aef06` | In each page, with the whole shared sheet | 0 of 60 |
| The same, with the shared sheet as a file | In the file | 10 of 30 |
| The head | In each page, and the shared sheet is a file | 0 of 90 |
| The head, with the rule back in the shared sheet | In the file | 14 of 30 |

The rule is in the HTML of all 120 pages and in no sheet.

### The ruled limits

I read Home and two component pages at each 2px from 320 to 440px, and from 240px at the text's own size ([readings](checks/recheck-readings.txt) §4).

- **The facts card's links:** _m3.material.io_ ends 3.4px into the padding at 320px with the text at 200%, and before it in every other case. So the limit of 4px holds.
- **My first proof missed that word.** Its probe left out each text whose parent has `display: contents`, and the links' have it. ET5 doesn't leave them out.

### Two mutations of the repair pass in other engines, and #1339 doesn't say why (proof-7, tier C)

- **The table's old grid** fails ET11 in Chromium and WebKit, and not in Firefox. Firefox breaks a name after its slash by itself, so no badge covers one there, and the site is right without the repair.
- **The names' old margin and padding** fail ET5 in Chromium, at 200% alone, and not in Firefox and WebKit:
  - **In WebKit** the names stay apart with them too.
  - **In Firefox** they don't: at 260px, two names are then 2.7px apart and one goes 4px into the padding. ET5 reads 240px alone there, where the names are far enough apart. So no row in Firefox guards this repair, and Chromium's do.
- **Required property:** #1339 says why each of the two passes, as it does for the two of proof-5.

### The fade's comment gives a reason that the page doesn't show (proof-8, tier C)

- **Where:** `Page.astro`, lines 147 to 149: Chromium _"can reach the new page's first frame before it has read the rule there"_.
- **Current behavior:** in each of 6 lost fades, the file was loaded and the rule was in the page's style sheets at `pagereveal`, before the first frame ([readings](checks/recheck-readings.txt) §2). So the page had read the rule. The plan says that its own reason, styles that aren't resolved yet, is inferred.
- **Why it matters little:** what the comment asks for, the rule in the page, is right.
- **Required property:** the comment claims only what was read, which is that Chromium loses the fade on some presses when the rule is in a file.

### Runs

- **The rows, unmutated,** of `enlarged-text`, `page-change`, `home`, `roadmap` and `chrome`, one engine at a time, none failed:

  | Engine   | Passed | Skipped |
  | -------- | -----: | ------: |
  | Chromium |    345 |       0 |
  | Firefox  |    311 |      11 |
  | WebKit   |    306 |      16 |

- **The mutations** of the third part, all repeated, so none is read from the record alone ([results](checks/recheck-mutations.txt)). Each of the eight fails a row in Chromium.
  - **In the three engines:** the chart's columns, the facts card's column, the names' margin and padding, the table's grid and the fade's rule.
  - **In Chromium alone,** because only rows at 200% read them: the closing band, the spec band, and `main` that hides what doesn't fit.
- **The width of all 120 pages:** none is wider than its window at 240px in the three engines, at 320px with the text at 200% in Chromium, and with the root at 200% in Firefox and WebKit.
- **Home at its own size** has the same lines of text as `main` in the three engines at ten widths, and nothing but the chart moves. Roadmap is the same from 600px.
- **The implementer's 20 runs of PC2's rows** are read from the record. The presses above are mine.

### The `comments` pass of the recheck

It read the diff from `5afb18da6` to `33ce26c31` and has no findings. It named the reason in the fade's comment as one that it couldn't check, and proof-8 is my reading of it.

- **Whole:** `Page.astro` and `CoverageGlyphs.astro`.
- **In part:** `index.astro` of Home, `chrome.styles.css`, `home.styles.css`, `enlarged-text.node.test.ts` and `page-change.node.test.ts`.

```
No JSDoc of an exported declaration or its member changed.
```

### For others

- **#1396:** the branch merges with it, and with `main` at `c97a1510d`, without a conflict in the text. The second of the two still has to adapt ET3, which opens the lists that #1396 moves. I didn't run the two together.
- **The top bar at 240px, for the architect, and no finding on this unit:** the search icon's box starts 2.3px before the site's name ends, so the two touch. It is the same on `main`, and no row reads it. At 260px they are 17.7px apart. I read it in Chromium.
- **The pull request's description** still says that the newest rows weren't read in Firefox and WebKit.
