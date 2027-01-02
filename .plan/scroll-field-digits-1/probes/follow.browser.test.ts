/**
 * Whether the rows of `mx-scroll-field` can follow an enlarged text in the
 * style sheet alone, which the decision rejects as (b), and whether the chosen
 * number then stays in the middle.
 *
 * Copy it to `packages/material-x/tests/scroll-field/` and run it there with
 * `aube exec just test`, in Chromium.
 */
import { afterEach, expect, it } from 'vitest';
import { nextFrame, settleAnimations } from '../browser.ts';
import { enlargeText, restoreText } from '../enlarged-text.fixtures.ts';
import {
  createField,
  getScroller,
  readMiddle,
} from './scroll-field.fixtures.ts';

afterEach(restoreText);

it('reads the rows that follow a line of the host', async () => {
  // A registered length is computed on the host, from the host's line.
  CSS.registerProperty({
    name: '--_row-height',
    syntax: '<length>',
    inherits: true,
    initialValue: '0px',
  });
  const readings: string[] = [];

  for (const order of ['before the field is drawn', 'while it is drawn']) {
    for (const percent of [100, 130, 200]) {
      await restoreText();
      if (order.startsWith('before')) {
        await enlargeText(percent);
      }
      const field = await createField({
        max: '59',
        value: '30',
        style:
          'text-size-adjust: inherit; line-height: 36px; --_row-height: calc(16px + 1lh);',
      });
      if (order.startsWith('while')) {
        await enlargeText(100);
        await settleAnimations(field);
        await enlargeText(percent);
      }
      for (let frame = 0; frame < 30; frame += 1) {
        await nextFrame();
      }
      const chosen = getScroller(field).querySelector('.chosen')!;
      const { text, offset } = readMiddle(field);
      readings.push(
        `${percent}%, enlarged ${order}: row ${chosen.getBoundingClientRect().height}px, digits at ${getComputedStyle(chosen, '::before').fontSize}, the nearest number to the middle is ${text}, ${offset}px from it, and the chosen one is ${(chosen as HTMLElement).dataset['text']}`,
      );
      field.remove();
    }
  }

  expect(readings.join('\n')).toBe('');
});
