# A circular progress indicator whose wave stays flat

Why the row _should grow the wave on standard when the progress passes 0.1_ failed once, in Firefox, in run 51406535985 of the merge queue on 2026-12-23. Read on 2026-12-24 at `3e6891cd3`, whose progress-indicator source and tests are those of `458ef2d87`. It repairs nothing.

**The row read a real state of the component.** The indicator morphs its arc with two `<animate>` elements, the first toward the wave and the second toward the ring, and both freeze at their end. Of two that begin at the same time, the later one in the document wins. So when both begin at the same time, the ring stays over the wave, and nothing ends it.

[`wave-tie.browser.test.ts`](probes/wave-tie.browser.test.ts.txt) reads what an indicator draws 1.2 s after two changes that come close together, and then repeats the row's own steps. It says how to run it.

| Two changes | [Firefox 159](checks/firefox.txt) | [Chromium 158](checks/chromium.txt) | [WebKit 27.2](checks/webkit.txt) |
| --- | --- | --- | --- |
| Connected at 0.05, then 0.5 in the same task or in a microtask | Flat, 6 of 6 | Flat, 4 of 4 | The wave, 4 of 4 |
| Connected at 0.5, then `wavy` in the same task | Flat, 3 of 3 | Flat, 2 of 2 | The wave, 2 of 2 |
| Connected bare, then 0.5 and `wavy` in the same task | Flat, 3 of 3 | Flat, 2 of 2 | The wave, 2 of 2 |
| Drawn at 0.5, then 0.97 and 0.5 in one task | Flat, 3 of 3 | Flat, 2 of 2 | The wave, 2 of 2 |
| Connected at 0.05, then 0.5 after one frame | Flat, 3 of 3 here, and 10 of 100 in the rounds below | Flat, 1 of 2 | The wave, 2 of 2 |
| Connected at 0.05, then 0.5 after 300 ms | The wave, 3 of 3 | The wave, 2 of 2 | The wave, 2 of 2 |

A flat one stays flat when the value changes again, to 0.6. The SVG's clock is the difference between the engines: in Chromium and Firefox it stands still within a frame, and in WebKit it moves.

**The row's own steps** wait for two frames between the connection and the change. In Firefox the clock can still be at 0 after them:

| Before the indicator is created | Firefox, tied rounds | Chromium | WebKit |
| --- | --- | --- | --- |
| Nothing | 0 of 100 | 0 of 60 | 0 of 60 |
| The main thread is busy for 60 ms | 2 of 100 | 0 of 60 | 0 of 60 |
| The page is idle for 300 ms | 3 of 100 | 0 of 60 | 0 of 60 |

Each of those five rounds read 2.79557196016999, and the run in CI read 2.7955719601699975. The rate depends on the machine: its load average was between 50 and 95.

**#1016 isn't the cause.** The reading is the same on `3e6891cd3`, which doesn't have it. It changes core's `Spring` class, and the indicator uses `springTransition` alone, which it doesn't change.
