// #614's recheck: the cost of an insertion of many children into a connected
// parent, now that each child's connection makes the parent read its slot.
// Copied into packages/material-x/tests/ only while it runs. Prints PROBE lines; asserts nothing.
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

it('times innerHTML of N children into a connected parent', async () => {
  const lines: string[] = [];
  for (const [tag, child] of CASES) {
    const cells: string[] = [];
    for (const n of [100, 500, 1000]) {
      const html = Array.from({ length: n }, (_, i) => child(i)).join('');
      const samples: number[] = [];
      for (let run = 0; run < 3; run++) {
        const parent = document.createElement(tag);
        parent.setAttribute('aria-label', 'Probe');
        document.body.append(parent);
        await nextFrame();
        const start = performance.now();
        parent.innerHTML = html;
        samples.push(performance.now() - start);
        parent.remove();
        await nextFrame();
      }
      samples.sort((a, b) => a - b);
      cells.push(`${n}: ${Math.round(samples[1]!)} ms`);
    }
    lines.push(`${tag} ${cells.join(', ')}`);
  }
  console.log(`PROBE\n${lines.join('\n')}`);
});
