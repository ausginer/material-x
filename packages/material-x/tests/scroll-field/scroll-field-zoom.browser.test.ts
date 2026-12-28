import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import type ScrollField from '../../src/scroll-field/scroll-field.ts';
import { centreOf, nextFrame } from '../browser.ts';
import {
  countChanges,
  createBox,
  createField,
  createPlainScroller,
  getScroller,
  readMiddle,
  recordEvents,
  REST_MS,
  ROW,
  turnWheel,
  whenRested,
  whenStill,
  type Attributes,
} from './scroll-field.fixtures.ts';

const NOTCH = 120;

const LISTS: ReadonlyArray<Readonly<{ list: string; attributes: Attributes }>> =
  [
    { list: 'from 0 to 10000', attributes: { value: '5000', max: '10000' } },
    { list: 'with loop', attributes: { value: '40', max: '59', loop: '' } },
  ];
const ZOOMS = [0.55, 0.75, 0.8, 1.5] as const;
const CASES = LISTS.flatMap((list) => ZOOMS.map((zoom) => ({ ...list, zoom })));

/** What a zoom must leave as it is. The middle is within a pixel. */
function read(field: ScrollField, log: readonly string[]) {
  const { text, offset } = readMiddle(field);

  return {
    value: String(field.value),
    text,
    isInMiddle: Math.abs(offset) <= 1,
    log,
  };
}

function unchanged({ value }: Attributes) {
  return { value, text: value, isInMiddle: true, log: [] };
}

describe('A field under a CSS zoom', () => {
  it.each(CASES)(
    'should show its number in a list $list at a zoom of $zoom',
    async ({ attributes, zoom }) => {
      const field = await createField(attributes, createBox(`zoom: ${zoom};`));
      const log = recordEvents(field);

      await whenRested(field);

      expect(read(field, log)).toStrictEqual(unchanged(attributes));
    },
  );

  it.each(CASES)(
    'should show its number in a list $list after the zoom becomes $zoom',
    async ({ attributes, zoom }) => {
      const box = createBox('');
      const field = await createField(attributes, box);
      const log = recordEvents(field);

      box.style.setProperty('zoom', String(zoom));
      await whenRested(field);

      expect(read(field, log)).toStrictEqual(unchanged(attributes));
    },
  );

  it.each(CASES)(
    'should show its number in a list $list after a transition of the zoom to $zoom',
    async ({ attributes, zoom }) => {
      const box = createBox('zoom: 1; transition: zoom 400ms;');
      const field = await createField(attributes, box);
      const log = recordEvents(field);

      const ended = new Promise((resolve) => {
        box.addEventListener('transitionend', resolve, { once: true });
      });
      box.style.setProperty('zoom', String(zoom));
      await ended;
      await whenRested(field);

      expect(read(field, log)).toStrictEqual(unchanged(attributes));
    },
  );

  it.each(
    ZOOMS.flatMap((zoom) => [
      {
        zoom,
        movement: 'a key',
        move: async (field: ScrollField) => {
          field.focus();
          await userEvent.keyboard('{ArrowDown}');
        },
      },
      {
        zoom,
        movement: 'a scroll between two numbers',
        move: async (field: ScrollField) => {
          await nextFrame();
          getScroller(field).scrollTo({
            top: 41.3 * ROW,
            behavior: 'instant',
          });
        },
      },
    ]),
  )(
    'should keep the number of $movement whose rest ends before the browser tells of a zoom of $zoom',
    async ({ zoom, move }) => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      onTestFinished(() => {
        vi.useRealTimers();
      });
      const box = createBox('');
      const field = await createField({ value: '40' }, box);
      const log = recordEvents(field);
      await move(field);
      await whenStill(getScroller(field));

      box.style.setProperty('zoom', String(zoom));
      vi.advanceTimersByTime(REST_MS);
      await whenStill(getScroller(field));
      vi.advanceTimersByTime(REST_MS);

      expect(read(field, log)).toStrictEqual({
        value: '41',
        text: '41',
        isInMiddle: true,
        log: ['input 41', 'change 41'],
      });
    },
  );
});

describe('A press under a zoom and a transform', () => {
  const STYLES = [
    'zoom: 0.5;',
    'zoom: 2;',
    'transform: scale(0.5);',
    'transform: scale(2);',
    'transform: rotate(180deg);',
    'zoom: 0.5; transform: scale(3);',
  ];

  async function createStyled(css: string): Promise<ScrollField> {
    const place = createBox(
      'position: fixed; inset-block-start: 200px; inset-inline-start: 120px;',
    );
    const box = createBox(`inline-size: max-content; ${css}`, place);

    return await createField({ value: '40' }, box);
  }

  async function press(x: number, y: number): Promise<void> {
    await commands.pointerPress(x, y);
    await commands.pointerRelease();
  }

  it.each(STYLES)(
    'should go to the number that is pressed under %s',
    async (css) => {
      const field = await createStyled(css);
      const next = [...getScroller(field).children].find(
        (cell) => cell instanceof HTMLElement && cell.dataset['text'] === '41',
      )!;

      await press(...centreOf(next));
      await whenRested(field);

      expect([field.value, readMiddle(field).text]).toStrictEqual([41, '41']);
    },
  );

  it.each(
    STYLES.flatMap((css) => [
      { css, side: 'above', top: -8, value: 39 },
      { css, side: 'below', top: 128, value: 41 },
    ]),
  )(
    'should go to $value at a press $side the field under $css',
    async ({ css, top, value }) => {
      const field = await createStyled(css);
      // An element at the point in the field's own coordinates gives the one in
      // the window.
      const mark = document.createElement('i');
      mark.style.cssText = `position: absolute; inset-block-start: ${top - 1}px; inset-inline-start: 40px; inline-size: 2px; block-size: 2px;`;
      field.shadowRoot!.append(mark);
      const point = centreOf(mark);
      mark.remove();

      await press(...point);

      expect(field.value).toBe(value);
    },
  );

  it('should go to the outermost number that a high field draws', async () => {
    const field = await createStyled('');
    // The third number begins at the edge.
    field.style.blockSize = `${3 * ROW}px`;
    await nextFrame();
    await nextFrame();
    const { left, bottom } = field.getBoundingClientRect();

    await press(left + 40, bottom + 20);

    expect(field.value).toBe(41);
  });

  it('should go to a number that is released while the rows move', async () => {
    const field = await createStyled('');
    const [x, y] = centreOf(field);
    await commands.pointerPress(x, y);
    getScroller(field).scrollTo({ top: 42 * ROW, behavior: 'instant' });
    await nextFrame();
    await nextFrame();

    await commands.pointerMove(x, y + ROW, 1);
    await commands.pointerRelease();
    await whenRested(field);

    expect(field.value).toBe(43);
  });
});

describe('A notch under a CSS zoom', { tags: ['playwright'] }, () => {
  it.each([0.5, 0.8, 2])(
    'should go forward as far as a plain scroll container, or one number more, at %d',
    async (zoom) => {
      const box = createBox(
        `display: flex; gap: 8px; inline-size: max-content; zoom: ${zoom};`,
      );
      const plain = await createPlainScroller(box);
      const field = await createField({ value: '40', max: '1000' }, box);
      const log = recordEvents(field);

      await commands.wheel(...centreOf(plain), NOTCH);
      await whenStill(plain);
      await turnWheel(field, NOTCH);

      // An engine can round the position by a pixel.
      const first = Math.ceil((plain.scrollTop - 1) / ROW);
      expect(first).toBeGreaterThan(40);
      expect([first, first + 1]).toContain(field.value);
      expect(Math.abs(readMiddle(field).offset)).toBeLessThanOrEqual(1);
      expect(countChanges(log)).toBe(1);
    },
  );
});
