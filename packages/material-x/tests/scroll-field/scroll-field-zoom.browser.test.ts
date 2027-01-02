import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import type ScrollField from '../../src/scroll-field/scroll-field.ts';
import { centreOf, nextFrame } from '../browser.ts';
import {
  countChanges,
  createBox,
  createField,
  createPlainScroller,
  getRange,
  getScroller,
  glide,
  holdScrollEnd,
  pausePage,
  readMiddle,
  recordEvents,
  REST_MS,
  ROW,
  turnWheel,
  whenFree,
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

/** Waits until a scroll container stands still for 4 frames. */
async function whenPaused(scroller: HTMLElement): Promise<number> {
  let top = scroller.scrollTop;

  for (let still = 0; still < 4; still += 1) {
    // oxlint-disable-next-line no-await-in-loop -- each frame follows the last
    await nextFrame();

    if (scroller.scrollTop !== top) {
      top = scroller.scrollTop;
      still = 0;
    }
  }

  return top;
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
      vi.advanceTimersByTime(REST_MS);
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

describe('A field of a fixed size at rest', () => {
  // Its content box has the same size at each zoom.
  it.each(ZOOMS)(
    'should show its number in a list with loop after the zoom becomes %d',
    async (zoom) => {
      const box = createBox('');
      const field = await createField(
        { value: '40', max: '59', loop: '' },
        box,
      );
      field.style.cssText = 'inline-size: 100px; block-size: 120px;';
      const log = recordEvents(field);
      await whenRested(field);

      box.style.zoom = String(zoom);
      await whenRested(field);

      expect(read(field, log)).toStrictEqual({
        value: '40',
        text: '40',
        isInMiddle: true,
        log: [],
      });
    },
  );
});

describe('A zoom that changes during an older scroll', () => {
  it.each(
    LISTS.flatMap((list) =>
      ['', 'zoom: 1; transition: zoom 400ms;'].flatMap((css) =>
        [0.8, 1.5].map((zoom) => ({ ...list, css, zoom })),
      ),
    ),
  )(
    'should keep the number that is reached in a list $list as the zoom becomes $zoom with "$css"',
    async ({ attributes, css, zoom }) => {
      const box = createBox(css);
      const field = await createField(attributes, box);
      const log = recordEvents(field);
      const start = field.value;
      const changed = new Promise((resolve) => {
        field.addEventListener('change', resolve, { once: true });
      });
      await whenFree();
      const releaseScrollEnd = holdScrollEnd(field);
      await glide(getScroller(field), 13, 4);
      // Outside a frame's own work, the scroll event comes before the observer.
      await new Promise((resolve) => {
        setTimeout(resolve);
      });

      box.style.zoom = String(zoom);
      await glide(getScroller(field), 13, 8);
      releaseScrollEnd();
      // While a zoom grows, WebKit gives scroll events that start the field's rest
      // again and leave `scrollTop` as it is, so `whenRested` can end before it.
      await changed;
      await whenRested(field);

      // Three rows are the whole way of the scroll.
      const { value } = field;
      expect(value).toBeGreaterThan(start);
      expect(value).toBeLessThanOrEqual(start + 3);
      expect(readMiddle(field).text).toBe(String(value));
      expect(Math.abs(readMiddle(field).offset)).toBeLessThanOrEqual(1);
      expect(log.at(-1)).toBe(`change ${value}`);
      expect(countChanges(log)).toBe(1);

      // An engine without `currentCSSZoom` doesn't tell the field of the zoom, and
      // a number can then go back on the way.
      if ('currentCSSZoom' in Element.prototype) {
        expect(log).toHaveLength(value - start + 1);
      }
    },
  );

  // An engine without `currentCSSZoom` doesn't tell the field of the zoom.
  it.runIf('currentCSSZoom' in Element.prototype)(
    'should keep the number that is reached when the page pauses before the scroll goes on',
    async () => {
      const box = createBox('');
      const field = await createField({ value: '40' }, box);
      const scroller = getScroller(field);
      const log = recordEvents(field);
      const scrollByRow = () => {
        scroller.scrollBy({
          top: ROW * Number(box.style.zoom || 1),
          behavior: 'instant',
        });
        scroller.dispatchEvent(new Event('scroll'));
      };
      await whenFree();

      scrollByRow();
      box.style.zoom = '1.25';
      await pausePage(scroller, scrollByRow);
      await whenRested(field);

      expect(read(field, log)).toStrictEqual({
        value: '41',
        text: '41',
        isInMiddle: true,
        log: ['input 41', 'change 41'],
      });
    },
  );
});

// An engine without `currentCSSZoom` doesn't tell the field of the zoom, so the
// field holds nothing there.
describe.runIf('currentCSSZoom' in Element.prototype)(
  'An act after a change of the zoom',
  () => {
    const ATTRIBUTES = { value: '5000', max: '10000' };

    const pressKey = (field: ScrollField) => {
      getRange(field).dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'ArrowDown',
          bubbles: true,
          cancelable: true,
          composed: true,
        }),
      );
    };
    const pressNext = (field: ScrollField) => {
      const next = [...getScroller(field).children].find(
        (cell) =>
          cell instanceof HTMLElement && cell.dataset['text'] === '5001',
      )!;

      for (const type of ['mousedown', 'mouseup', 'click']) {
        next.dispatchEvent(
          new MouseEvent(type, { bubbles: true, cancelable: true }),
        );
      }
    };

    it.each([
      { name: 'a key', act: pressKey, frames: 0, when: 'in the same task' },
      { name: 'a press', act: pressNext, frames: 0, when: 'in the same task' },
      { name: 'a key', act: pressKey, frames: 3, when: 'some frames later' },
      { name: 'a press', act: pressNext, frames: 3, when: 'some frames later' },
    ])(
      'should put the number of $name in the middle at once, $when',
      async ({ act, frames }) => {
        const box = createBox('');
        const field = await createField(ATTRIBUTES, box);
        const log = recordEvents(field);
        await whenFree();

        box.style.zoom = '1.5';

        for (let frame = 0; frame < frames; frame += 1) {
          // oxlint-disable-next-line no-await-in-loop -- each frame follows the last
          await nextFrame();
        }

        act(field);
        const { text, offset } = readMiddle(field);

        expect({ text, isInMiddle: Math.abs(offset) <= 1 }).toStrictEqual({
          text: '5001',
          isInMiddle: true,
        });

        await glide(getScroller(field), 13, 8);
        await whenRested(field);

        expect(read(field, log)).toStrictEqual({
          value: '5001',
          text: '5001',
          isInMiddle: true,
          log: ['input 5001', 'change 5001'],
        });
      },
    );

    it('should not follow the glide of a notch that comes while it holds', async () => {
      const box = createBox('');
      const field = await createField({ value: '40' }, box);
      const scroller = getScroller(field);
      const log = recordEvents(field);
      await whenFree();

      box.style.zoom = '1.5';
      scroller.dispatchEvent(new Event('scroll'));
      scroller.dispatchEvent(new WheelEvent('wheel', { deltaY: NOTCH }));
      await glide(scroller, 13, 9);
      await whenRested(field);

      expect(read(field, [...log])).toStrictEqual({
        value: '40',
        text: '40',
        isInMiddle: true,
        log: [],
      });
    });

    it(
      'should take a notch only after it has stood still',
      { tags: ['playwright'] },
      async () => {
        const box = createBox('');
        const field = await createField({ value: '40' }, box);
        const log = recordEvents(field);
        await whenFree();
        // The zoom changes as the notch comes, before the field has its event.
        field.addEventListener(
          'wheel',
          () => {
            box.style.zoom = '1.5';
            getScroller(field).dispatchEvent(new Event('scroll'));
          },
          { once: true, capture: true, passive: true },
        );

        await turnWheel(field, NOTCH);
        const held = read(field, [...log]);
        await turnWheel(field, NOTCH);

        expect(held).toStrictEqual({
          value: '40',
          text: '40',
          isInMiddle: true,
          log: [],
        });
        expect(field.value).toBeGreaterThan(41);
        expect(countChanges(log)).toBe(1);
      },
    );
  },
);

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
    await whenFree();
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

  it.runIf('currentCSSZoom' in Element.prototype).each(
    [0.5, 0.8, 2].flatMap((zoom) => [
      { zoom, count: 2 },
      { zoom, count: 3 },
    ]),
  )(
    "should go as far as the browser at $zoom, or one number more or less, after $count notches that come during the field's own way",
    async ({ zoom, count }) => {
      const box = createBox(
        `display: flex; gap: 8px; inline-size: max-content; zoom: ${zoom};`,
      );
      const plain = await createPlainScroller(box);
      const field = await createField({ value: '40', max: '1000' }, box);
      const scroller = getScroller(field);
      const log = recordEvents(field);
      await commands.wheel(...centreOf(plain), NOTCH);
      await whenStill(plain);

      for (let notch = 1; notch < count; notch += 1) {
        const from = scroller.scrollTop;
        // oxlint-disable no-await-in-loop -- each notch follows the last
        await commands.wheel(...centreOf(field), NOTCH);
        // The field is on its own way to a number once it leaves the place that
        // the notch brought it to.
        await expect
          .poll(() => scroller.scrollTop, { interval: 5 })
          .not.toBe(from);
        const reached = await whenPaused(scroller);
        await expect
          .poll(() => scroller.scrollTop, { interval: 5 })
          .not.toBe(reached);
        // oxlint-enable no-await-in-loop
      }

      await turnWheel(field, NOTCH);

      // Each notch starts from the number that the field was going to.
      const way = plain.scrollTop - 40 * ROW;
      let first = 40;

      for (let notch = 0; notch < count; notch += 1) {
        first = Math.ceil((first * ROW + way - 1) / ROW);
      }

      expect(Math.abs(field.value - first)).toBeLessThanOrEqual(1);
      expect(Math.abs(readMiddle(field).offset)).toBeLessThanOrEqual(1);
      expect(countChanges(log)).toBe(1);
    },
  );
});
