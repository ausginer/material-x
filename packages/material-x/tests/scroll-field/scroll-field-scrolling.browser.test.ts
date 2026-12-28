import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import type ScrollField from '../../src/scroll-field/scroll-field.ts';
import { centreOf, nextFrame, setReducedMotion } from '../browser.ts';
import {
  countChanges,
  createBox,
  createField,
  createPlainScroller,
  getRange,
  getScroller,
  readMiddle,
  readShown,
  recordEvents,
  REST_MS,
  ROW,
  turnWheel,
  whenRested,
  whenStill,
  type Attributes,
} from './scroll-field.fixtures.ts';

/** Only Chromium takes a dispatched touch. */
const hasTouch = server.browser === 'chromium';
/**
 * A step of the wheel that asks for 2.3 rows, as Chromium's notch does on
 * Linux.
 */
const NOTCH = 120;

/** Makes the page scroll, for the current test, and scrolls it to its middle. */
function addLongPage(): void {
  const spacers = ['prepend', 'append'].map((method) => {
    const spacer = document.createElement('div');
    spacer.style.blockSize = '900px';
    document.body[method as 'append'](spacer);
    return spacer;
  });
  onTestFinished(() => {
    for (const spacer of spacers) {
      spacer.remove();
    }

    scrollTo(0, 0);
  });
}

/** A field in the middle of a page that scrolls. */
async function createFieldInLongPage(
  attributes: Attributes,
): Promise<ScrollField> {
  const field = await createField(attributes);
  addLongPage();
  field.scrollIntoView({ block: 'center' });
  await nextFrame();
  await nextFrame();

  return field;
}

/** Swipes from the field's middle by `way` pixels, up when it is negative. */
async function swipe(
  field: ScrollField,
  way: number,
  duration: number,
): Promise<void> {
  const [x, y] = centreOf(field);
  await commands.swipe([x, y], [x, y + way], duration);
}

/** The scroll position on each frame until the field rests. */
async function recordTops(
  field: ScrollField,
  act: () => Promise<void>,
): Promise<readonly number[]> {
  const scroller = getScroller(field);
  const tops = [scroller.scrollTop];
  let isOver = false;
  const tick = () => {
    tops.push(scroller.scrollTop);

    if (!isOver) {
      requestAnimationFrame(tick);
    }
  };
  tick();
  await act();
  await whenRested(field);
  isOver = true;

  return tops;
}

describe('The ends of a list', () => {
  it('should draw nothing above the first number and nothing below the last one', async () => {
    const first = await createField({ max: '5' });
    const last = await createField({ max: '5', value: '5' });

    expect({ first: readShown(first), last: readShown(last) }).toStrictEqual({
      first: ['0', '1'],
      last: ['4', '5'],
    });
  });

  it('should keep a scroll that reaches the end in the field', async () => {
    const field = await createField();

    expect(getComputedStyle(getScroller(field)).overscrollBehaviorY).toBe(
      'contain',
    );
  });

  it.each([
    { value: '0', deltaY: -NOTCH },
    { value: '5', deltaY: NOTCH },
  ])(
    'should change and fire nothing at a wheel past the end from $value',
    { tags: ['playwright'] },
    async ({ value, deltaY }) => {
      const field = await createField({ max: '5', value });
      const log = recordEvents(field);

      await turnWheel(field, deltaY, 3, 20);

      expect({ value: String(field.value), log }).toStrictEqual({
        value,
        log: [],
      });
    },
  );

  it('should change and fire nothing at a key and a press past the end', async () => {
    const field = await createField({ max: '5' });
    const log = recordEvents(field);
    field.focus();

    await userEvent.keyboard('{ArrowUp}{PageUp}{Home}');
    const [x, y] = centreOf(field);
    await commands.pointerPress(x, y - ROW);
    await commands.pointerRelease();
    await whenRested(field);

    expect({ value: field.value, log }).toStrictEqual({ value: 0, log: [] });
  });

  // Playwright's wheel scrolls the page in Firefox also past a plain element
  // with the same `overscroll-behavior`.
  it.runIf(server.browser !== 'firefox')(
    'should not scroll the page at a wheel past the end',
    { tags: ['playwright'] },
    async () => {
      const field = await createFieldInLongPage({ max: '5', value: '3' });
      const top = scrollY;

      await turnWheel(field, NOTCH, 8, 30);

      expect({ value: field.value, top: scrollY }).toStrictEqual({
        value: 5,
        top,
      });
    },
  );

  it(
    'should rest on the last number after a wheel that goes past it',
    { tags: ['playwright'] },
    async () => {
      const field = await createField({ max: '5', value: '3' });
      const log = recordEvents(field);

      await turnWheel(field, NOTCH, 4, 30);

      expect({
        middle: readMiddle(field),
        changes: countChanges(log),
        last: log.at(-1),
      }).toStrictEqual({
        middle: { text: '5', offset: 0, fontSize: 57 },
        changes: 1,
        last: 'change 5',
      });
    },
  );

  it.runIf(hasTouch).each([
    { name: 'dragged', duration: 600 },
    { name: 'flung', duration: 60 },
  ])(
    'should keep the page and rest on the end when it is $name past it',
    async ({ duration }) => {
      const field = await createFieldInLongPage({ max: '5', value: '2' });
      const log = recordEvents(field);
      const top = scrollY;

      await swipe(field, 250, duration);
      await whenRested(field);

      expect({
        middle: readMiddle(field),
        top: scrollY,
        changes: countChanges(log),
      }).toStrictEqual({
        middle: { text: '0', offset: 0, fontSize: 57 },
        top,
        changes: 1,
      });
    },
  );
});

describe('A list with loop', () => {
  it.each(['1', '5'])(
    'should follow its last number, %s, with the first one at a key',
    async (max) => {
      const field = await createField({ max, value: max, loop: '' });
      field.focus();

      await userEvent.keyboard('{ArrowDown}');
      await whenRested(field);

      expect({
        value: field.value,
        shown: readShown(field),
      }).toStrictEqual({ value: 0, shown: [max, '0', '1'] });
    },
  );

  it(
    'should follow its last number with the first one at a wheel',
    { tags: ['playwright'] },
    async () => {
      const field = await createField({ max: '5', value: '5', loop: '' });

      await turnWheel(field, 40);

      expect({
        value: field.value,
        shown: readShown(field),
      }).toStrictEqual({ value: 0, shown: ['5', '0', '1'] });
    },
  );

  it('should go on in both directions after a scroll that ends far from the middle of its places', async () => {
    const field = await createField({ max: '59', loop: '' });
    const scroller = getScroller(field);
    scroller.scrollTo({ top: 60 * ROW, behavior: 'instant' });
    await whenRested(field);

    expect(scroller.scrollTop).toBeGreaterThan(5000 * ROW);
    expect(readMiddle(field).offset).toBe(0);
    expect(readMiddle(field).text).toBe(String(field.value));
  });
});

describe('A field that is drawn later', () => {
  const HIDERS = {
    'a closed dialog': () => {
      const box = document.createElement('dialog');
      return { box, show: () => box.showModal() };
    },
    'a closed popover': () => {
      const box = document.createElement('div');
      box.popover = 'auto';
      return { box, show: () => box.showPopover() };
    },
    'a hidden element': () => {
      const box = document.createElement('div');
      box.hidden = true;
      return {
        box,
        show: () => {
          box.hidden = false;
        },
      };
    },
  } as const;

  it.each(Object.entries(HIDERS))(
    'should show the number that it got in %s, and fire nothing',
    async (_, create) => {
      const { box, show } = create();
      document.body.append(box);
      onTestFinished(() => box.remove());
      const field = await createField({ value: '20' }, box);
      const log = recordEvents(field);
      field.value = 44;

      show();
      await whenRested(field);

      expect({ middle: readMiddle(field), log }).toStrictEqual({
        middle: { text: '44', offset: 0, fontSize: 57 },
        log: [],
      });
    },
  );

  it('should show its number after it moves in the document, and fire nothing', async () => {
    const field = await createField({ value: '44' });
    const log = recordEvents(field);
    const box = document.createElement('div');
    document.body.append(box);
    onTestFinished(() => box.remove());

    box.append(field);
    await whenRested(field);

    expect({ middle: readMiddle(field), log }).toStrictEqual({
      middle: { text: '44', offset: 0, fontSize: 57 },
      log: [],
    });
  });

  it('should keep the number that the user chose when it leaves the document as it moves', async () => {
    const field = await createField({ value: '44' });
    getScroller(field).scrollTo({ top: 46.3 * ROW, behavior: 'instant' });
    await nextFrame();
    await nextFrame();

    field.remove();
    await new Promise((resolve) => {
      setTimeout(resolve, 2 * REST_MS);
    });

    expect(field.value).toBe(46);
  });
});

describe('One element for a number', () => {
  type Act = (field: ScrollField) => Promise<void>;

  /** The size of the value's number on each frame from its `input`. */
  async function recordSizes(
    field: ScrollField,
    act: Act,
  ): Promise<readonly number[]> {
    let sizes: number[] = [];
    let isOver = false;
    field.addEventListener('input', () => {
      sizes = [];
    });
    const tick = () => {
      const cell = [
        ...getScroller(field).querySelectorAll<HTMLElement>('.chosen'),
      ].find(({ dataset }) => dataset['text'] === String(field.value));

      if (cell) {
        sizes.push(Number.parseFloat(getComputedStyle(cell).fontSize));
      }

      if (!isOver) {
        requestAnimationFrame(tick);
      }
    };
    tick();
    await act(field);
    await whenRested(field);
    await whenRested(field);
    isOver = true;

    return sizes;
  }

  const ACTS: ReadonlyArray<readonly [string, Act]> = [
    [
      'a key',
      async (field) => {
        field.focus();
        await userEvent.keyboard('{ArrowDown}');
      },
    ],
    [
      'a key that goes farther than the drawn rows',
      async (field) => {
        field.focus();
        await userEvent.keyboard('{End}');
      },
    ],
    [
      'a press',
      async (field) => {
        const [x, y] = centreOf(field);
        await commands.pointerPress(x, y + ROW);
        await commands.pointerRelease();
      },
    ],
    [
      'a wheel',
      async (field) => {
        await commands.wheel(...centreOf(field), NOTCH, 3, 30);
      },
    ],
  ];

  it.each(ACTS)(
    'should grow the number once after %s, and not shrink it',
    { tags: ['playwright'] },
    async (_, act) => {
      const field = await createField({ value: '40' });

      const sizes = await recordSizes(field, act);

      // The spring goes 1px past the size and back.
      const shrinks = sizes.filter(
        (size, frame) => frame > 0 && size < sizes[frame - 1]! - 0.5,
      );
      // A number that isn't chosen has 45px.
      expect(sizes[0]).toBeLessThan(52);
      expect(sizes.at(-1)).toBe(57);
      expect(Math.max(...sizes) - 57).toBeLessThan(2);
      expect(shrinks.every((size) => size > 56)).toBe(true);
    },
  );

  it("should show a page's number at its full size at once", async () => {
    const field = await createField({ value: '40' });

    field.value = 80;

    expect(readMiddle(field)).toStrictEqual({
      text: '80',
      offset: 0,
      fontSize: 57,
    });
  });
});

describe('The way of a scroll', () => {
  it.runIf(hasTouch)(
    'should go as far with a fling as a scroll container without snapping',
    async () => {
      document.body.style.paddingBlockStart = '300px';
      onTestFinished(() => {
        document.body.style.paddingBlockStart = '';
      });
      const plain = document.createElement('div');
      plain.style.cssText =
        'inline-size: 120px; block-size: 120px; overflow: hidden scroll; overscroll-behavior: contain;';
      const content = document.createElement('div');
      content.style.blockSize = `${2000 * ROW}px`;
      plain.append(content);
      document.body.append(plain);
      onTestFinished(() => plain.remove());
      const field = await createField({ max: '2000', value: '1000' });
      const log = recordEvents(field);

      const [x, y] = centreOf(plain);
      await commands.swipe([x, y], [x, y - 200], 30);
      // A finger anywhere stops a fling.
      await whenStill(plain);
      await swipe(field, -200, 30);
      await whenRested(field);

      const rows = plain.scrollTop / ROW;
      // Farther than the rows that are drawn at its start.
      expect(rows).toBeGreaterThan(30);
      expect(field.value).toBe(1000 + Math.round(rows));
      expect(readMiddle(field).offset).toBe(0);
      expect(countChanges(log)).toBe(1);
    },
  );

  it.each([
    { deltaY: 3, count: 70, gap: 5, numbers: 4 },
    { deltaY: 8, count: 26, gap: 40, numbers: 4 },
    { deltaY: 3, count: 1, gap: 0, numbers: 1 },
    { deltaY: -3, count: 1, gap: 0, numbers: -1 },
  ])(
    'should go $numbers after $count small steps of $deltaY pixels',
    { tags: ['playwright'] },
    async ({ deltaY, count, gap, numbers }) => {
      const field = await createField({ value: '40' });
      const log = recordEvents(field);

      await turnWheel(field, deltaY, count, gap);

      expect({
        value: field.value,
        offset: readMiddle(field).offset,
        changes: countChanges(log),
      }).toStrictEqual({ value: 40 + numbers, offset: 0, changes: 1 });
    },
  );

  it.runIf(hasTouch)(
    'should not move under a finger that rests between two numbers',
    async () => {
      const field = await createField({ value: '40' });
      const [x, y] = centreOf(field);
      const scroller = getScroller(field);
      await commands.touch('touchStart', [x, y]);
      for (const way of [10, 20, 30, 40]) {
        // oxlint-disable-next-line no-await-in-loop -- each point follows the last
        await commands.touch('touchMove', [x, y - way]);
      }
      await nextFrame();
      await nextFrame();
      const { scrollTop } = scroller;

      await new Promise((resolve) => {
        setTimeout(resolve, 3 * REST_MS);
      });
      const rested = scroller.scrollTop;
      await commands.touch('touchEnd');
      await whenRested(field);

      expect(scrollTop % ROW).not.toBe(0);
      expect(rested).toBe(scrollTop);
      expect(readMiddle(field).offset).toBe(0);
    },
  );
});

describe("The user's scrolling and the field's own way", () => {
  /** Leaves the field between two numbers, and waits until it goes on. */
  async function startOwnWay(field: ScrollField): Promise<void> {
    const scroller = getScroller(field);
    scroller.scrollTo({ top: 22.4 * ROW, behavior: 'instant' });
    await nextFrame();
    await nextFrame();
    const from = scroller.scrollTop;
    await expect
      .poll(() => scroller.scrollTop, { interval: 5, timeout: 2000 })
      .not.toBe(from);
  }

  it.each(['smooth', 'instant'] as const)(
    "should follow a %s scroll that comes during the field's own way",
    async (behavior) => {
      const field = await createField({ value: '40' });
      const log = recordEvents(field);
      await startOwnWay(field);

      getScroller(field).scrollTo({ top: 0, behavior });
      await whenRested(field);

      expect({
        value: field.value,
        top: getScroller(field).scrollTop,
        changes: countChanges(log),
      }).toStrictEqual({ value: 0, top: 0, changes: 1 });
    },
  );

  it('should wait before it goes to a number after a scroll that stops in one leap', async () => {
    const field = await createField({ value: '40' });
    const scroller = getScroller(field);
    const top = 22.4 * ROW;
    const start = performance.now();
    scroller.scrollTo({ top, behavior: 'instant' });

    while (Math.abs(scroller.scrollTop - top) < 1) {
      // oxlint-disable-next-line no-await-in-loop -- each frame follows the last
      await nextFrame();
    }

    expect(performance.now() - start).toBeGreaterThanOrEqual(REST_MS);
    await whenRested(field);
    expect(field.value).toBe(22);
  });

  it('should go to a number at once after a scroll that runs out', async () => {
    const field = await createField({ value: '20' });
    const scroller = getScroller(field);
    let ended = 0;
    let went = 0;
    scroller.addEventListener('scrollend', () => {
      ended ||= performance.now();
    });
    scroller.addEventListener('scroll', () => {
      if (ended) {
        went ||= performance.now();
      }
    });

    scroller.scrollTo({ top: 22.4 * ROW, behavior: 'smooth' });
    await whenRested(field);

    expect(field.value).toBe(22);
    expect(went - ended).toBeLessThan(REST_MS / 2);
  });

  it(
    "should go the whole way of a notch that comes during the field's own way",
    { tags: ['playwright'] },
    async () => {
      const field = await createField({ value: '40' });
      await startOwnWay(field);

      await turnWheel(field, NOTCH);

      // From 22, the number that the field was going to.
      expect(field.value).toBe(25);
    },
  );
});

describe('A notch of the wheel', { tags: ['playwright'] }, () => {
  it.each([
    { deltaY: NOTCH, value: 43 },
    { deltaY: -NOTCH, value: 37 },
  ])(
    'should go on to $value after $deltaY pixels, and never back',
    async ({ deltaY, value }) => {
      const field = await createField({ value: '40' });
      const log = recordEvents(field);

      const tops = await recordTops(
        field,
        async () => await commands.wheel(...centreOf(field), deltaY),
      );

      const back = tops.filter(
        (top, frame) =>
          frame > 0 && (top - tops[frame - 1]!) * Math.sign(deltaY) < -1,
      );
      expect({
        value: field.value,
        middle: readMiddle(field).offset,
        back,
        changes: countChanges(log),
      }).toStrictEqual({ value, middle: 0, back: [], changes: 1 });
    },
  );

  it('should round 40 quick notches once', async () => {
    const field = await createField({ max: '1000', value: '40' });
    const log = recordEvents(field);

    await turnWheel(field, NOTCH, 40, 40);

    // 92.3 rows.
    expect({
      value: field.value,
      changes: countChanges(log),
    }).toStrictEqual({ value: 40 + 93, changes: 1 });
  });

  it('should go to the nearest number when a small step follows it', async () => {
    const field = await createField({ value: '40' });

    await commands.wheel(...centreOf(field), NOTCH);
    await turnWheel(field, 3);

    // 2.37 rows.
    expect(field.value).toBe(42);
  });

  it('should end on the last number', async () => {
    const field = await createField({ max: '41', value: '40' });

    await turnWheel(field, NOTCH);

    expect(readMiddle(field)).toStrictEqual({
      text: '41',
      offset: 0,
      fontSize: 57,
    });
  });

  it('should leave a key that follows it one number to go', async () => {
    const field = await createField({ value: '40' });
    field.focus();
    await turnWheel(field, NOTCH);

    await userEvent.keyboard('{ArrowUp}');
    await whenRested(field);

    expect(field.value).toBe(42);
  });

  it('should do nothing with the control key, at which the wheel zooms the page', async () => {
    const field = await createField({ value: '40' });
    const log = recordEvents(field);

    getScroller(field).dispatchEvent(
      new WheelEvent('wheel', { deltaY: NOTCH, ctrlKey: true }),
    );
    await whenRested(field);

    expect({ value: field.value, log }).toStrictEqual({ value: 40, log: [] });
  });
});

describe(
  'A wheel by which the browser does not scroll',
  { tags: ['playwright'] },
  () => {
    /** Prevents every wheel on an element, for the current test. */
    function preventWheel(element: HTMLElement): void {
      const controller = new AbortController();
      element.addEventListener('wheel', (event) => event.preventDefault(), {
        passive: false,
        signal: controller.signal,
      });
      onTestFinished(() => controller.abort());
    }

    it.each([
      { on: 'the field', deltaY: NOTCH },
      { on: 'the field', deltaY: 3 },
      { on: 'an ancestor', deltaY: NOTCH },
      { on: 'an ancestor', deltaY: 3 },
    ])(
      'should change and fire nothing at $deltaY pixels that the page prevents on $on',
      async ({ on, deltaY }) => {
        const field = await createField({ value: '40' });
        const log = recordEvents(field);
        preventWheel(on === 'the field' ? field : document.body);

        await turnWheel(field, deltaY);

        expect({ middle: readMiddle(field).text, log }).toStrictEqual({
          middle: '40',
          log: [],
        });
      },
    );

    it.each([
      { name: 'one notch', count: 1 },
      { name: 'two notches', count: 2 },
    ])(
      "should add no event at $name that the page prevents during the field's own way",
      async ({ count }) => {
        const field = await createField({ value: '40' });
        const log = recordEvents(field);
        const scroller = getScroller(field);
        preventWheel(field);
        // The test sends the event at the first step of the way, because an input
        // command can come after its end. The browser scrolls by neither.
        scroller.addEventListener(
          'scroll',
          () => {
            for (let notch = 0; notch < count; notch += 1) {
              scroller.dispatchEvent(
                new WheelEvent('wheel', {
                  deltaY: NOTCH,
                  bubbles: true,
                  cancelable: true,
                  composed: true,
                }),
              );
            }
          },
          { once: true },
        );
        field.focus();

        await userEvent.keyboard('{ArrowDown}');
        await whenRested(field);

        expect({ middle: readMiddle(field), log }).toStrictEqual({
          middle: { text: '41', offset: 0, fontSize: 57 },
          log: ['input 41', 'change 41'],
        });
      },
    );

    it.each([NOTCH, 3])(
      'should change and fire nothing at an event of %d pixels that scrolls nothing',
      async (deltaY) => {
        const field = await createField({ value: '40' });
        const log = recordEvents(field);

        getScroller(field).dispatchEvent(new WheelEvent('wheel', { deltaY }));
        await whenRested(field);

        expect({ middle: readMiddle(field).text, log }).toStrictEqual({
          middle: '40',
          log: [],
        });
      },
    );

    it('should go as far as without a notch that the page prevents after another', async () => {
      const field = await createField({ value: '40' });
      let count = 0;
      field.addEventListener(
        'wheel',
        (event) => {
          count += 1;

          if (count === 2) {
            event.preventDefault();
          }
        },
        { passive: false },
      );

      await turnWheel(field, NOTCH, 2, 60);

      expect([count, field.value]).toStrictEqual([2, 43]);
    });

    it.each([
      { name: 'at rest', keys: '', value: 40, events: [] },
      {
        name: 'after a key',
        keys: '{ArrowDown}',
        value: 41,
        events: ['input 41', 'change 41'],
      },
    ])(
      'should move with Shift $name only where a plain scroll container does',
      async ({ keys, value, events }) => {
        const plain = await createPlainScroller();
        const field = await createField({ value: '40' });
        const log = recordEvents(field);
        field.focus();
        await userEvent.keyboard('{Shift>}');
        onTestFinished(async () => {
          await userEvent.keyboard('{/Shift}');
        });
        await commands.wheel(...centreOf(plain), NOTCH);
        await whenStill(plain);
        const isPlainMoved = plain.scrollTop !== 40 * ROW;

        if (keys) {
          await userEvent.keyboard(keys);
        }

        await turnWheel(field, NOTCH);

        if (isPlainMoved) {
          expect(field.value).toBeGreaterThan(value);
        } else {
          expect({ value: field.value, log }).toStrictEqual({
            value,
            log: events,
          });
        }

        expect(readMiddle(field).offset).toBe(0);
      },
    );
  },
);

describe(
  'A field that gets disabled during a movement',
  { tags: ['playwright'] },
  () => {
    type Move = (field: ScrollField) => Promise<void>;

    const MOVES: ReadonlyArray<readonly [string, Move]> = [
      [
        'three notches',
        async (field) => {
          await commands.wheel(...centreOf(field), NOTCH, 3, 40);
        },
      ],
      [
        'a key',
        async (field) => {
          field.focus();
          await userEvent.keyboard('{ArrowDown}');
        },
      ],
      ...(hasTouch
        ? [
            [
              'a finger that goes on',
              async (field: ScrollField) => await swipe(field, -200, 400),
            ] as const,
          ]
        : []),
    ];

    it.each(
      MOVES.flatMap(([name, move]) =>
        ['the field', 'its fieldset'].map((lock) => ({ name, move, lock })),
      ),
    )(
      'should stay on the number of the first input of $name, which disables $lock',
      async ({ move, lock }) => {
        const fieldset = document.createElement('fieldset');
        document.body.append(fieldset);
        onTestFinished(() => fieldset.remove());
        const field = await createField({ value: '40' }, fieldset);
        const seen: unknown[] = [];
        field.addEventListener(
          'input',
          () => {
            (lock === 'the field' ? field : fieldset).disabled = true;
            seen.push(readMiddle(field));
          },
          { once: true },
        );
        // Its listeners come after the one that disables the field.
        const log = recordEvents(field);

        await move(field);
        await whenRested(field);

        const { value } = field;
        const middle = { text: String(value), offset: 0, fontSize: 57 };
        expect(value).toBeGreaterThan(40);
        expect({ seen, middle: readMiddle(field), log }).toStrictEqual({
          seen: [middle],
          middle,
          log: [`input ${value}`, `change ${value}`],
        });
      },
    );
  },
);

describe('The glide of a notch', () => {
  /**
   * Stands in for the browser's scrolling: the test alone gives the wheel's
   * event, the scroll positions and the `scrollend`. `goings` are the
   * positions that the field scrolls to by itself.
   */
  async function createGlide(container?: Element) {
    const field = await createField({ value: '40' }, container);
    const scroller = getScroller(field);
    const goings: Array<number | undefined> = [];
    const spy = vi.spyOn(scroller, 'scrollTo');
    spy.mockImplementation((options?: ScrollToOptions | number) => {
      goings.push(typeof options === 'object' ? options.top : options);
    });
    field.shadowRoot!.addEventListener(
      'scrollend',
      (event) => {
        if (event.isTrusted) {
          event.stopPropagation();
        }
      },
      { capture: true },
    );

    return {
      goings,
      spy,
      notch: (isPrevented = false, deltaY = NOTCH) => {
        if (isPrevented) {
          scroller.addEventListener(
            'wheel',
            (event) => event.preventDefault(),
            { once: true, passive: false },
          );
        }

        scroller.dispatchEvent(
          new WheelEvent('wheel', { deltaY, cancelable: true }),
        );
      },
      /** Moves the scroll position by `way`, and waits for its event. */
      scroll: async (way: number) => {
        const scrolled = new Promise((resolve) => {
          scroller.addEventListener('scroll', resolve, { once: true });
        });
        scroller.scrollTop += way;
        await scrolled;
      },
      end: () => {
        scroller.dispatchEvent(new Event('scrollend'));
      },
    };
  }

  it('should make no scroll of its own at a scrollend a row or more before the place that the notch asked for', async () => {
    const { goings, notch, scroll, end } = await createGlide();
    notch();
    await scroll(20);
    await scroll(25);

    end();

    expect(goings).toStrictEqual([]);
  });

  it('should go on at once after a last step of 10 pixels to the place that the notch asked for', async () => {
    const { goings, notch, scroll } = await createGlide();
    notch();
    await scroll(40);
    await scroll(70);
    const before = [...goings];

    await scroll(10);

    expect({ before, goings }).toStrictEqual({
      before: [],
      goings: [43 * ROW],
    });
  });

  // Firefox multiplies the event's pixels by the zoom, and scrolls as far as
  // without one.
  it.runIf('currentCSSZoom' in Element.prototype)(
    'should go on at once under a zoom that the event is multiplied by',
    async () => {
      const { goings, notch, scroll } = await createGlide(
        createBox('zoom: 2;'),
      );
      notch(false, 2 * NOTCH);
      await scroll(40);
      await scroll(70);

      await scroll(10);

      expect(goings).toStrictEqual([43 * ROW]);
    },
  );

  it("should end the field's own way at the place of a notch that leaps during it", async () => {
    const { goings, spy, notch, scroll } = await createGlide();
    notch();
    await scroll(110);
    await scroll(10);
    const before = [...goings];

    notch();
    await scroll(NOTCH);
    const reached = 40 * ROW + 2 * NOTCH;

    expect(before).toStrictEqual([43 * ROW]);
    expect(spy).toHaveBeenLastCalledWith({ top: reached, behavior: 'instant' });

    await new Promise((resolve) => {
      setTimeout(resolve, REST_MS / 2);
    });

    expect(goings).toStrictEqual([43 * ROW, reached]);
  });

  it('should go on at once after a notch that the browser glides although the page prevents it', async () => {
    const { goings, notch, scroll } = await createGlide();
    notch();
    await scroll(60);
    notch(true);
    await scroll(100);
    await scroll(76);
    const before = [...goings];

    await scroll(4);

    expect({ before, goings }).toStrictEqual({
      before: [],
      goings: [45 * ROW],
    });
  });

  it("should rest where it would without a notch that the page prevents after one that leaps during the field's own way", async () => {
    const { goings, notch, scroll } = await createGlide();
    notch();
    await scroll(110);
    await scroll(10);
    notch();
    await scroll(NOTCH);
    const { length } = goings;

    notch(true);
    await vi.waitFor(() => expect(goings.length).toBeGreaterThan(length), {
      timeout: 3 * REST_MS,
    });

    // 2.3 rows from 43, the number that the field was going to.
    expect(goings.at(-1)).toBe(46 * ROW);
  });

  it('should not go on at once after two notches that the browser scrolls without a glide', async () => {
    const { goings, notch, scroll, end } = await createGlide();
    notch();
    notch();
    await scroll(NOTCH);
    await scroll(NOTCH);

    end();

    expect(goings).toStrictEqual([]);
  });
});

describe('Many quick keys', () => {
  it('should follow a turn back in the middle of its way', async () => {
    const field = await createField({ value: '40' });
    const log = recordEvents(field);
    getRange(field).focus();

    await userEvent.keyboard('{ArrowDown}'.repeat(20) + '{ArrowUp}'.repeat(12));
    await whenRested(field);

    expect({
      value: field.value,
      middle: readMiddle(field).text,
      events: log.length,
    }).toStrictEqual({ value: 48, middle: '48', events: 64 });
  });
});

describe('prefers-reduced-motion', { tags: ['playwright'] }, () => {
  it('should go to its number and grow it at once', async () => {
    await setReducedMotion(true);
    const field = await createField({ value: '40' });
    field.focus();

    await userEvent.keyboard('{ArrowDown}');
    await nextFrame();
    await nextFrame();

    expect(readMiddle(field)).toStrictEqual({
      text: '41',
      offset: 0,
      fontSize: 57,
    });
  });
});
