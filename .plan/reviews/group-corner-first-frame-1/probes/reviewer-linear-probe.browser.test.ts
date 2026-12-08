// #614's recheck of #611 r2: whether an insertion of N children into a connected
// parent grows linearly in N. Median of three innerHTML insertions, timed to the
// end of the setter (sync) and to a task after it (settled, which includes the
// read that the joins queue). Copied into packages/material-x/tests/ only while
// it runs. Prints PROBE lines; asserts nothing.
import { it } from 'vitest';
import '../src/button-group/connected-button-group.ts';
import '../src/button/button.ts';
import '../src/list/list-item.ts';
import '../src/list/sortable-list.ts';
import '../src/navigation/navigation-item.ts';
import '../src/navigation/navigation-rail.ts';
import '../src/select/option.ts';
import '../src/select/select.ts';
import { nextFrame } from './browser.ts';

const CASES = [
  [
    'mx-select',
    (i: number) => `<mx-option value="${i}">Option ${i}</mx-option>`,
  ],
  ['mx-sortable-list', (i: number) => `<mx-list-item>Item ${i}</mx-list-item>`],
  [
    'mx-navigation-rail',
    (i: number) =>
      `<mx-navigation-item href="#${i}">Item ${i}</mx-navigation-item>`,
  ],
  ['mx-connected-button-group', (i: number) => `<mx-button>B${i}</mx-button>`],
] as const;

const median = (samples: number[]): number =>
  Math.round(samples.sort((a, b) => a - b)[1]!);

it('times innerHTML of N children into a connected parent', async () => {
  const lines: string[] = [];
  for (const [tag, child] of CASES) {
    const cells: string[] = [];
    for (const n of [1000, 2000, 4000]) {
      const html = Array.from({ length: n }, (_, i) => child(i)).join('');
      const sync: number[] = [];
      const settled: number[] = [];
      for (let run = 0; run < 3; run++) {
        const parent = document.createElement(tag);
        parent.setAttribute('aria-label', 'Probe');
        document.body.append(parent);
        await nextFrame();
        const start = performance.now();
        parent.innerHTML = html;
        sync.push(performance.now() - start);
        await new Promise((resolve) => {
          setTimeout(resolve);
        });
        settled.push(performance.now() - start);
        parent.remove();
        await nextFrame();
      }
      cells.push(`${n}: ${median(sync)}/${median(settled)} ms`);
    }
    lines.push(`${tag} ${cells.join(', ')}`);
  }
  console.log(`PROBE linear (sync/settled)\n${lines.join('\n')}`);
}, 600_000);
