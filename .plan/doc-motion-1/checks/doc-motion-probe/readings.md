# Document-level reduced-motion multiplier: probe readings, 2026-12-10

**Committed 2026-12-10 by the architect** on `repo/doc-motion-probe-1`, from Mx Architect Explainer's scratch directory, for #671, as `findings.md` _Evidence_ asks. The files are as the Explainer left them, but for this paragraph and the formatter's changes to the `.ts` file and this one. Not committed: `stale-plugin-runs/`, the void runs that the next paragraph names, and `debug.browser.test.ts`, the Explainer's check of that build. `batch1.log`'s second section, _the repository's rows under the document sheet_, is those void runs; `batch3.log` has the valid ones. `run.sh` takes `S`, this directory, and runs from `packages/material-x` at `e73f5b60a`.

Slot g at e73f5b60a (origin/main), Playwright 1.65.0 (Firefox 159). Mutations by mutate.py, restored after each run; nothing committed. First batch's suite runs (stale-plugin-runs/) are void: slot g's vite-custom-element-assets build predated the multiplier visitor. Rebuilt with nx run-many -t build; probe-file readings don't depend on the visitor.

## Probe file: cases with any stale reading (10 iterations each; others 0 of 10)

### none / chromium

(none stale)

### none / firefox

READING fab reconnect to reduce: 10 stale of 10, 0 still stale a frame later READING fab reconnect to no-preference: 10 stale of 10, 0 still stale a frame later READING loading reconnect to reduce: 10 stale of 10, 0 still stale a frame later READING loading reconnect to no-preference: 10 stale of 10, 0 still stale a frame later READING circular reconnect to reduce: 10 stale of 10, 0 still stale a frame later READING circular reconnect to no-preference: 10 stale of 10, 0 still stale a frame later

### none / webkit

READING fab handler to reduce: 10 stale of 10, 0 still stale a frame later READING fab handler to no-preference: 10 stale of 10, 0 still stale a frame later READING fab microtask to reduce: 10 stale of 10, 0 still stale a frame later READING fab microtask to no-preference: 10 stale of 10, 0 still stale a frame later READING fab reconnect to reduce: 10 stale of 10, 0 still stale a frame later READING fab reconnect to no-preference: 10 stale of 10, 0 still stale a frame later READING loading after to reduce: 1 stale of 10, 1 still stale a frame later READING loading handler to reduce: 10 stale of 10, 0 still stale a frame later READING loading handler to no-preference: 10 stale of 10, 0 still stale a frame later READING loading microtask to reduce: 10 stale of 10, 0 still stale a frame later READING loading microtask to no-preference: 10 stale of 10, 0 still stale a frame later READING loading reconnect to reduce: 10 stale of 10, 0 still stale a frame later READING loading reconnect to no-preference: 10 stale of 10, 0 still stale a frame later READING circular after to reduce: 1 stale of 10, 1 still stale a frame later READING circular handler to reduce: 10 stale of 10, 0 still stale a frame later READING circular handler to no-preference: 10 stale of 10, 0 still stale a frame later READING circular microtask to reduce: 10 stale of 10, 0 still stale a frame later READING circular microtask to no-preference: 10 stale of 10, 0 still stale a frame later READING circular reconnect to reduce: 10 stale of 10, 0 still stale a frame later READING circular reconnect to no-preference: 10 stale of 10, 0 still stale a frame later

### r7 / chromium

(none stale)

### r7 / firefox

READING fab reconnect to reduce: 10 stale of 10, 0 still stale a frame later READING fab reconnect to no-preference: 10 stale of 10, 0 still stale a frame later READING loading reconnect to reduce: 10 stale of 10, 0 still stale a frame later READING loading reconnect to no-preference: 10 stale of 10, 0 still stale a frame later READING circular reconnect to reduce: 10 stale of 10, 0 still stale a frame later READING circular reconnect to no-preference: 10 stale of 10, 0 still stale a frame later

### r7 / webkit

READING fab handler to reduce: 10 stale of 10, 0 still stale a frame later READING fab handler to no-preference: 10 stale of 10, 0 still stale a frame later READING fab microtask to reduce: 10 stale of 10, 0 still stale a frame later READING fab microtask to no-preference: 10 stale of 10, 0 still stale a frame later READING fab reconnect to reduce: 10 stale of 10, 0 still stale a frame later READING fab reconnect to no-preference: 10 stale of 10, 0 still stale a frame later READING loading handler to reduce: 10 stale of 10, 0 still stale a frame later READING loading handler to no-preference: 10 stale of 10, 0 still stale a frame later READING loading microtask to reduce: 10 stale of 10, 0 still stale a frame later READING loading microtask to no-preference: 10 stale of 10, 0 still stale a frame later READING loading reconnect to reduce: 10 stale of 10, 0 still stale a frame later READING loading reconnect to no-preference: 10 stale of 10, 0 still stale a frame later READING circular handler to reduce: 10 stale of 10, 0 still stale a frame later READING circular handler to no-preference: 10 stale of 10, 0 still stale a frame later READING circular microtask to reduce: 10 stale of 10, 0 still stale a frame later READING circular microtask to no-preference: 10 stale of 10, 0 still stale a frame later READING circular reconnect to reduce: 10 stale of 10, 0 still stale a frame later READING circular reconnect to no-preference: 10 stale of 10, 0 still stale a frame later

### doc / chromium

(none stale)

### doc / firefox

READING loading reconnect to reduce: 10 stale of 10, 10 still stale a frame later READING loading reconnect to no-preference: 10 stale of 10, 10 still stale a frame later READING loading reconnect-after to reduce: 10 stale of 10, 10 still stale a frame later READING loading reconnect-after to no-preference: 10 stale of 10, 10 still stale a frame later READING circular reconnect to reduce: 10 stale of 10, 10 still stale a frame later READING circular reconnect to no-preference: 10 stale of 10, 10 still stale a frame later READING circular reconnect-after to reduce: 10 stale of 10, 10 still stale a frame later READING circular reconnect-after to no-preference: 10 stale of 10, 10 still stale a frame later

### doc / webkit

READING loading after to reduce: 10 stale of 10, 10 still stale a frame later READING loading handler to reduce: 10 stale of 10, 10 still stale a frame later READING loading microtask to reduce: 10 stale of 10, 10 still stale a frame later READING loading reconnect to reduce: 10 stale of 10, 10 still stale a frame later READING loading reconnect-after to reduce: 10 stale of 10, 10 still stale a frame later READING circular after to reduce: 10 stale of 10, 10 still stale a frame later READING circular handler to reduce: 10 stale of 10, 10 still stale a frame later READING circular microtask to reduce: 10 stale of 10, 10 still stale a frame later READING circular reconnect to reduce: 10 stale of 10, 10 still stale a frame later READING circular reconnect-after to reduce: 10 stale of 10, 10 still stale a frame later

### docprop / chromium

(none stale)

### docprop / firefox

READING loading reconnect to reduce: 10 stale of 10, 10 still stale a frame later READING loading reconnect to no-preference: 10 stale of 10, 10 still stale a frame later READING loading reconnect-after to reduce: 10 stale of 10, 10 still stale a frame later READING loading reconnect-after to no-preference: 10 stale of 10, 10 still stale a frame later READING circular reconnect to reduce: 10 stale of 10, 10 still stale a frame later READING circular reconnect to no-preference: 10 stale of 10, 10 still stale a frame later READING circular reconnect-after to reduce: 10 stale of 10, 10 still stale a frame later READING circular reconnect-after to no-preference: 10 stale of 10, 10 still stale a frame later

### docprop / webkit

READING loading after to reduce: 10 stale of 10, 10 still stale a frame later READING loading handler to reduce: 10 stale of 10, 10 still stale a frame later READING loading microtask to reduce: 10 stale of 10, 10 still stale a frame later READING loading reconnect to reduce: 10 stale of 10, 10 still stale a frame later READING loading reconnect-after to reduce: 10 stale of 10, 10 still stale a frame later READING circular after to reduce: 10 stale of 10, 10 still stale a frame later READING circular handler to reduce: 10 stale of 10, 10 still stale a frame later READING circular microtask to reduce: 10 stale of 10, 10 still stale a frame later READING circular reconnect to reduce: 10 stale of 10, 10 still stale a frame later READING circular reconnect-after to reduce: 10 stale of 10, 10 still stale a frame later

### docsq / chromium

(none stale)

### docsq / firefox

(none stale)

### docsq / webkit

(none stale)

## Repository rows

== docsq probe webkit docsq doc-motion-probe.browser.test.ts: 30 passed (30) (other vitest processes at start: 1) firefox docsq doc-motion-probe.browser.test.ts: 30 passed (30) (other vitest processes at start: 1) chromium docsq doc-motion-probe.browser.test.ts: 30 passed (30) (other vitest processes at start: 1) == the repository's rows chromium none reduced-motion.browser.test.ts: 82 passed (82) (other vitest processes at start: 1) chromium none select-motion.browser.test.ts: 4 passed (4) (other vitest processes at start: 1) firefox none reduced-motion.browser.test.ts: 82 passed (82) (other vitest processes at start: 1) firefox none select-motion.browser.test.ts: 4 passed (4) (other vitest processes at start: 1) webkit none reduced-motion.browser.test.ts: 82 passed (82) (other vitest processes at start: 1) webkit none select-motion.browser.test.ts: 4 passed (4) (other vitest processes at start: 1) chromium doc reduced-motion.browser.test.ts: 1 failed | 81 passed (82) (other vitest processes at start: 1) chromium doc select-motion.browser.test.ts: 4 passed (4) (other vitest processes at start: 1) chromium doc private-properties.browser.test.ts: 23 failed | 27 passed (50) (other vitest processes at start: 1) firefox doc reduced-motion.browser.test.ts: 1 failed | 81 passed (82) (other vitest processes at start: 1) firefox doc select-motion.browser.test.ts: 4 passed (4) (other vitest processes at start: 1) firefox doc private-properties.browser.test.ts: 23 failed | 27 passed (50) (other vitest processes at start: 1) webkit doc reduced-motion.browser.test.ts: 1 failed | 81 passed (82) (other vitest processes at start: 1) webkit doc select-motion.browser.test.ts: 4 passed (4) (other vitest processes at start: 1) webkit doc private-properties.browser.test.ts: 23 failed | 27 passed (50) (other vitest processes at start: 1) chromium docprop reduced-motion.browser.test.ts: 1 failed | 81 passed (82) (other vitest processes at start: 1) chromium docprop select-motion.browser.test.ts: 4 passed (4) (other vitest processes at start: 1) chromium docprop private-properties.browser.test.ts: 23 failed | 27 passed (50) (other vitest processes at start: 1) firefox docprop reduced-motion.browser.test.ts: 1 failed | 81 passed (82) (other vitest processes at start: 1) firefox docprop select-motion.browser.test.ts: 4 passed (4) (other vitest processes at start: 1) firefox docprop private-properties.browser.test.ts: 23 failed | 27 passed (50) (other vitest processes at start: 1) webkit docprop reduced-motion.browser.test.ts: 1 failed | 81 passed (82) (other vitest processes at start: 1) webkit docprop select-motion.browser.test.ts: 4 passed (4) (other vitest processes at start: 1) webkit docprop private-properties.browser.test.ts: 23 failed | 27 passed (50) (other vitest processes at start: 1) chromium docsq reduced-motion.browser.test.ts: 1 failed | 81 passed (82) (other vitest processes at start: 1) chromium docsq select-motion.browser.test.ts: 4 passed (4) (other vitest processes at start: 1) chromium docsq private-properties.browser.test.ts: 23 failed | 27 passed (50) (other vitest processes at start: 1) firefox docsq reduced-motion.browser.test.ts: 1 failed | 81 passed (82) (other vitest processes at start: 1) firefox docsq select-motion.browser.test.ts: 4 passed (4) (other vitest processes at start: 1) firefox docsq private-properties.browser.test.ts: 23 failed | 27 passed (50) (other vitest processes at start: 1) webkit docsq reduced-motion.browser.test.ts: 1 failed | 81 passed (82) (other vitest processes at start: 1) webkit docsq select-motion.browser.test.ts: 4 passed (4) (other vitest processes at start: 1) webkit docsq private-properties.browser.test.ts: 23 failed | 27 passed (50) (other vitest processes at start: 1) == done3
