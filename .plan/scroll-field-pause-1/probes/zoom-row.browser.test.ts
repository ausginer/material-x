// The eight cases of the row of the zoom, with the recommended repair. Put it in packages/material-x/tests/scroll-field/.
// LATE: 'wait48' makes each step 48ms later, 'busy60' makes the page busy for up to 60ms in each frame, and 'none' does neither.
// As it is on main: isGliding false, and no wait for `changed`.
import { afterAll, describe, expect, it } from 'vitest';
import { commands } from 'vitest/browser';
import { nextFrame } from '../browser.ts';
import {
  countChanges,
  createBox,
  createField,
  getScroller,
  readMiddle,
  recordEvents,
  whenFree,
  whenRested,
  type Attributes,
} from './scroll-field.fixtures.ts';
const LISTS: ReadonlyArray<Readonly<{ list: string; attributes: Attributes }>> =
  [
    { list: 'from 0 to 10000', attributes: { value: '5000', max: '10000' } },
    { list: 'with loop', attributes: { value: '40', max: '59', loop: '' } },
  ];
const LATE: string = 'wait48';
const lines: string[] = [];
afterAll(async () => {
  await commands.writeFile('zz-out.txt', lines.join('\n') + '\n');
});
const wait = async (ms: number) =>
  await new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
describe('row', () => {
  it.each(
    Array.from({ length: 12 }, (_, run) =>
      LISTS.flatMap((list) =>
        ['', 'zoom: 1; transition: zoom 400ms;'].flatMap((css) =>
          [0.8, 1.5].map((zoom) => ({ ...list, css, zoom, run })),
        ),
      ),
    ).flat(),
  )(
    '$run $list $zoom "$css"',
    { timeout: 20_000 },
    async ({ list, attributes, css, zoom, run }) => {
      const engine = navigator.userAgent.includes('Firefox')
        ? 'firefox'
        : navigator.userAgent.includes('Chrome')
          ? 'chromium'
          : 'webkit';
      const box = createBox(css);
      const field = await createField(attributes, box);
      const log = recordEvents(field);
      const start = field.value;
      const scroller = getScroller(field);
      await whenFree();
      let isOver = false;
      const busy = () => {
        const end = performance.now() + Math.random() * 60;
        while (performance.now() < end);
        if (!isOver) requestAnimationFrame(busy);
      };
      if (LATE === 'busy60') requestAnimationFrame(busy);
      let isGliding = true;
      field.shadowRoot!.addEventListener(
        'scrollend',
        (event) => {
          if (isGliding) event.stopPropagation();
        },
        { capture: true },
      );
      const changed = new Promise((resolve) => {
        field.addEventListener('change', resolve, { once: true });
      });
      const glide = async (frames: number) => {
        for (let i = 0; i < frames; i += 1) {
          scroller.scrollBy({ top: 13, behavior: 'instant' });
          await nextFrame();
          if (LATE === 'wait48') await wait(48);
        }
      };
      await glide(4);
      await wait(0);
      box.style.zoom = String(zoom);
      await glide(8);
      isGliding = false;
      await Promise.race([changed, wait(5000)]);
      await whenRested(field);
      isOver = true;
      const { value } = field;
      const { text, offset } = readMiddle(field);
      const bad: string[] = [];
      if (!(value > start)) bad.push('not further');
      if (!(value <= start + 3)) bad.push('past 3');
      if (text !== String(value)) bad.push('text');
      if (Math.abs(offset) > 1) bad.push('offset ' + offset);
      if (log.at(-1) !== 'change ' + value || countChanges(log) !== 1)
        bad.push('changes ' + countChanges(log));
      if (log.length !== value - start + 1) bad.push('log ' + log.length);
      lines.push(
        [
          engine,
          run,
          list,
          zoom,
          css ? 'transition' : 'at once',
          value - start,
          bad.join(',') || 'ok',
        ].join(' | '),
      );
      expect(true).toBe(true);
    },
  );
});
