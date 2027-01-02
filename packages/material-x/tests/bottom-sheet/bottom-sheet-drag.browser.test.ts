/**
 * `repo:RD-197` property 10: the drag of `mx-bottom-sheet`'s handle, B12 of
 * `.plan/bottom-sheets-1/bottom-sheets-plan.md`. The window is 412px by 800px,
 * where a long sheet is 400px tall collapsed and 728px expanded.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import { nextFrame } from '../browser.ts';
import {
  animations,
  boxOf,
  COLLAPSED,
  createSheet,
  EXPANDED,
  finish,
  open,
  WINDOW,
  type Sheet,
} from './bottom-sheet.fixtures.ts';

const X = WINDOW.width / 2;

/** The time between two moves, in milliseconds. */
const MOVE_TIME = 16;

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
  scrollTo(0, 0);
});

/** Presses the handle's center, and gives the press's y. */
async function press({ handle }: Sheet): Promise<number> {
  const { top, height } = handle.getBoundingClientRect();
  const y = top + height / 2;
  await commands.pointerPress(X, y);

  return y;
}

/** `count` moves that travel `distance` together. */
function moves(count: number, distance: number): readonly number[] {
  return Array.from({ length: count }, () => distance / count);
}

/** The distance of a move at `speed`, in px/ms, in the time of one move. */
function at(speed: number): number {
  return speed * MOVE_TIME;
}

/**
 * Moves the held pointer from `from` by each of `distances`, and releases it.
 * The events' own times are fixed, because the driver's vary with the machine's
 * load: the first move comes after a rest, the others `moveTime` apart, and the
 * release right after the last.
 */
async function moveAndRelease(
  from: number,
  distances: readonly number[],
  moveTime = MOVE_TIME,
): Promise<void> {
  const timeStamp = vi.spyOn(Event.prototype, 'timeStamp', 'get');
  let time = performance.now() + 200;
  let y = from;

  try {
    for (const distance of distances) {
      time += moveTime;
      y += distance;
      timeStamp.mockReturnValue(time);
      // oxlint-disable-next-line no-await-in-loop -- one move at a time
      await commands.pointerMove(X, y, 1);
    }

    timeStamp.mockReturnValue(time + moveTime / 2);
    await commands.pointerRelease();
  } finally {
    timeStamp.mockRestore();
  }

  await nextFrame();
}

/** Drags the handle by `distance`, slowly or in two moves, and releases it. */
async function drag(
  sheet: Sheet,
  distance: number,
  speed: 'slow' | 'fast',
): Promise<void> {
  await moveAndRelease(
    await press(sheet),
    moves(speed === 'slow' ? Math.ceil(Math.abs(distance) / 4) : 2, distance),
  );
}

/**
 * Follows the next press on the handle, and gives what interrupts it as the
 * platform does. No driver interrupts a mouse.
 */
function interruption({ handle }: Sheet): () => void {
  let press: PointerEvent;
  handle.addEventListener('pointerdown', (event) => {
    press = event;
  });

  return () => {
    handle.dispatchEvent(
      new PointerEvent('pointercancel', {
        bubbles: true,
        composed: true,
        pointerId: press.pointerId,
        pointerType: press.pointerType,
        isPrimary: true,
      }),
    );
  };
}

/** What the sheet is once a release has settled. */
async function settled(sheet: Sheet): Promise<unknown> {
  await finish(sheet);
  await nextFrame();

  return [
    sheet.host.open ? boxOf(sheet).height : 'closed',
    sheet.host.expanded,
    sheet.events,
  ];
}

describe('mx-bottom-sheet drag (B12)', () => {
  it('should follow a drag that starts over the content, in the sheet’s top 48px (repo:RD-290)', async () => {
    const sheet = await createSheet();
    await open(sheet, true);
    const { top } = boxOf(sheet);
    await commands.pointerPress(X, top + 47);
    await commands.pointerMove(X, top - 53, 4);

    expect(boxOf(sheet).top).toBe(top - 100);
  });

  it('should move the sheet’s top edge with the pointer, with no transition, and keep the page in place', async () => {
    const tall = document.createElement('div');
    tall.style.blockSize = '3000px';
    const sheet = await createSheet();
    document.body.append(tall);
    scrollTo(0, 300);
    await open(sheet, false);
    const y = await press(sheet);
    await commands.pointerMove(X, y - 100, 4);
    const up = boxOf(sheet).top;
    const running = animations(sheet).length;
    await commands.pointerMove(X, y + 60, 4);

    expect([up, running, boxOf(sheet).top, scrollY]).toEqual([
      WINDOW.height - COLLAPSED - 100,
      0,
      WINDOW.height - COLLAPSED + 60,
      300,
    ]);
  });

  it('should draw the move that starts the drag', async () => {
    const sheet = await createSheet();
    await open(sheet, false);
    const y = await press(sheet);
    await commands.pointerMove(X, y - 40, 1);

    expect(boxOf(sheet).height).toBe(COLLAPSED + 40);
  });

  it.each([
    ['along', 0, 6],
    ['across', 6, 0],
  ])(
    'should toggle once on a press that travels 6px %s',
    async (_direction, x, y) => {
      const sheet = await createSheet();
      await open(sheet, true);
      const start = await press(sheet);
      await commands.pointerMove(X + x, start + y, 1);
      await commands.pointerRelease();

      expect(await settled(sheet)).toEqual([EXPANDED, true, ['change']]);
    },
  );

  it.each([
    ['collapsed', false, COLLAPSED],
    ['expanded', true, EXPANDED],
  ])(
    'should change nothing on a press of the %s sheet that travels 10px sideways',
    async (_height, expanded, height) => {
      const sheet = await createSheet();
      await open(sheet, true, expanded);
      const y = await press(sheet);
      await commands.pointerMove(X + 10, y, 1);
      await commands.pointerRelease();

      expect(await settled(sheet)).toEqual([height, expanded, []]);
    },
  );

  const CLOSED = ['closed', false, ['cancel', 'close']];

  it.each<
    readonly [
      from: string,
      distance: number,
      speed: 'slow' | 'fast',
      expected: unknown,
    ]
  >([
    ['collapsed', 150, 'slow', [COLLAPSED, false, []]],
    ['collapsed', 190, 'slow', [COLLAPSED, false, []]],
    ['collapsed', 220, 'slow', CLOSED],
    ['collapsed', 80, 'fast', CLOSED],
    ['collapsed', -100, 'slow', [COLLAPSED, false, []]],
    ['collapsed', -200, 'slow', [EXPANDED, true, ['change']]],
    ['collapsed', -80, 'fast', [EXPANDED, true, ['change']]],
    ['expanded', 150, 'slow', [EXPANDED, true, []]],
    ['expanded', 200, 'slow', [COLLAPSED, false, ['change']]],
    ['expanded', 150, 'fast', [COLLAPSED, false, ['change']]],
    ['expanded', 420, 'fast', CLOSED],
  ])(
    'should settle a modal sheet that is %s and moves by %dpx, %s, by the release',
    async (from, distance, speed, expected) => {
      const sheet = await createSheet();
      await open(sheet, true, from === 'expanded');
      await drag(sheet, distance, speed);

      expect(await settled(sheet)).toEqual(expected);
    },
  );

  describe('on a flick', () => {
    const SLOW_DRAG = moves(20, 20 * at(0.1));

    it.each<
      readonly [flick: string, distances: readonly number[], expected: unknown]
    >([
      [
        'two moves up at 0.8px/ms',
        moves(2, -2 * at(0.8)),
        [EXPANDED, true, ['change']],
      ],
      ['two moves down at 0.8px/ms', moves(2, 2 * at(0.8)), CLOSED],
      [
        'four moves up at 0.6px/ms after a slow drag',
        [...SLOW_DRAG, ...moves(4, -4 * at(0.6))],
        [EXPANDED, true, ['change']],
      ],
      [
        'four moves down at 0.6px/ms after a slow drag',
        [...SLOW_DRAG, ...moves(4, 4 * at(0.6))],
        CLOSED,
      ],
      [
        'four moves of 16px up and a last one of 2px',
        [...moves(4, -64), -2],
        [EXPANDED, true, ['change']],
      ],
      [
        'four moves of 16px down and a last one of 2px',
        [...moves(4, 64), 2],
        CLOSED,
      ],
      [
        'ten moves of 3.2px up and a last one of 12px',
        [...moves(10, -32), -12],
        [COLLAPSED, false, []],
      ],
      [
        'ten moves of 3.2px down and a last one of 12px',
        [...moves(10, 32), 12],
        [COLLAPSED, false, []],
      ],
      [
        'eight moves up at 0.4px/ms',
        moves(8, -8 * at(0.4)),
        [COLLAPSED, false, []],
      ],
      [
        'eight moves down at 0.4px/ms',
        moves(8, 8 * at(0.4)),
        [COLLAPSED, false, []],
      ],
    ])(
      'should settle a collapsed modal sheet by the speed of %s',
      async (_flick, distances, expected) => {
        const sheet = await createSheet();
        await open(sheet, true);
        await moveAndRelease(await press(sheet), distances);

        expect(await settled(sheet)).toEqual(expected);
      },
    );

    // The place of each release is nearest to the collapsed height.
    it.each<
      readonly [flick: string, distances: readonly number[], expected: unknown]
    >([
      ['40px up', moves(4, -160), [EXPANDED, true, ['change']]],
      ['40px down', moves(4, 160), CLOSED],
      ['24px up', moves(4, -96), [COLLAPSED, false, []]],
      ['24px down', moves(4, 96), [COLLAPSED, false, []]],
    ])(
      'should settle a collapsed modal sheet by the speed of four moves of %s, 60ms apart',
      async (_flick, distances, expected) => {
        const sheet = await createSheet();
        await open(sheet, true);
        await moveAndRelease(await press(sheet), distances, 60);

        expect(await settled(sheet)).toEqual(expected);
      },
    );
  });

  it('should give a drag of one move no speed', async () => {
    const sheet = await createSheet();
    await open(sheet, true, true);
    await moveAndRelease(await press(sheet), [100]);

    expect(await settled(sheet)).toEqual([EXPANDED, true, []]);
  });

  it('should expand a modal sheet thrown back up from below half its collapsed height, with no cancel', async () => {
    const sheet = await createSheet();
    await open(sheet, true);
    const y = await press(sheet);
    await commands.pointerMove(X, y + 300, 4);
    await moveAndRelease(y + 300, moves(2, -80));

    expect(await settled(sheet)).toEqual([EXPANDED, true, ['change']]);
  });

  it('should keep a modal sheet of one height open when it is thrown back up from below half of it', async () => {
    const sheet = await createSheet({ blockSize: 100 });
    await open(sheet, true);
    const { height } = boxOf(sheet);
    const y = await press(sheet);
    await commands.pointerMove(X, y + 140, 4);
    await moveAndRelease(y + 140, moves(2, -40));

    expect(await settled(sheet)).toEqual([height, false, []]);
  });

  it.each([
    ['up by 200px', -200, [EXPANDED, true, ['change']]],
    ['down by 300px', 300, [COLLAPSED, false, []]],
  ])(
    'should settle a collapsed modal sheet at the nearer height when its drag %s is interrupted',
    async (_drag, distance, expected) => {
      const sheet = await createSheet();
      await open(sheet, true);
      const interrupt = interruption(sheet);
      const y = await press(sheet);
      await commands.pointerMove(X, y + distance, 4);
      interrupt();

      expect(await settled(sheet)).toEqual(expected);
    },
  );

  it('should change nothing at the release of a sheet hidden during the drag', async () => {
    const sheet = await createSheet();
    await open(sheet, true);
    const y = await press(sheet);
    await commands.pointerMove(X, y - 200, 4);
    sheet.host.hidden = true;
    await commands.pointerRelease();
    await nextFrame();
    sheet.host.hidden = false;

    expect(await settled(sheet)).toEqual([COLLAPSED, false, []]);
  });

  it('should change nothing at the interruption of a hidden sheet’s drag', async () => {
    const sheet = await createSheet();
    await open(sheet, true, true);
    const interrupt = interruption(sheet);
    const y = await press(sheet);
    await commands.pointerMove(X, y + 300, 4);
    sheet.host.hidden = true;
    interrupt();
    sheet.host.hidden = false;

    expect(await settled(sheet)).toEqual([EXPANDED, true, []]);
  });

  it('should have no speed when the pointer rests before its release', async () => {
    const sheet = await createSheet();
    await open(sheet, true);
    const y = await press(sheet);
    await commands.pointerMove(X, y + 80, 2);
    // The rest is the property: no speed 100ms after the last move.
    await new Promise((resolve) => {
      setTimeout(resolve, 150);
    });
    await commands.pointerRelease();

    expect(await settled(sheet)).toEqual([COLLAPSED, false, []]);
  });

  it('should settle collapsed on a closing release when the page prevents cancel', async () => {
    const sheet = await createSheet();
    sheet.host.addEventListener('cancel', (event) => event.preventDefault());
    await open(sheet, true, true);
    await drag(sheet, 550, 'fast');

    expect(await settled(sheet)).toEqual([
      COLLAPSED,
      false,
      ['cancel', 'change'],
    ]);
  });

  it.each([
    ['slow', 220],
    ['fast', 80],
  ] as const)(
    'should settle a standard sheet collapsed, and open, on a %s closing release',
    async (speed, distance) => {
      const sheet = await createSheet();
      await open(sheet, false);
      await drag(sheet, distance, speed);

      expect(await settled(sheet)).toEqual([COLLAPSED, false, []]);
    },
  );

  it('should keep a sheet of one height as it was', async () => {
    const sheet = await createSheet({ blockSize: 100 });
    await open(sheet, true);
    const { height } = boxOf(sheet);
    await drag(sheet, -80, 'fast');

    expect(await settled(sheet)).toEqual([height, false, []]);
  });

  it.each([
    ['collapsed', false, COLLAPSED],
    ['expanded', true, EXPANDED],
  ])(
    'should return a modal sheet that is %s to its height on Escape, and fire nothing',
    async (_height, expanded, height) => {
      const sheet = await createSheet();
      await open(sheet, true, expanded);
      const y = await press(sheet);
      await commands.pointerMove(X, y + 250, 2);
      await userEvent.keyboard('{Escape}');
      await commands.pointerRelease();

      expect(await settled(sheet)).toEqual([height, expanded, []]);
    },
  );

  it('should close a modal sheet on Escape during a press, and not toggle it at the release', async () => {
    const sheet = await createSheet();
    await open(sheet, true);
    await press(sheet);
    await userEvent.keyboard('{Escape}');
    await commands.pointerRelease();

    expect(await settled(sheet)).toEqual(CLOSED);
  });

  it('should not move the sheet on a drag of its content', async () => {
    const sheet = await createSheet();
    await open(sheet, true);
    await commands.pointerPress(X, WINDOW.height - 100);
    await commands.pointerMove(X, WINDOW.height - 300, 4);
    const during = boxOf(sheet).height;
    await commands.pointerRelease();

    expect([during, await settled(sheet)]).toEqual([
      COLLAPSED,
      [COLLAPSED, false, []],
    ]);
  });
});

describe('mx-bottom-sheet closing during a drag (B12)', () => {
  it('should keep the height that the drag drew, and end the drag, on close()', async () => {
    const sheet = await createSheet();
    await open(sheet, true, true);
    const y = await press(sheet);
    await commands.pointerMove(X, y + 100, 4);
    sheet.host.close();
    const closed = sheet.host.expanded;
    await expect.poll(() => sheet.dialog.inert).toBe(true);
    const running = animations(sheet);

    for (const animation of running) {
      animation.pause();
      animation.currentTime = 50;
    }

    const { height } = boxOf(sheet);
    await commands.pointerMove(X, y + 200, 4);
    const later = boxOf(sheet).height;
    await commands.pointerRelease();

    expect([closed, height, later, sheet.dialog.className]).toEqual([
      false,
      EXPANDED - 100,
      EXPANDED - 100,
      'host',
    ]);
    expect(await settled(sheet)).toEqual(['closed', false, ['close']]);
  });

  it('should end the drag of a sheet that closes and opens in one task', async () => {
    const sheet = await createSheet();
    await open(sheet, true);
    const y = await press(sheet);
    await commands.pointerMove(X, y - 100, 4);
    sheet.host.close();
    sheet.host.showModal();
    await commands.pointerMove(X, y - 200, 4);
    await commands.pointerRelease();

    expect(await settled(sheet)).toEqual([COLLAPSED, false, ['close']]);
  });

  it('should fire nothing at the release after a removal of the sheet', async () => {
    const sheet = await createSheet();
    await open(sheet, true, true);
    const y = await press(sheet);
    await commands.pointerMove(X, y + 100, 4);
    sheet.host.remove();
    await commands.pointerMove(X, y + 200, 4);
    await commands.pointerRelease();
    await expect.poll(() => sheet.events.length).toBeGreaterThan(0);
    await nextFrame();

    expect([sheet.host.expanded, sheet.events]).toEqual([false, ['close']]);
  });
});

// Only Chromium's driver gives a touch that the browser can pan with.
describe.runIf(server.browser === 'chromium')(
  'mx-bottom-sheet drag by touch (B12)',
  { tags: ['playwright'] },
  () => {
    // Before the drag: Chromium clicks nothing on a tap right after a fling.
    it('should toggle once on a tap', async () => {
      const sheet = await createSheet();
      await open(sheet, true);
      const { top } = sheet.handle.getBoundingClientRect();
      await commands.touch('touchStart', [X, top + 24]);
      await commands.touch('touchEnd');
      await expect.poll(() => sheet.events).toEqual(['change']);

      expect(await settled(sheet)).toEqual([EXPANDED, true, ['change']]);
    });

    it('should move the sheet and keep the page in place', async () => {
      const tall = document.createElement('div');
      tall.style.blockSize = '3000px';
      const sheet = await createSheet();
      document.body.append(tall);
      scrollTo(0, 300);
      await open(sheet, false);
      const { top } = sheet.handle.getBoundingClientRect();
      await commands.touch('touchStart', [X, top + 24]);

      for (let step = 1; step <= 25; step += 1) {
        // oxlint-disable-next-line no-await-in-loop -- one move at a time
        await commands.touch('touchMove', [X, top + 24 - step * 8]);
      }

      // The browser gives the last move with the next frame.
      await expect.poll(() => boxOf(sheet).height).toBe(COLLAPSED + 200);
      await commands.touch('touchEnd');

      expect(scrollY).toBe(300);
      expect(await settled(sheet)).toEqual([EXPANDED, true, ['change']]);
    });
  },
);
