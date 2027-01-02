// Copy to packages/material-x/tests/scroll-field/zz-pause.browser.test.ts. It writes zz-pause.json.
// @ts-nocheck
import { expect, it } from 'vitest';
import { server, commands } from 'vitest/browser';
import { nextFrame } from '../browser.ts';
import {
  createField,
  getScroller,
  readMiddle,
  whenFree,
  whenRested,
} from './scroll-field.fixtures.ts';
// The row of scroll-field-scrolling.browser.test.ts:1441 with one pause of 260ms after step k.
it('pauses', { timeout: 600000 }, async () => {
  const out = [];
  for (let round = 0; round < 2; round += 1)
    for (let k = 0; k <= 16; k += 1) {
      const field = await createField({ value: '40', max: '1000' });
      let count = 0;
      const log = [];
      field.addEventListener('input', () => {
        count += 1;
        field.max = field.value + 50 + count;
        log.push('i' + field.value);
      });
      field.addEventListener('change', () => log.push('c' + field.value));
      await whenFree();
      const s = getScroller(field);
      for (let f = 1; f <= 16; f += 1) {
        s.scrollBy({ top: 13, behavior: 'instant' });
        await nextFrame();
        if (f === k) {
          const t = performance.now();
          while (performance.now() - t < 260) {}
        }
      }
      await whenRested(field);
      out.push(k + ': ' + readMiddle(field).text + ' ' + log.join(' '));
      field.remove();
    }
  await commands.writeFile('./zz-pause.json', JSON.stringify(out));
  expect(out.length).toBe(34);
});
