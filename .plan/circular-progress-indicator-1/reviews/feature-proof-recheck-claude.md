# `mx-circular-progress-indicator` (#384, #430) — recheck of the feature proof

**Files were read at:** `e41bc1ae9` (`material-x/circular-progress-indicator-1`, in slot c, fast-forwarded from `a5e80330e`), the head of #430. The last commit before it that changes more than records is `c599893e7`. **Diff reviewed:** `1ad731451...e41bc1ae9`.

**Governing records:**

- The [feature proof](feature-proof-claude.md) at `1ad731451`: proof-1, proof-2 and proof-4. proof-3 was the architect's.
- The [plan](../circular-progress-indicator-plan.md)'s `CP-D4` as amended at `e41bc1ae9`, with its [ruling](../circular-progress-indicator-plan.md#ruling-on-cp-d4-the-paths-are-lines).
- #401 r5, read with `node .scripts/finding.ts 401`; r5 is also the current revision.
- The implementer's [report](../circular-progress-indicator-report.md), section _Remediation of the feature proof_, at `a5e80330e`, with [`remediation.mutations.ts`](../remediation.mutations.ts) and the checks it cites.

**Lens:** feature proof, a recheck of what the remediation changed. Each claim below is my own reading or a run saved in [`checks/recheck-checks.txt`](checks/recheck-checks.txt) (§1 to §13). The mutation summaries are in [`checks/recheck-remediation-mutations.md`](checks/recheck-remediation-mutations.md) and [`checks/recheck-witnesses-mutations.md`](checks/recheck-witnesses-mutations.md), and the probes in [`probes/`](probes/) under `recheck-*`. I repaired nothing and amended no record. Each probe was copied into the package, run and removed.

**Verdict: the three findings are repaired, and the implementation meets `CP-D4` as amended. I found nothing new.** Firefox and WebKit pass in my local runs. Under `RD-15`, acceptance still waits for `verify` to pass on this head.

- **proof-1, repaired** (`7735c798e`): in Firefox, `retreat`'s seven rows off the head's keyframes pass. CP-T2's two witnesses and CP-T6's spins witness now fail their rows in Firefox, as they do in the other two engines. The remediation's `var()` mutation fails those seven rows in Firefox and survives in Chromium and WebKit, as its file expects.
- **proof-2, repaired** (`308876f5a`): a wavy indicator inserted with `innerHTML`, or parsed in a page before its module loads, keeps its wave, determinate at 0.5 and indeterminate. This holds in each engine; in WebKit the rows passed in each of five runs. Without the repair, all four rows fail in Chromium and Firefox. The `CP-D7` script's indicator, which is parsed before the module, now upgrades with its wave.
- **proof-4, repaired** (`c599893e7`), and **`CP-D4` as amended holds**:
  - On the template's 126 lines, a dash ends where the cut path ends in the three engines. That holds at a crest and a trough at 40, 48, 96 and 480px, and on the slope at 48 and 480px with round caps (§6, §8).
  - The element draws the same wavy arc and track in the three engines at six sizes and three values, within one 0.25° step apart from two anti-aliased readings under _Findings_ (§5).
  - The four new spec rows pass in each engine, and the cubic mutation fails them in each.
- **#401 r5 is untouched:** the diff doesn't change the page's sentence, `accessibility.md`'s sentence or the `itFailsInWebKit` row, and that row still fails as expected in WebKit.
- **CI:** no `verify` has run on `7735c798e` or a later commit, because Actions is in an outage. The last run, 46898276595 on `1ad731451`, is before the remediation. My verdict for Firefox and WebKit rests on the local runs below. The gate reads `verify` on this head before anything is accepted.

## Scope

**Covered:**

- The source diff of `7735c798e`, `308876f5a` and `c599893e7`: the element's connection tracking, the head's generated keyframes, the two tokens removed, `wave.ts`, and the template's four paths. I read it against the three findings, `CP-D4` as amended, `RD-88` properties 3 and 4, and #401 r5. I searched the package and `.agents` for the removed tokens and found no remaining reference.
- The added and changed rows: the four upgrade rows, the four rows of the wavy arc's ends, `circle.ts`'s `indicatorMarkup` and `read`'s frame, and `circular-template.node.test.ts`'s line reader.
- The affected files, unmutated, in Chromium (§1): the same 14 files as the feature proof, now 330 rows, all passing. In Firefox and WebKit, the unmutated passes of §3 and §4 cover the behaviour, spec and accessibility files: no row failed. The two CDP rows are skipped, and the #401 row fails as expected in WebKit.
- The remediation's 3 mutations and the implementer's 18 in the three engines, one engine at a time (§3, §4).
- Four probes in the engines that their questions are about (§5 to §8), the upgrade rows five times in WebKit (§9), the template's error and the points per crest (§10), size (§11), `CP-D7` (§12) and #401 (§13).

**Not covered:**

- The whole material-x suite. The rule asks for the affected files. The implementer's record has the suite in Chromium ([`checks/material-x-chromium-remediation.txt`](../checks/material-x-chromium-remediation.txt)), which I didn't repeat. The two head tokens' removal shifts the package-wide short names; I read that only through the size rows.
- The visual row. It is CI's, and it has no reference screenshot in the tree. The template's paths changed after the `baselines` run on `b64882a17`, so recording a reference is the owner's (`RD-13`).
- Format, lint and typecheck. They are the implementer's record and CI's `static` job.
- Safari, device pixel ratios other than the runner's, and a screen reader.

**Conditions of the runs:** a session in slot e ran browser suites on the machine during my runs. No reading here depends on timing apart from `CP-D7`, and load can only overstate that.

**A note on this record:** `a5e80330e` removed the final newline of my [`checks/feature-proof-mutations.md`](checks/feature-proof-mutations.md). No content changed.

## Findings

None. The three readings that needed a judgement:

- **Firefox at 48px and 0.3** (§5): the rows' reader puts the wavy arc's end at 114.5° in Firefox, and at 116° in Chromium and WebKit. Of the other 53 readings, 52 agree between the engines within one 0.25° step.
  - In each engine, the arc's computed dash is the same, 30 of 100, and the last ray with any arc pixel is at 115.75° (§7).
  - A plain path dashed at that share ends at 116° in each engine, where the cut path ends (§6).
  - So the 1.5° comes from the reader's half-pixel coverage threshold on an anti-aliased tip: about 0.6px at 48px. It isn't a difference in where the dash ends. It is within the spec rows' tolerance at that size, 2.1°.
- **WebKit at 200px** (§5): WebKit starts the arc at −5°, and Chromium and Firefox at −5.5°, at each of the three values. The arc's start is the path's start, with a dash offset of 0 in each engine (§7), so no engine measures a length to place it. Rasterization alone puts it in a different place. Both are within the rows' tolerance at that size, 0.69°, of the geometry's −5.2°.
- **Mutations that differ between engines** (§4): all four are in WebKit.
  - Three are the #401 row, which is `it.fails` there, so the mutator doesn't count it as failed. #401 r5 property 3 is why.
  - The fourth is CP-T5's _a grow begun on the first drawing_. In WebKit it also fails _should start a change back from the current wave_. Its expected row fails in each engine, and it failed the same eight rows at `35f905594`. The extra row is caught in WebKit, not missed elsewhere.
  - proof-2's mutation doesn't run in WebKit. Its file says why: without the repair, WebKit passed the `innerHTML` rows and failed the parsed rows in some runs only, which matches the feature proof's reading that WebKit kept the wave. With the repair, WebKit passes all four rows in each of five runs (§9).

## Finding by finding

| Finding | Required property | Reading | Evidence |
| --- | --- | --- | --- |
| proof-1 | In the three engines, the indeterminate head is at `retreat`'s share at each of `CP-T2`'s times, under both settings, and the witnesses of `CP-T2` and `CP-T6` fail their rows in each engine | **Met.** The `arc-head` keyframes are generated with the literal 0.1 and 0.87. The seven rows pass in Firefox. `CP-T2: the head on linear` fails 7 rows, `CP-T2: spins of 300 ms` fails 1 and `CP-T6: the spins kept` fails 4 in Firefox. | §3, §4 |
| proof-2 | In the three engines, a wavy indicator upgraded while connected draws the full wave in its first frame and keeps it; a row builds that path and fails when the element begins a change before its states are known | **Met.** Until `connected` runs, `update` sets `d` and begins no `<animate>`. After a disconnection it does the same, and the next connection begins a 1 ms change to the current shape. Four rows, `innerHTML` and parsed in an iframe, pass in each engine. Putting back `isConnected` fails all four in Chromium and Firefox. | §1, §3, §9; read |
| proof-4 | In the three engines, at the token size and at a size that a page sets, the wavy arc's ends are where the progress puts them, and the gap is the token's within the rows' tolerance | **Met.** At 0.5 the arc runs from −5.25° to 186° at 48 and 480px in each engine, against −5.2° and 186.1°, and the track starts at 195.5° and 195.75°, against 195.6°. The four new rows read both caps at 48 and 480px, and the cubic mutation fails them in each engine. | §3, §5, §8 |

## `CP-D4` as amended

| Clause | Reading | Evidence |
| --- | --- | --- |
| Two paths with the same commands, generated at build time from the cosine, ring at 0 and wave at 1 | **Holds.** All four template paths are `M`, 125 relative `l` and `z`. That is 126 lines, from the same `circlePath` at amplitudes 0 and 1. Each relative step is the difference of two points rounded to 0.01, so the steps add up to the rounded points without drift. | §10; read |
| Within 0.05dp of the cosine | **Holds:** 0.0486dp for the wave, 0.0111dp for the ring. | §10 |
| A dash on either path ends where the same path cut at that share ends, in each engine at each size | **Holds** at every share and size that I read: 1/3 and 1/2 at 40, 48, 96 and 480px, and four vertices on a slope at 48 and 480px with round caps, in the three engines. The element agrees between engines at 40 to 480px, apart from the reader's threshold at 48px and 0.3, and the arc's rasterized start at 200px. | §5 to §8 |
| Among lines, the commands chosen by bytes | **Holds:** 14 points per crest are the fewest uniform ones within 0.05dp after rounding, since 13 reach 0.0568dp. The lines are relative with leading zeros dropped. The template is 922 B Brotli, against the cubics' 910 B. | §10 |
| The witnesses: the spec rows on the wavy arc's two caps at 0.5, at the tokenized size and 480px | **Hold:** the cubic mutation fails them at 480px in Chromium, and at the tokenized size, with the wavy gap, in Firefox and WebKit, as the ruling says. | §3 |

## The implementer's claims

| Claim | Reading |
| --- | --- |
| The 18 witness mutations as expected in each engine, four differing in WebKit | **Confirmed at `e41bc1ae9`**, with the same counts in each engine (§4). |
| The 3 remediation mutations as expected; proof-2's in Chromium and Firefox | **Confirmed at `e41bc1ae9`** (§3). |
| Size: circular 3200 → 3247 B, `complete` 36317 → 36288 B | **Confirmed** for the head: 3247 and 36288 (§11). The bases are the feature proof's readings. |
| `CP-D7`: 1.60 to 1.82 ms per frame on the wave | **The conclusion holds:** 1.33 to 1.80 ms per frame in five runs, against 0.32 to 0.35 ms for the control, under the 2 ms stop (§12). |
| The proof-4 probe: dash and cut agree on lines in each engine | **Confirmed:** the same readings in each engine (§8). |
| 0.0486dp at 14 per crest, 0.057dp at 13 | **Confirmed** (§10). |
| #401 r5's row still an expected fail in WebKit | **Confirmed** (§3, §4, §13). |

## Mutations

Repeated in the three engines (§3, §4): the remediation's three and the implementer's 18. The remediation changed the arc's paths, the first drawing and the head's keyframes. Nearly every witness reads one of them, and their mechanisms are animation, SMIL timing, custom element timing and rasterization, which engines implement differently. proof-2's ran in Chromium and Firefox, as its file restricts it and says why. CP-T6's sheet-read witness ran in WebKit only, as before.

Read from the implementer's record: none.

Added by me: none. The probes in §5 to §8 read the unmutated element and plain paths.
