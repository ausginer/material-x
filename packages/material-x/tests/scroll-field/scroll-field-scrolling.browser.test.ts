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
  glide,
  holdMovement,
  pausePage,
  readMiddle,
  readShown,
  recordEvents,
  REST_MS,
  ROW,
  turnWheel,
  whenFree,
  whenRested,
  whenStill,
  type Attributes,
  type HeldField,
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

type Finger = Readonly<{
  /** Drags by `way` pixels, up when it is negative. */
  go(way: number): Promise<void>;
  lift(): Promise<void>;
}>;

/** Puts a finger on the field's middle. */
async function touchDown(field: ScrollField): Promise<Finger> {
  const [x, y] = centreOf(field);
  let at = y;
  await commands.touch('touchStart', [x, at]);

  return {
    async go(way) {
      const end = at + way;

      while (at !== end) {
        at += Math.sign(way) * Math.min(5, Math.abs(end - at));
        // oxlint-disable-next-line no-await-in-loop -- each point follows the last
        await commands.touch('touchMove', [x, at]);
        // oxlint-disable-next-line no-await-in-loop -- each frame follows the last
        await nextFrame();
      }
    },
    async lift() {
      // The field can get the event later than the test has sent it.
      const lifted = new Promise((resolve) => {
        field.addEventListener('touchend', resolve, { once: true });
      });
      await commands.touch('touchEnd');
      await lifted;
      await whenRested(field);
    },
  };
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

  it.each([
    { name: 'above', value: '0', way: -68 },
    { name: 'below', value: '5', way: 68 },
  ])(
    'should fire nothing at a press $name the field on its end, $value',
    async ({ value, way }) => {
      const field = await createField(
        { max: '5', value },
        createBox('padding-block: 100px;'),
      );
      const log = recordEvents(field);

      const [x, y] = centreOf(field);
      await commands.pointerPress(x, y + way);
      await commands.pointerRelease();
      await whenRested(field);

      expect({ middle: readMiddle(field), log }).toStrictEqual({
        middle: { text: value, offset: 0, fontSize: 57 },
        log: [],
      });
    },
  );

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
    await whenFree();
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
    await whenFree();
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
    'should go on to the nearest number from where a long fling ends',
    { timeout: 30_000 },
    async () => {
      document.body.style.paddingBlockStart = '300px';
      onTestFinished(() => {
        document.body.style.paddingBlockStart = '';
      });
      const field = await createField({ max: '2000', value: '1000' });
      const log = recordEvents(field);
      const scroller = getScroller(field);
      // When the field may begin its own way to a number: at a `scrollend`, or
      // once it has stood still. On a busy machine, either can come first.
      let allowedFrom = Infinity;
      // Both run before the field's own listeners.
      field.shadowRoot!.addEventListener(
        'scroll',
        () => {
          allowedFrom = performance.now() + REST_MS - 5;
        },
        { capture: true },
      );
      field.shadowRoot!.addEventListener(
        'scrollend',
        () => {
          allowedFrom = 0;
        },
        { capture: true },
      );
      // Where the field last began its own way. Chromium doesn't repeat a fling
      // exactly, so another fling can't tell where this one ends.
      let start: number | undefined;
      // The places where the field began it too early, which cuts a fling short.
      const cuts: number[] = [];
      const scrollTo = scroller.scrollTo.bind(scroller);
      vi.spyOn(scroller, 'scrollTo').mockImplementation((...args) => {
        start = scroller.scrollTop;

        if (performance.now() < allowedFrom) {
          cuts.push(start / ROW);
        }

        scrollTo(...args);
      });
      const changed = new Promise((resolve) => {
        field.addEventListener('change', resolve, { once: true });
      });

      await swipe(field, -200, 30);
      // No fixed time is long enough for a fling on a busy machine.
      await changed;
      // A second `change` would come after another rest.
      await whenRested(field);

      // A fling that ends on a number leaves the field where it is.
      const place = (start ?? scroller.scrollTop) / ROW;
      expect(cuts).toStrictEqual([]);
      // Farther than the rows that are drawn at its start. A fling that the
      // browser snaps goes less than 10.
      expect(place).toBeGreaterThan(1030);
      expect(field.value).toBe(Math.round(place));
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
      await whenFree();
      // The browser can end its scroll after each step, which ends no movement.
      const held = holdMovement(field, true);

      await held.turnWheel(deltaY, count, gap);
      await held.rest();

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
  /**
   * Leaves the field between two numbers, and waits until it goes on to 22. Its
   * clock stands still from then on, so its own way isn't over before `rest`.
   */
  async function startOwnWay(field: ScrollField): Promise<HeldField> {
    const scroller = getScroller(field);
    await whenFree();
    const held = holdMovement(field);
    await held.scroll(-17.6 * ROW, 1);
    const started = new Promise((resolve) => {
      scroller.addEventListener('scroll', resolve, { once: true });
    });
    vi.advanceTimersByTime(REST_MS);
    await started;

    return held;
  }

  it.each(['smooth', 'instant'] as const)(
    "should follow a %s scroll that comes during the field's own way",
    async (behavior) => {
      const field = await createField({ value: '40' });
      const log = recordEvents(field);
      const held = await startOwnWay(field);

      getScroller(field).scrollTo({ top: 0, behavior });
      await whenStill(getScroller(field));
      await held.rest();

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
    await whenFree();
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

    await whenFree();
    scroller.scrollTo({ top: 22.4 * ROW, behavior: 'smooth' });
    await whenRested(field);

    expect(field.value).toBe(22);
    expect(went - ended).toBeLessThan(REST_MS / 2);
  });

  it('should count the steps of a wheel before and after a pause of the page as one movement', async () => {
    const field = await createField({ value: '40' });
    const scroller = getScroller(field);
    const log = recordEvents(field);
    await whenFree();
    // Two steps are one row, so a field that rests in the pause is on a number
    // and fires its `change` there.
    const turnByRow = () => {
      for (let step = 0; step < 2; step += 1) {
        scroller.dispatchEvent(new WheelEvent('wheel', { deltaY: ROW / 2 }));
        scroller.scrollBy({ top: ROW / 2, behavior: 'instant' });
        scroller.dispatchEvent(new Event('scroll'));
      }
    };

    turnByRow();
    await pausePage(scroller, turnByRow);
    // The steps after the pause have started the whole rest again.
    await new Promise((resolve) => {
      setTimeout(resolve, REST_MS / 2);
    });
    turnByRow();
    await whenRested(field);

    expect({ middle: readMiddle(field).text, log }).toStrictEqual({
      middle: '43',
      log: ['input 41', 'input 42', 'input 43', 'change 43'],
    });
  });

  it(
    "should go the whole way of a notch that comes during the field's own way",
    { tags: ['playwright'] },
    async () => {
      const field = await createField({ value: '40' });
      const held = await startOwnWay(field);

      await held.turnWheel(NOTCH, 1, 0);
      await held.rest();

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

describe('A notch whose event gives lines', () => {
  it('should end as one that gives pixels, and not go back', async () => {
    const field = await createField({ value: '40' });
    const log = recordEvents(field);
    const scroller = getScroller(field);

    const tops = await recordTops(field, async () => {
      scroller.dispatchEvent(
        new WheelEvent('wheel', { deltaY: 6, deltaMode: 1 }),
      );
      await glide(scroller, 12, 10);
    });

    const back = tops.filter((top, frame) => top < tops[frame - 1]! - 1);
    expect({ middle: readMiddle(field).text, back }).toStrictEqual({
      middle: '43',
      back: [],
    });
    expect(countChanges(log)).toBe(1);
  });
});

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

describe.runIf(hasTouch)('A finger on a field that gets disabled', () => {
  it.each([
    { name: 'stays down', isMoving: false },
    { name: 'moves on', isMoving: true },
  ])('should not hold the change back while it $name', async ({ isMoving }) => {
    const field = await createField({ value: '40' });
    const log = recordEvents(field);
    field.addEventListener('input', () => {
      field.disabled = true;
    });
    await whenFree();
    const held = holdMovement(field);
    const finger = await touchDown(field);

    while (!field.disabled) {
      // oxlint-disable-next-line no-await-in-loop -- each move follows the last
      await finger.go(-5);
    }

    // How many there are after each quarter of the rest.
    const changes: number[] = [];

    for (let quarter = 0; quarter < 4; quarter += 1) {
      if (isMoving) {
        // oxlint-disable-next-line no-await-in-loop -- each move follows the last
        await finger.go(-20);
      }

      vi.advanceTimersByTime(REST_MS / 4);
      changes.push(countChanges(log));
    }

    await finger.lift();
    await held.rest();

    expect({
      changes,
      log,
      middle: readMiddle(field).text,
    }).toStrictEqual({
      changes: [0, 0, 0, 1],
      log: ['input 41', 'change 41'],
      middle: '41',
    });
  });
});

describe.runIf(hasTouch)('A finger and a number that the field holds', () => {
  it('should follow it back from a number that the page keeps', async () => {
    const field = await createField({ value: '40' });
    const log = recordEvents(field);
    field.addEventListener('input', () => {
      if (field.value > 42) {
        field.value = 42;
      }
    });

    const finger = await touchDown(field);
    await finger.go(-5 * ROW);

    // What a move goes past the half row is lost at each of the page's writes, so
    // a fixed way back can end between two numbers. At most twelve rows, so that
    // a field that doesn't follow fails below.
    for (
      let way = 0;
      getScroller(field).scrollTop > 34.1 * ROW && way < 12 * ROW;
      way += 5
    ) {
      // oxlint-disable-next-line no-await-in-loop -- each move follows the last
      await finger.go(5);
    }

    await finger.lift();

    expect({
      value: field.value,
      middle: readMiddle(field).text,
      changes: countChanges(log),
    }).toStrictEqual({ value: 34, middle: '34', changes: 1 });
  });

  it('should follow it to the end of a list that the page makes shorter', async () => {
    const field = await createField({ value: '40' });
    const log = recordEvents(field);
    field.addEventListener('input', () => {
      if (field.value === 42) {
        field.max = 45;
      }
    });

    const finger = await touchDown(field);
    await finger.go(-5 * ROW);
    await finger.lift();

    expect({
      value: field.value,
      middle: readMiddle(field).text,
      changes: countChanges(log),
    }).toStrictEqual({ value: 45, middle: '45', changes: 1 });
  });

  it("should stay on the page's number while it rests, and follow it when it goes on", async () => {
    const field = await createField({ value: '40', max: '1000' });
    const log = recordEvents(field);
    const finger = await touchDown(field);

    field.value = 500;
    await glide(getScroller(field), ROW / 4, 4);
    const resting = { middle: readMiddle(field).text, log: [...log] };
    await finger.go(-2 * ROW);
    await finger.lift();

    expect({
      resting,
      value: field.value,
      middle: readMiddle(field).text,
      changes: countChanges(log),
    }).toStrictEqual({
      resting: { middle: '500', log: [] },
      value: 502,
      middle: '502',
      changes: 1,
    });
  });

  it('should stay on the number that is reached when the page changes the zoom', async () => {
    const box = createBox('');
    const field = await createField({ value: '40' }, box);
    const log = recordEvents(field);
    field.addEventListener('input', () => {
      if (field.value === 42) {
        box.style.zoom = '1.25';
      }
    });
    await whenFree();
    const held = holdMovement(field);

    const finger = await touchDown(field);
    await finger.go(-5 * ROW);
    await finger.lift();
    await held.rest();

    expect({
      value: field.value,
      middle: readMiddle(field).text,
      log,
    }).toStrictEqual({
      value: 42,
      middle: '42',
      log: ['input 41', 'input 42', 'change 42'],
    });
  });

  it('should stay under it while it rests after the page disables the field and enables it again, and give one change', async () => {
    const field = await createField({ value: '40' });
    const scroller = getScroller(field);
    const log = recordEvents(field);
    const enabled = new Promise<void>((resolve) => {
      field.addEventListener('input', () => {
        if (field.value === 42) {
          field.disabled = true;
          setTimeout(() => {
            field.disabled = false;
            resolve();
          }, 50);
        }
      });
    });

    const finger = await touchDown(field);
    await finger.go(-2 * ROW);
    await enabled;
    const rests: unknown[] = [];

    for (const row of [43.4, 44.8]) {
      // At most three rows, so that a field that doesn't follow fails below.
      for (
        let way = 0;
        scroller.scrollTop < row * ROW && way < 3 * ROW;
        way += 5
      ) {
        // oxlint-disable-next-line no-await-in-loop -- each point follows the last
        await finger.go(-5);
      }

      const top = scroller.scrollTop;
      // oxlint-disable-next-line no-await-in-loop -- each rest follows the last
      await whenFree();
      // oxlint-disable-next-line no-await-in-loop -- each rest follows the last
      await whenFree();
      rests.push({
        isPast: top >= row * ROW,
        moved: scroller.scrollTop - top,
        changes: countChanges(log),
      });
    }

    const nearest = Math.round(scroller.scrollTop / ROW);
    await finger.lift();

    expect({
      rests,
      value: field.value,
      middle: readMiddle(field).text,
      changes: countChanges(log),
      last: log.at(-1),
    }).toStrictEqual({
      rests: [
        { isPast: true, moved: 0, changes: 0 },
        { isPast: true, moved: 0, changes: 0 },
      ],
      value: nearest,
      middle: String(nearest),
      changes: 1,
      last: `change ${nearest}`,
    });
  });

  it('should go to its number after a finger that left while the field was disabled', async () => {
    const field = await createField({ value: '40' });
    const finger = await touchDown(field);
    await finger.go(-1.5 * ROW);
    field.disabled = true;
    await finger.lift();
    field.disabled = false;
    await whenFree();
    const log = recordEvents(field);

    getScroller(field).scrollTo({ top: 44.3 * ROW, behavior: 'instant' });
    await whenRested(field);

    expect({ middle: readMiddle(field), log }).toStrictEqual({
      middle: { text: '44', offset: 0, fontSize: 57 },
      log: ['input 44', 'change 44'],
    });
  });

  it('should follow a finger that comes down after a change of the zoom', async () => {
    const box = createBox('');
    const field = await createField({ value: '40' }, box);
    box.style.zoom = '1.25';
    // The browser tells the field of the zoom.
    await nextFrame();
    await nextFrame();

    const finger = await touchDown(field);
    await finger.go(-3 * 1.25 * ROW);
    await finger.lift();

    expect([field.value, readMiddle(field).text]).toStrictEqual([43, '43']);
  });
});

describe('A number that the field puts in the middle by itself', () => {
  /** Goes on with a glide of three rows after its first `input` and an act. */
  async function glideThrough(
    field: ScrollField,
    act: () => void,
  ): Promise<void> {
    await whenFree();
    const state = { isActed: false };
    field.addEventListener(
      'input',
      () => {
        // The act comes between two frames, and not in the listener.
        queueMicrotask(() => {
          act();
          state.isActed = true;
        });
      },
      { once: true },
    );

    while (!state.isActed) {
      // oxlint-disable-next-line no-await-in-loop -- each step follows the last
      await glide(getScroller(field), 13, 1);
    }

    await glide(getScroller(field), 13, 12);
    await whenRested(field);
  }

  it('should give its change, and stay, during an older scroll that outlasts the rest on a disabled field', async () => {
    const field = await createField({ value: '40' });
    const scroller = getScroller(field);
    const log = recordEvents(field);
    await whenFree();
    field.addEventListener('input', () => {
      field.disabled = true;
    });

    // Twice the rest and more, in frames. A browser's own glide gives its
    // event in the frame that it moves in.
    for (let frame = 0; frame < 40; frame += 1) {
      scroller.scrollBy({ top: 13, behavior: 'instant' });
      scroller.dispatchEvent(new Event('scroll'));
      // oxlint-disable-next-line no-await-in-loop -- each frame follows the last
      await nextFrame();
    }

    const during = [...log];
    await whenRested(field);

    expect({ during, log, middle: readMiddle(field).text }).toStrictEqual({
      during: ['input 41', 'change 41'],
      log: ['input 41', 'change 41'],
      middle: '41',
    });
  });

  it.each([
    {
      name: "a page's write",
      act: (field: ScrollField) => {
        field.value = 60;
      },
      value: 60,
      events: ['input 41'],
    },
    // An engine without `currentCSSZoom` doesn't tell the field of the zoom.
    ...('currentCSSZoom' in Element.prototype
      ? [
          {
            name: 'a zoom',
            act: (field: ScrollField) => {
              field.parentElement!.style.zoom = '1.5';
            },
            value: 41,
            events: ['input 41', 'change 41'],
          },
        ]
      : []),
    {
      name: 'its disabling',
      act: (field: ScrollField) => {
        field.disabled = true;
      },
      value: 41,
      events: ['input 41', 'change 41'],
    },
  ])(
    'should stay after $name while an older scroll goes on',
    async ({ act, value, events }) => {
      const field = await createField({ value: '40' }, createBox(''));
      const log = recordEvents(field);

      await glideThrough(field, () => act(field));

      expect({
        value: field.value,
        middle: readMiddle(field),
        log,
      }).toStrictEqual({
        value,
        middle: expect.objectContaining({ text: String(value), offset: 0 }),
        log: events,
      });
    },
  );

  it(
    "should not hold back a notch after a page's write",
    { tags: ['playwright'] },
    async () => {
      const field = await createField({ value: '40' });
      const log = recordEvents(field);
      await whenFree();
      field.value = 60;
      // Chromium can drop a notch that comes in the frame of the write.
      await nextFrame();
      await nextFrame();

      await turnWheel(field, NOTCH);

      expect(readMiddle(field).text).toBe('63');
      expect(log.at(-1)).toBe('change 63');
      expect(countChanges(log)).toBe(1);
    },
  );

  it.runIf(hasTouch)(
    "should not hold back a finger after a page's write",
    async () => {
      const field = await createField({ value: '40' });
      await whenFree();
      field.value = 60;

      await swipe(field, -2 * ROW, 150);
      await whenRested(field);

      expect(field.value).toBeGreaterThan(60);
    },
  );

  it(
    'should not hold back a notch after the field is enabled again',
    { tags: ['playwright'] },
    async () => {
      const field = await createField({ value: '40' });
      field.disabled = true;
      await whenFree();
      field.disabled = false;
      await nextFrame();
      await nextFrame();

      await turnWheel(field, NOTCH);

      expect(field.value).toBe(43);
    },
  );

  it('should end on a value that the page corrects in each input', async () => {
    const field = await createField({ value: '40' });
    field.addEventListener('input', () => {
      field.value = Math.ceil(field.value / 2) * 2;
    });
    await whenFree();

    await glide(getScroller(field), 13, 16);
    await whenRested(field);

    expect([field.value, readMiddle(field).text]).toStrictEqual([42, '42']);
  });
});

describe('A list that the page changes during a movement', () => {
  /** Changes the list in each `input` and keeps the value. */
  type Change = (field: ScrollField, count: number) => void;

  const toLonger: Change = (field, count) => {
    field.max = field.value + 50 + count;
  };
  const toOtherStart: Change = (field, count) => {
    field.min = count % 2 ? 7 : 0;
  };
  const CHANGES = [
    { name: 'highest number', change: toLonger },
    { name: 'lowest number', change: toOtherStart },
    {
      name: 'repetition',
      change: (field: ScrollField, count: number) => {
        field.loop = count % 2 === 1;
      },
    },
  ];

  async function createChanging(
    change?: Change,
    attributes: Attributes = {},
  ): Promise<ScrollField> {
    const field = await createField({
      value: '40',
      max: '1000',
      ...attributes,
    });
    let count = 0;
    field.addEventListener('input', () => {
      count += 1;
      change?.(field, count);
    });

    return field;
  }

  it.each(CHANGES)(
    'should give its change after a key when the page changes the $name',
    async ({ change }) => {
      const field = await createChanging(change);
      const log = recordEvents(field);
      field.focus();

      await userEvent.keyboard('{ArrowDown}');
      await whenRested(field);

      expect({ middle: readMiddle(field), log }).toStrictEqual({
        middle: { text: '41', offset: 0, fontSize: 57 },
        log: ['input 41', 'change 41'],
      });
    },
  );

  it.each(CHANGES)(
    'should go on with a scroll when the page changes the $name',
    async ({ change }) => {
      const field = await createChanging(change);
      const log = recordEvents(field);
      await whenFree();
      const held = holdMovement(field);

      await held.scroll(13, 16);
      await held.rest();

      expect({ middle: readMiddle(field), log }).toStrictEqual({
        middle: { text: '44', offset: 0, fontSize: 57 },
        log: ['input 41', 'input 42', 'input 43', 'input 44', 'change 44'],
      });
    },
  );

  it('should go on by the new steps when the page changes the step', async () => {
    const field = await createChanging(() => {
      field.step = 0.5;
    });
    const log = recordEvents(field);
    await whenFree();
    const held = holdMovement(field);

    await held.scroll(13, 16);
    await held.rest();

    expect({ middle: readMiddle(field), log }).toStrictEqual({
      middle: { text: '42.5', offset: 0, fontSize: 57 },
      log: ['input 41', 'input 41.5', 'input 42', 'input 42.5', 'change 42.5'],
    });
  });

  it.each(CHANGES)(
    'should go as far with a wheel as the browser when the page changes the $name',
    { tags: ['playwright'] },
    async ({ change }) => {
      let isChanging = false;
      const field = await createChanging((...args) => {
        isChanging = true;
        change(...args);
        isChanging = false;
      });
      const log = recordEvents(field);
      const scroller = getScroller(field);
      await whenFree();
      const held = holdMovement(field);
      // The field's scrolls within the page's write, where it draws the new list.
      // One of them can stop the browser's scrolling, and `reached` is then as
      // short as the wheel's way.
      const scrolls: unknown[] = [];
      // Where the field last began its own way to a number. The browser doesn't
      // always scroll by all that the wheel asks for, so another series can't
      // tell where this one ends.
      let reached: number | undefined;
      // How far the field moved the scroll position at once.
      const jumps: number[] = [];
      const scrollTo = scroller.scrollTo.bind(scroller);
      vi.spyOn(scroller, 'scrollTo').mockImplementation(
        (options?: ScrollToOptions | number) => {
          const { top, behavior } = options as ScrollToOptions;

          if (isChanging) {
            scrolls.push(options);
          }

          if (behavior === 'smooth') {
            const { text, offset } = readMiddle(field);
            reached = Number(text) - offset / ROW;
          } else if (top !== scroller.scrollTop) {
            jumps.push(top! - scroller.scrollTop);
          }

          scrollTo({ top, behavior });
        },
      );

      await held.turnWheel(NOTCH, 3, 20);
      // At rest, the field gives its rows their places in one step.
      const early = [...jumps];
      await held.rest();

      expect(scrolls).toStrictEqual([]);
      expect(early).toStrictEqual([]);
      // More than the first change of the list, and not before the place that the
      // browser reached, which is read to a pixel. A wheel that ends on a number
      // leaves the field where it is.
      expect(field.value).toBeGreaterThan(41);
      expect(field.value).toBeGreaterThan((reached ?? 0) - 2 / ROW);
      // The field can go farther than the browser, which can drop a notch that
      // comes during the field's own way. A notch asks for 3 numbers at most.
      expect(field.value).toBeLessThanOrEqual(40 + 3 * 3);
      expect({
        middle: readMiddle(field),
        changes: countChanges(log),
        last: log.at(-1),
      }).toStrictEqual({
        middle: { text: String(field.value), offset: 0, fontSize: 57 },
        changes: 1,
        last: `change ${field.value}`,
      });
    },
  );

  it.runIf(hasTouch).each(CHANGES)(
    'should go as far with a fling as the browser when the page changes the $name',
    async ({ change }) => {
      document.body.style.paddingBlockStart = '300px';
      onTestFinished(() => {
        document.body.style.paddingBlockStart = '';
      });
      const field = await createChanging(change, {
        value: '1000',
        max: '2000',
      });
      const log = recordEvents(field);
      const scroller = getScroller(field);
      const start = scroller.scrollTop;
      // How far the browser's scrolling went. Two flings are never the same, so
      // another one can't tell it.
      let way = 0;
      // Runs before the field's own listener, which starts the field's way.
      field.shadowRoot!.addEventListener(
        'scrollend',
        () => {
          way = scroller.scrollTop - start;
        },
        { capture: true, once: true },
      );
      await whenFree();
      const held = holdMovement(field);

      await swipe(field, -200, 30);
      await whenStill(scroller);
      await held.rest();

      // The finger alone goes 4 numbers, and the first change is at the first one.
      expect(way / ROW).toBeGreaterThan(30);
      expect({
        middle: readMiddle(field).text,
        changes: countChanges(log),
        last: log.at(-1),
      }).toStrictEqual({
        middle: String(1000 + Math.round(way / ROW)),
        changes: 1,
        last: `change ${1000 + Math.round(way / ROW)}`,
      });
    },
  );

  it.runIf(hasTouch).each(CHANGES)(
    'should stay under a finger when the page changes the $name',
    async ({ change }) => {
      const field = await createChanging(change);
      const log = recordEvents(field);

      const finger = await touchDown(field);
      await finger.go(-5 * ROW);
      await finger.lift();

      expect({
        middle: readMiddle(field),
        changes: countChanges(log),
        last: log.at(-1),
      }).toStrictEqual({
        middle: { text: '45', offset: 0, fontSize: 57 },
        changes: 1,
        last: 'change 45',
      });
    },
  );

  it.runIf(hasTouch)(
    'should not move under a finger that rests when the page changes the lowest number',
    async () => {
      const field = await createField({ value: '40', max: '1000' });
      const scroller = getScroller(field);
      const finger = await touchDown(field);
      await finger.go(-1.4 * ROW);
      await whenFree();
      const top = scroller.scrollTop;

      field.min = 7;
      await nextFrame();
      await nextFrame();
      const resting = scroller.scrollTop;
      await finger.lift();

      expect(resting).toBe(top);
    },
  );

  it.each([
    {
      name: 'a scroll',
      move: async ({ scroll }: HeldField) => {
        await scroll(13, 20);
      },
    },
    {
      name: 'a wheel',
      move: async ({ turnWheel: turn }: HeldField) => {
        await turn(NOTCH, 3, 20);
      },
    },
  ])(
    'should end $name on the number that the new list gives, with no event for it',
    { tags: ['playwright'] },
    async ({ move }) => {
      const field = await createField({ value: '40' });
      const log = recordEvents(field);
      field.addEventListener('input', () => {
        if (field.value >= 43) {
          field.max = 41;
          log.push('shorter');
        }
      });

      await whenFree();
      const held = holdMovement(field);

      await move(held);
      await held.rest();

      expect({
        middle: readMiddle(field),
        value: field.value,
        last: log.at(-1),
        changes: countChanges(log),
      }).toStrictEqual({
        middle: { text: '41', offset: 0, fontSize: 57 },
        value: 41,
        last: 'shorter',
        changes: 0,
      });
    },
  );

  describe.each([
    {
      stage: 'a scroll',
      act: async (_: ScrollField, { scroll }: HeldField) => {
        await scroll(13, 5);
      },
    },
    {
      stage: 'the glide of a notch',
      act: async (field: ScrollField, { scroll }: HeldField) => {
        getScroller(field).dispatchEvent(
          new WheelEvent('wheel', { deltaY: NOTCH }),
        );
        await scroll(20, 2);
      },
    },
    {
      stage: 'its own way',
      act: async (field: ScrollField) => {
        field.focus();
        await userEvent.keyboard('{ArrowDown}');
      },
    },
  ])('during $stage', ({ act }) => {
    it.each([
      ...CHANGES,
      {
        name: 'step',
        change: (field: ScrollField) => {
          field.step = 0.5;
        },
      },
    ])(
      'should not move the scroll position when the page changes the $name',
      async ({ change }) => {
        const field = await createField({ value: '40', max: '1000' });
        const scroller = getScroller(field);
        await whenFree();
        await act(field, holdMovement(field));
        const { value } = field;
        const top = scroller.scrollTop;
        const scrollTo = vi.spyOn(scroller, 'scrollTo');

        change(field, 1);
        const changed = scroller.scrollTop;
        await nextFrame();
        await nextFrame();

        expect({ value: field.value, top: changed }).toStrictEqual({
          value,
          top,
        });
        expect(scrollTo).not.toHaveBeenCalled();
      },
    );
  });

  it.each([
    { from: '0', to: 38, end: '38' },
    { from: '37', to: 0, end: '37' },
  ])(
    'should end a wheel towards the start on $end when the lowest number becomes $to for $from during it',
    { tags: ['playwright'] },
    async ({ from, to, end }) => {
      const field = await createChanging(
        (changing) => {
          changing.min = to;
        },
        { min: from },
      );
      const log = recordEvents(field);
      await whenFree();
      const held = holdMovement(field);

      await held.turnWheel(-NOTCH, 5, 20);
      await held.rest();

      expect({
        middle: readMiddle(field),
        changes: countChanges(log),
        last: log.at(-1),
      }).toStrictEqual({
        middle: { text: end, offset: 0, fontSize: 57 },
        changes: 1,
        last: `change ${end}`,
      });
    },
  );

  it('should stop a scroll at the number that the list now begins at', async () => {
    const field = await createChanging((changing) => {
      changing.min = 38;
    });
    const log = recordEvents(field);
    await whenFree();

    await holdMovement(field).scroll(-13, 20);

    expect({ middle: readMiddle(field), log }).toStrictEqual({
      middle: { text: '38', offset: 0, fontSize: 57 },
      log: ['input 39', 'input 38'],
    });
  });

  it('should give the change of the number that the list now begins at when one step of a scroll goes far past it', async () => {
    const field = await createChanging((changing) => {
      changing.min = 38;
    });
    const log = recordEvents(field);
    await whenFree();
    const held = holdMovement(field);

    await held.scroll(-ROW, 1);
    await held.scroll(-3 * ROW, 1);
    await held.rest();

    expect({ middle: readMiddle(field), log }).toStrictEqual({
      middle: { text: '38', offset: 0, fontSize: 57 },
      log: ['input 39', 'input 38', 'change 38'],
    });
  });

  it.each([
    {
      name: 'a notch during its own way',
      value: '41',
      act: async (field: ScrollField) => {
        const scroller = getScroller(field);
        field.focus();
        await userEvent.keyboard('{ArrowDown}');
        await vi.waitFor(() => expect(scroller.scrollTop).toBe(41 * ROW));
        // The browser drops its glide, as Firefox can.
        scroller.dispatchEvent(new WheelEvent('wheel', { deltaY: -NOTCH }));
      },
    },
    {
      name: 'a small step',
      value: '40',
      act: async (field: ScrollField) => {
        const scroller = getScroller(field);
        scroller.dispatchEvent(new WheelEvent('wheel', { deltaY: -3 }));
        await glide(scroller, -3, 1);
        await nextFrame();
      },
    },
  ])(
    'should stay on the number that the list now begins at after $name towards the start',
    async ({ value, act }) => {
      const field = await createField({ value: '40', max: '1000' });
      await whenFree();
      await act(field);
      const log = recordEvents(field);

      field.min = Number(value);
      await whenRested(field);

      expect({ middle: readMiddle(field), log }).toStrictEqual({
        middle: { text: value, offset: 0, fontSize: 57 },
        log: [],
      });
    },
  );

  it(
    'should reach the numbers that the page added before the first one with the next notch',
    { tags: ['playwright'] },
    async () => {
      const field = await createChanging(
        (changing) => {
          changing.min = 0;
        },
        { min: '37' },
      );
      await turnWheel(field, -NOTCH, 5, 20);
      const log = recordEvents(field);

      await turnWheel(field, -NOTCH);

      expect(field.value).toBeLessThan(37);
      expect({
        middle: readMiddle(field),
        last: log.at(-1),
      }).toStrictEqual({
        middle: { text: String(field.value), offset: 0, fontSize: 57 },
        last: `change ${field.value}`,
      });
    },
  );

  it('should reach the numbers that the page added before the first one with a key', async () => {
    const field = await createChanging(
      (changing) => {
        changing.min = 0;
      },
      { min: '37' },
    );
    const log = recordEvents(field);
    field.focus();

    await userEvent.keyboard('{ArrowUp}'.repeat(5));
    await whenRested(field);

    expect({ middle: readMiddle(field), last: log.at(-1) }).toStrictEqual({
      middle: { text: '35', offset: 0, fontSize: 57 },
      last: 'change 35',
    });
  });

  it.each([
    { name: 'in the field', way: -ROW },
    { name: 'above it', way: -68 },
  ])(
    'should reach a number that the page added before the first one with a press $name',
    async ({ way }) => {
      const field = await createField(
        { value: '37', min: '37', max: '1000' },
        createBox('padding-block-start: 100px;'),
      );
      const log = recordEvents(field);
      await whenFree();
      const held = holdMovement(field);
      // A small movement, during which the list gets more numbers.
      await held.scroll(3, 1);
      field.min = 0;

      const [x, y] = centreOf(field);
      await commands.pointerPress(x, y + way);
      await commands.pointerRelease();
      await held.rest();

      expect({ middle: readMiddle(field), log }).toStrictEqual({
        middle: { text: '36', offset: 0, fontSize: 57 },
        log: ['input 36', 'change 36'],
      });
    },
  );

  it('should not jump at a key that goes to a number added before the first one', async () => {
    const field = await createField({ value: '37', min: '37', max: '1000' });
    await whenFree();
    field.focus();
    await holdMovement(field).scroll(20, 1);
    field.min = 0;
    const spy = vi.spyOn(getScroller(field), 'scrollTo');

    await userEvent.keyboard('{ArrowUp}');

    expect(spy.mock.calls).toStrictEqual([
      [{ top: 37 * ROW + 20, behavior: 'instant' }],
      [{ top: 36 * ROW, behavior: 'smooth' }],
    ]);
  });

  it('should go on with its own way from before the number that the list now begins at', async () => {
    const field = await createChanging(
      (changing) => {
        changing.min = 40;
      },
      { value: '30', max: '100' },
    );
    const log = recordEvents(field);
    await whenFree();
    const held = holdMovement(field);
    const spy = vi.spyOn(getScroller(field), 'scrollTo');
    field.focus();

    await userEvent.keyboard('{PageDown}');
    await nextFrame();
    await nextFrame();
    const calls = [...spy.mock.calls];
    await held.rest();

    expect(calls).toStrictEqual([[{ top: 40 * ROW, behavior: 'smooth' }]]);
    expect({ middle: readMiddle(field), log }).toStrictEqual({
      middle: { text: '40', offset: 0, fontSize: 57 },
      log: ['input 40', 'change 40'],
    });
  });

  it('should go one number after a small step when the page changes the lowest number after it', async () => {
    const field = await createField({ value: '40' });
    const log = recordEvents(field);
    const scroller = getScroller(field);
    await whenFree();
    scroller.dispatchEvent(new WheelEvent('wheel', { deltaY: 3 }));
    scroller.scrollBy({ top: 3, behavior: 'instant' });

    field.min = 7;
    await whenRested(field);

    expect({ middle: readMiddle(field), log }).toStrictEqual({
      middle: { text: '41', offset: 0, fontSize: 57 },
      log: ['input 41', 'change 41'],
    });
  });

  it('should stay on its number near the end when the page takes the first ones away', async () => {
    const field = await createChanging(
      () => {
        field.min = 10;
      },
      { value: '95', max: '100' },
    );
    const log = recordEvents(field);
    await whenFree();
    const held = holdMovement(field);

    await held.scroll(13, 8);
    await held.rest();

    expect({ middle: readMiddle(field), log }).toStrictEqual({
      middle: { text: '97', offset: 0, fontSize: 57 },
      log: ['input 96', 'input 97', 'change 97'],
    });
  });

  /** Scrolls by 25 numbers towards the start, as a fast wheel does. */
  async function scrollFarUp(
    field: ScrollField,
    { scroll, rest }: HeldField,
  ): Promise<void> {
    getScroller(field).dispatchEvent(
      new WheelEvent('wheel', { deltaY: -25 * ROW }),
    );
    await scroll(-5 * ROW, 5);
    await rest();
  }

  it('should reach the first number at once after the page changed it twice at rest', async () => {
    const field = await createField({ value: '37', min: '37' });
    await whenFree();
    const held = holdMovement(field);

    field.min = 20;
    await nextFrame();
    field.min = 0;
    await nextFrame();
    await scrollFarUp(field, held);

    expect(readMiddle(field).text).toBe('12');
  });

  it('should reach the first number at once when the page changes it during a movement and right after it', async () => {
    const field = await createField({ value: '38', min: '37' });
    await whenFree();
    field.addEventListener(
      'input',
      () => {
        field.min = 20;
      },
      { once: true },
    );
    const held = holdMovement(field);
    await held.scroll(-13, 4);
    // The movement ends. The scroll event of the rows' new places comes in the
    // next frames.
    vi.advanceTimersByTime(REST_MS);
    await nextFrame();
    await nextFrame();

    field.min = 0;
    await nextFrame();
    await scrollFarUp(field, held);

    expect(readMiddle(field).text).toBe('12');
  });

  it('should still give the change of a field that the page disables too', async () => {
    const field = await createChanging((changing) => {
      changing.disabled = true;
      changing.max = 90;
    });
    const log = recordEvents(field);
    await whenFree();
    const held = holdMovement(field);

    await held.scroll(13, 8);
    await held.rest();

    expect({ middle: readMiddle(field).text, log }).toStrictEqual({
      middle: '41',
      log: ['input 41', 'change 41'],
    });
  });

  it('should draw the last number above the first one when a list at rest begins to repeat', async () => {
    const field = await createField({ max: '59' });
    await whenFree();

    field.loop = true;
    await whenRested(field);

    expect(readShown(field)).toStrictEqual(['59', '0', '1']);
  });
});

describe('The glide of a notch', () => {
  /**
   * Stands in for the browser's scrolling: the test alone gives the wheel's
   * event, the scroll positions and the `scrollend`. `goings` are the
   * positions that the field scrolls to by itself after `prepare`.
   */
  async function createGlide(
    container?: Element,
    prepare?: (field: ScrollField) => Promise<void>,
  ) {
    const field = await createField({ value: '40' }, container);
    await prepare?.(field);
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
      field,
      goings,
      spy,
      notch: (
        isPrevented = false,
        init: WheelEventInit = { deltaY: NOTCH },
      ) => {
        if (isPrevented) {
          scroller.addEventListener(
            'wheel',
            (event) => event.preventDefault(),
            { once: true, passive: false },
          );
        }

        scroller.dispatchEvent(
          new WheelEvent('wheel', { ...init, cancelable: true }),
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

  /** Keeps a late step of the glide from ending the movement. */
  async function hold(field: ScrollField): Promise<HeldField> {
    await whenFree();

    return holdMovement(field);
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
    const { field, goings, notch, scroll } = await createGlide();
    await hold(field);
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

  it('should round 40 quick notches once', async () => {
    const { field, goings, notch, scroll } = await createGlide(
      undefined,
      async (created) => {
        created.max = 1000;
        await nextFrame();
      },
    );
    const log = recordEvents(field);
    const held = await hold(field);

    for (let count = 0; count < 40; count += 1) {
      notch();
      // oxlint-disable-next-line no-await-in-loop -- each step follows the last
      await scroll(100);
    }

    const during = [...goings];

    // The glide ends at the place that the notches asked for, 92.3 rows on.
    for (const way of [700, 50, 50]) {
      // oxlint-disable-next-line no-await-in-loop -- each step follows the last
      await scroll(way);
    }

    const after = [...goings];
    // The field's own way to the number.
    await scroll(133 * ROW - getScroller(field).scrollTop);
    await held.rest();

    expect({
      during,
      after,
      value: field.value,
      changes: countChanges(log),
    }).toStrictEqual({
      during: [],
      after: [133 * ROW],
      value: 133,
      changes: 1,
    });
  });

  it.each([
    { from: 5, to: 3, sign: 1, end: 43 },
    { from: 7, to: 5, sign: 1, end: 43 },
    { from: 5, to: 7, sign: -1, end: 37 },
    { from: 3, to: 5, sign: -1, end: 37 },
  ])(
    'should go on to $end right after the lowest number became $to for $from at rest',
    async ({ from, to, sign, end }) => {
      const { goings, notch, scroll } = await createGlide(
        undefined,
        async (field) => {
          field.min = from;
          await whenFree();
          holdMovement(field);
          field.min = to;
          await nextFrame();
        },
      );
      notch(false, { deltaY: sign * NOTCH });

      // A glide with an uneven start, which ends at the place that the notch
      // asks for.
      for (const way of [4, 3, 63, 46, 4]) {
        // oxlint-disable-next-line no-await-in-loop -- each step follows the last
        await scroll(sign * way);
      }

      expect(goings).toStrictEqual([(end - to) * ROW]);
    },
  );

  it.each([
    {
      name: 'gives lines',
      css: '',
      inits: [{ deltaY: 6, deltaMode: 1 }],
      ways: [30, 22],
    },
    {
      name: 'gives lines before one that gives pixels',
      css: '',
      inits: [{ deltaY: 6, deltaMode: 1 }, { deltaY: NOTCH }],
      ways: [100, 70, 2],
    },
    // An engine without `currentCSSZoom` doesn't tell of the zoom.
    ...('currentCSSZoom' in Element.prototype
      ? [
          {
            name: 'comes under a zoom of 0.5',
            css: 'zoom: 0.5;',
            inits: [{ deltaY: NOTCH }],
            ways: [60, 58, 2],
          },
        ]
      : []),
  ])(
    'should not go on at once at the least that a notch asks for when it $name',
    async ({ css, inits, ways }) => {
      const { goings, notch, scroll, end } = await createGlide(createBox(css));

      for (const init of inits) {
        notch(false, init);
      }

      for (const way of ways) {
        // oxlint-disable-next-line no-await-in-loop -- each step follows the last
        await scroll(way);
      }

      end();

      expect(goings).toStrictEqual([]);
    },
  );

  // Firefox multiplies the event's pixels by the zoom, and scrolls as far as
  // without one. Chromium doesn't, and scrolls by the event's pixels.
  it.runIf('currentCSSZoom' in Element.prototype).each([
    { zoom: 2, deltaY: 2 * NOTCH },
    { zoom: 0.5, deltaY: NOTCH },
  ])(
    'should go as far as the browser after a notch during its own way that gives $deltaY pixels under a zoom of $zoom',
    async ({ zoom, deltaY }) => {
      const { goings, notch, scroll } = await createGlide(
        createBox(`zoom: ${zoom};`),
      );
      notch(false, { deltaY });
      await scroll(60);
      await scroll(60);
      await vi.waitFor(() => expect(goings).toStrictEqual([43 * ROW]), {
        timeout: 3 * REST_MS,
      });

      notch(false, { deltaY });
      await scroll(36);
      await scroll(60);
      await scroll(60);
      await vi.waitFor(() => expect(goings).toHaveLength(2), {
        timeout: 3 * REST_MS,
      });

      expect(goings.at(-1)).toBe(46 * ROW);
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
    const { field, goings, notch, scroll } = await createGlide();
    await hold(field);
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
    await whenFree();
    const held = holdMovement(field);
    getRange(field).focus();

    await userEvent.keyboard('{ArrowDown}'.repeat(20) + '{ArrowUp}'.repeat(12));
    await whenStill(getScroller(field));
    await held.rest();

    expect({
      value: field.value,
      middle: readMiddle(field).text,
      events: log.length,
    }).toStrictEqual({ value: 48, middle: '48', events: 64 });
  });

  it('should end on the number of one key that turns back', async () => {
    const field = await createField({ value: '40' });
    getRange(field).focus();
    await userEvent.keyboard('{ArrowDown}'.repeat(20));
    const log = recordEvents(field);

    await userEvent.keyboard('{PageUp}');
    await whenRested(field);

    expect({ middle: readMiddle(field).text, log }).toStrictEqual({
      middle: '50',
      log: ['input 50', 'change 50'],
    });
  });

  it(
    "should end on the number of a key that turns a wheel's glide back",
    { tags: ['playwright'] },
    async () => {
      const field = await createField({ value: '40' });
      const scroller = getScroller(field);
      const log = recordEvents(field);
      let number = 0;
      field.addEventListener(
        'keydown',
        () => {
          log.length = 0;
          field.addEventListener(
            'input',
            () => {
              number = field.value;
            },
            { once: true },
          );
        },
        { capture: true },
      );
      getRange(field).focus();
      const turned = new Promise((resolve) => {
        scroller.addEventListener('wheel', resolve, { once: true });
      });

      // One event, so that none is still to come after the key.
      await commands.wheel(...centreOf(field), 3 * NOTCH);
      await turned;
      await expect
        .poll(() => scroller.scrollTop, { interval: 5, timeout: 5000 })
        .toBeGreaterThan(41 * ROW);
      await userEvent.keyboard('{PageUp}');
      await whenRested(field);

      expect({ middle: readMiddle(field).text, log }).toStrictEqual({
        middle: String(number),
        log: [`input ${number}`, `change ${number}`],
      });
    },
  );
});

describe('A key while the field still scrolls', () => {
  /**
   * Stands in for the browser's scrolling around one key. Unless `after` waits,
   * all of it is in the key's own task, so a pause of the browser can't end the
   * movement in it.
   */
  async function pressInScroll(
    key: string,
    before: (scroller: HTMLElement) => void,
    after: (scroller: HTMLElement) => Promise<void> | void,
  ) {
    const field = await createField({ value: '40' });
    const scroller = getScroller(field);
    const log = recordEvents(field);
    await whenFree();
    field.addEventListener('keydown', () => before(scroller), {
      capture: true,
      once: true,
    });
    // The field fires it after it has begun to scroll to the key's number.
    const scrolled = new Promise<void>((resolve) => {
      field.addEventListener('change', () => resolve(after(scroller)), {
        once: true,
      });
    });
    getRange(field).focus();

    await userEvent.keyboard(key);
    await scrolled;
    await whenRested(field);

    // Without the size, whose animation can outlast the rest on a busy machine.
    const { text, offset } = readMiddle(field);

    return { middle: { text, offset }, log };
  }

  /** Moves the scroll position to each of some places, with its event. */
  function scrollBy(scroller: HTMLElement, ...places: readonly number[]): void {
    for (const place of places) {
      scroller.scrollTo({ top: place * ROW, behavior: 'instant' });
      scroller.dispatchEvent(new Event('scroll'));
    }
  }

  it.each([
    {
      name: "the user's scroll",
      before: (scroller: HTMLElement) => scrollBy(scroller, 42, 44),
    },
    {
      name: "the field's own way",
      before: (scroller: HTMLElement) => {
        // The last step is a slow one, after which the field goes to 44.
        scrollBy(scroller, 42, 44 + 15 / ROW, 44 + 16 / ROW);
        scroller.dispatchEvent(new Event('scrollend'));
      },
    },
  ])(
    'should keep its number while $name goes on before it turns back',
    async ({ before }) => {
      const result = await pressInScroll('{ArrowUp}', before, (scroller) => {
        // An event without a move comes first.
        scroller.dispatchEvent(new Event('scroll'));
        scrollBy(scroller, 45.5, 47, 45, 43);
      });

      expect(result).toStrictEqual({
        middle: { text: '43', offset: 0 },
        log: ['input 42', 'input 44', 'input 43', 'change 43'],
      });
    },
  );

  it('should keep its number when the page pauses before the older scroll turns back', async () => {
    const result = await pressInScroll(
      '{ArrowUp}',
      (scroller) => scrollBy(scroller, 42, 44),
      async (scroller) => {
        scrollBy(scroller, 45.5, 47);
        await pausePage(scroller, () => scrollBy(scroller, 45, 43));
      },
    );

    expect(result).toStrictEqual({
      middle: { text: '43', offset: 0 },
      log: ['input 42', 'input 44', 'input 43', 'change 43'],
    });
  });

  it.each([50, 50.25])(
    'should end on 50 after a scroll that goes on beyond its number and rests at %d',
    async (end) => {
      const result = await pressInScroll(
        '{ArrowDown}',
        (scroller) => scrollBy(scroller, 42, 44),
        (scroller) => scrollBy(scroller, 46.5, end),
      );

      expect(result).toStrictEqual({
        middle: { text: '50', offset: 0 },
        log: [
          'input 42',
          'input 44',
          'input 45',
          'change 45',
          'input 50',
          'change 50',
        ],
      });
    },
  );

  it.each([
    {
      name: 'that goes on after the older one turned round',
      before: [42, 44],
      key: '{ArrowUp}',
      after: [45.5, 47, 44, 41, 39],
      log: ['input 42', 'input 44', 'input 43', 'change 43'],
      numbers: [41, 39],
    },
    {
      name: 'that begins after a key at rest',
      before: [],
      key: '{ArrowDown}',
      after: [42, 44, 46],
      log: ['input 41', 'change 41'],
      numbers: [44, 46],
    },
  ])(
    'should follow a scroll at once $name',
    async ({ before, key, after, log, numbers }) => {
      const result = await pressInScroll(
        key,
        (scroller) => scrollBy(scroller, ...before),
        (scroller) => scrollBy(scroller, ...after),
      );

      expect(result.log).toStrictEqual([
        ...log,
        ...numbers.map((number) => `input ${number}`),
        `change ${numbers.at(-1)}`,
      ]);
    },
  );

  it('should go to its number when the browser drops the scroll to it', async () => {
    const result = await pressInScroll(
      '{ArrowUp}',
      (scroller) => {
        scrollBy(scroller, 42, 44);
        // The event of this move comes only after the key.
        scroller.scrollTo({ top: 44 * ROW + 20, behavior: 'instant' });
        vi.spyOn(scroller, 'scrollTo').mockImplementationOnce(() => {});
      },
      (scroller) => {
        scroller.dispatchEvent(new Event('scroll'));
      },
    );

    expect(result).toStrictEqual({
      middle: { text: '43', offset: 0 },
      log: ['input 42', 'input 44', 'input 43', 'change 43'],
    });
  });

  it('should follow a finger that stays down, at once', async () => {
    const result = await pressInScroll(
      '{ArrowDown}',
      (scroller) => {
        // The finger isn't lifted in this test.
        scroller.dispatchEvent(new Event('touchstart'));
        scrollBy(scroller, 42, 44);
      },
      (scroller) => scrollBy(scroller, 46, 48),
    );

    expect(result.log).toStrictEqual([
      'input 42',
      'input 44',
      'input 45',
      'change 45',
      'input 48',
    ]);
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
