// #614's recheck of #611 r2: announcements of elements nested in an assigned
// element. Counts the parent's reads of its unnamed slot from an innerHTML of one
// assigned wrapper holding N nested announcers to a task after it, for N = 50 and
// 200, and whether a nested list item got the sortable list's description.
// Copied into packages/material-x/tests/ only while it runs. Prints PROBE lines.
import { it, vi } from 'vitest';
import '../src/button-group/connected-button-group.ts';
import '../src/button/button.ts';
import '../src/list/list-item.ts';
import '../src/list/list.ts';
import '../src/list/sortable-list.ts';
import '../src/select/option.ts';
import '../src/select/select.ts';
import { nextFrame } from './browser.ts';

const repeat = (n: number, html: (i: number) => string): string =>
  Array.from({ length: n }, (_, i) => html(i)).join('');

const CASES = [
  [
    'mx-connected-button-group',
    (n: number) =>
      `<div>${repeat(n, (i) => `<mx-button>B${i}</mx-button>`)}</div>`,
  ],
  [
    'mx-select',
    (n: number) =>
      `<div>${repeat(n, (i) => `<mx-option value="${i}">${i}</mx-option>`)}</div>`,
  ],
  [
    'mx-sortable-list',
    (n: number) =>
      `<mx-list-item>A<mx-list slot="trail">${repeat(n, (i) => `<mx-list-item>Inner ${i}</mx-list-item>`)}</mx-list></mx-list-item>`,
  ],
] as const;

it('counts the reads that nested announcers cause', async () => {
  const lines: string[] = [];
  for (const [tag, html] of CASES) {
    const cells: string[] = [];
    for (const n of [50, 200]) {
      const parent = document.createElement(tag);
      parent.setAttribute('aria-label', 'Probe');
      document.body.append(parent);
      await nextFrame();
      const slot = parent.shadowRoot!.querySelector('slot:not([name])');
      const spy = vi.spyOn(HTMLSlotElement.prototype, 'assignedElements');
      parent.innerHTML = html(n);
      await new Promise((resolve) => {
        setTimeout(resolve);
      });
      const reads = spy.mock.contexts.filter(
        (context) => context === slot,
      ).length;
      spy.mockRestore();
      await nextFrame();
      const described = parent.querySelectorAll(
        'mx-list mx-list-item[aria-description]',
      ).length;
      cells.push(
        `${n}: ${reads} reads${tag === 'mx-sortable-list' ? `, ${described} nested described` : ''}`,
      );
      parent.remove();
    }
    lines.push(`${tag} ${cells.join(', ')}`);
  }
  console.log(`PROBE nested\n${lines.join('\n')}`);
});
