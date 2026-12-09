# #647, `accessibility.md`'s reduced-motion section: review

**Files read at `023ea65aa`**, the head of `material-x/reduced-motion-docs-1` and of #647, in slot f. Diff reviewed: `origin/main...023ea65aa`, all of it, which is 12 added lines in `.agents/docs/accessibility.md`. The tests and decisions that the section names were read at #646's head `9f052023a`, which #647 merges after.

Written by the reviewer on 2026-12-08.

**Governing records:**

- #183 r2, tier A, read through `node .scripts/finding.ts 183 r2`;
- `repo:RD-148`, with its dated note for `repo:RD-149`, and `RD-149` itself, both at `9f052023a`;
- the plan's step 7, `.plan/reduced-motion-1/reduced-motion-plan.md` on #646's branch: _"`accessibility.md` names the package's rule once, with `RD-148`"_;
- `repo:RD-12` property 5, on `main`, which the section cites;
- the draft in #646's `checks/accessibility-rd148.diff`.

**Verdict: not accepted at `023ea65aa`,** for one tier C finding, [reviewer-1](#reviewer-1-c). The two _Fulfilled requirements_ bullets that state the rule match `RD-148` as `RD-149` amends it, and #183 r2. The owner merges #647, after #646.

- **`verify` run 48155805704 passed on the head** ([CI](checks/ci.txt)). It is records-only, so it ran `scope` and `records`, and every engine job was skipped. No engine run is owed for a document.
- **No baselines proposal is owed.** The unit changes no visual row.

## Scope

- **Read:**
  - the section's three bullets and its _Missing requirements_ bullet;
  - the section against the draft. The one difference is the _Missing requirements_ bullet, as the coordinator's prompt says ([reading](checks/reading.txt));
  - `RD-148` properties 1, 3, 6, 7 and 8, `RD-149` properties 1 to 3, and #183 r2's required properties 1 to 3;
  - `emulateReducedMotion`, in `tests/support/input-commands.node.ts`;
  - the engine conditions of each material-x test file that sets the preference;
  - the latest scheduled Safari run, which #210 reports.
- **Not read:**
  - whether the sweep's cases cover every element that has a motion declaration. #646's reviews own that;
  - the component sections whose JSDoc or page step 7 also changes. They are in #646, not here.

## Against `RD-148` as amended by `RD-149`

- **_"the host sheet's one rule sets it to 0 under the preference"_** still holds.
  - `RD-149` supersedes only `RD-148` property 1's last sentence, _"No other rule sets it, and it has no initial value of its own"_. The section doesn't repeat that sentence.
  - `RD-149` adds a second declaration, `initial` on `:host` in an anonymous layer. It sets no value other than `initial`.
  - `RD-149` keeps the rest of property 1: _"its media rule is the package's one rule that gives the multiplier a value other than `initial`"_. The section's _"one rule sets it to 0"_ says the same.
- **The section doesn't state `RD-149`'s guarantee,** that no ancestor's value reaches an element. Step 7 asks the document to name the rule once, with `RD-148`. It doesn't ask for each property, so nothing is missing.
- **_"its colour, opacity and presence keep theirs"_** matches `RD-148` property 3's _keeps its time_ class:
  - `opacity`;
  - `color`, the `-color` properties, `fill` and `stroke`;
  - `display`, `overlay`, `visibility` and `content-visibility`, _"which keep an element present while its fade runs"_.
- **Each of the other claims matches its property:**
  - _"whatever `--md-*-duration` the page sets"_ is #183 r2 property 1;
  - the menu and the select's popup keep their fade and lose their growth: `RD-148` property 7;
  - the ripple reads the preference at each press, with no time for its spread and 150 ms for its fade: `RD-148` property 8, and #183 r2's witness of it;
  - the infinite animations are the indicators' own, under `RD-84` property 4: `RD-148` property 3's last case, and property 6.
- **The links resolve once #646 merges.** `../../.plan/decisions/RD-148.md` is on #646's branch and not on `main`. #647 merges after #646, so this follows the merge order and isn't a finding.

## Findings

### reviewer-1 (C)

**The _Missing requirements_ bullet says that the rows that set the preference run only in Playwright's engines. Six material-x test files set it with no engine condition, so their rows also run in Safari, and fail there.**

- **Current behaviour.** The bullet reads _"Safari's driver can't emulate the preference, so the rows that set it run only in Playwright's engines (`repo:RD-12` property 5)."_
  - At #646's head, ten test files set the preference, through `emulateReducedMotion` or `setReducedMotion` ([reading](checks/reading.txt)). Four of them give those rows a condition that keeps them out of Safari:
    - `reduced-motion.browser.test.ts`, the sweep that the section's third bullet names;
    - the sortable list's file;
    - the slider's file;
    - the switch's motion file.
  - The other six have no such condition: the select's motion file, the navigation item's and rail's reduced-motion files, the loading indicator's file, and the two progress indicators' files.
  - `emulateReducedMotion` throws _"emulateReducedMotion needs Playwright"_ under any other provider.
- **Evidence.** The scheduled Safari run 47867734885, on `614c22266` on `main`, is the one that #210's last comment reports ([CI](checks/ci.txt)). In it, rows of each of those six files fail with that error.
  - The two navigation files are unchanged at #646's head.
  - The select's and the loading indicator's files change on #646's branch, but no engine condition is added.
  - Neither progress indicator's file has an engine condition at #646's head that keeps their reduced-motion rows out of Safari.
- **Why it is a problem.** The bullet states as a fact of the tree what `RD-12` property 5 requires of these rows. It is true of the sweep, and false of six files whose rows set the same preference. A reader who trusts it would take #210's Safari failures in those files for something other than the missing condition. The draft's wording, _"Safari runs no row that needs the preference"_, was false in the same way.
- **Tier C.** `accessibility.md` is the repository's document, and no consumer reads it. No instrument depends on the sentence.
- **Required property.** The _Missing requirements_ bullet states only what holds of the rows at the tree that #647 merges onto.
- **Information for the coordinator, not part of this finding.** The six files' missing engine condition comes from before #647, and is an `RD-12` property 5 gap of its own. It shows in #210's Safari failures, which no finding names by file. I haven't checked whether an open issue already covers it.

## Limits

- No test was run. The unit is a document, and the Safari failures are read from CI's log.
- The Safari evidence is from `614c22266`, before #646. The guards at #646's head were read, not run.
