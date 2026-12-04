# `mx-loading-indicator` (#382, #392) — second recheck

**Files were read at:** `f5ebe17cf` (`material-x/loading-indicator-1`, the head of #392, detached in slot d and clean). **Diff reviewed:** `04ed546fa`, the [recheck](recheck-claude.md)'s commit, to `f5ebe17cf`: `0d0932908`, the architect's, and `f5ebe17cf`, the implementer's.

**Governing records:**

- The recheck's findings recheck-1 to recheck-3.
- #401 at revision 1, read with `node .scripts/finding.ts 401 r1`: its witnesses and property 3.
- `RD-84`'s status as amended in `0d0932908`.

**Lens:** a recheck of what changed for recheck-1 to recheck-3, in the three engines. Each claim below is my own reading, or a run saved in [`checks/second-recheck-checks.txt`](checks/second-recheck-checks.txt) (§1 to §3). I repaired nothing and amended no record. Each local edit was reverted, and the tree is clean.

**Verdict: recheck-1 to recheck-3 are closed, and I found nothing new.** `verify` run 46664701908 passed on `f5ebe17cf`.

## Scope

**Covered:**

- The two #401 rows in the three engines:
  - alone together, each alone and in the whole file, unmodified;
  - in WebKit without the expected failure;
  - with the reduced-motion rule removed (§1, §2).
- The component page's sentence against #401 r1's property 3 and `RD-84`'s status.
- The report's and the plan's lines on it.
- The description of #392.
- CI's run on the head (§3).

**Not covered:** the rest of the suite. The diff changes no other source or test file, and `verify` passed.

## The recheck's findings

| Finding | Reading |
| --- | --- |
| recheck-1, the _turned on_ #401 row's WebKit failure borrowed from earlier rows | **Closed.** The row now connects an indicator, turns reduced motion off, waits two frames and removes it, then turns reduced motion on and connects a new one (`browser.test.ts:270`). So it builds #401 r1's witness sequence itself.<br><br>**Unmodified:** Chromium and Firefox pass the two rows alone, each row alone and the whole file (47). WebKit reports each row as an expected fail alone, both together, and in the whole file (45 passed and 2 expected fail).<br><br>**Without the expected failure,** WebKit fails each row alone and in the whole file, with #401's values: all four animations after the setting was turned on, the rotation alone after it was turned off (§1).<br><br>**Without the reduced-motion rule,** the _turned on_ row fails in Chromium and Firefox. In WebKit the _turned off_ row passes, so `it.fails` reports it (§2). |
| recheck-2, the Safari sentence broader than the behaviour | **Closed.** `loading-indicator.mdx:75` now reads: _"In Safari, if an indicator was shown earlier on the page and none is on it when the setting changes, the indicators added afterwards keep the motion from before the change."_ That is #401 r1's property 3, word for word, and it agrees with the evidence: scenario A, the recheck's §5; scenario B, the feature proof's §6; and §1 here. `RD-84`'s status, the plan's revision and the report's _Engines_ lines state the same precondition. |
| recheck-3, the description of #392 | **Closed.** The description at `f5ebe17cf` gives 3967 B and 29639 → 33107 B (+3468), forced colours in both forms, the two #401 rows and the Safari sentence, and the architect's dispositions with Q5 (a). It says _Closes #382_ and _Refs #401_. |

## Findings

**None.** recheck-1 to recheck-3 are closed. Every changed row behaves as its title says in each engine, alone and in the whole file, and the reduced-motion mutation is caught where the mechanism can show it.

## Next

The unit is ready for the coordinator's acceptance step. `verify` passed on `f5ebe17cf`, and this record's commit changes only records. Merging is the owner's.
