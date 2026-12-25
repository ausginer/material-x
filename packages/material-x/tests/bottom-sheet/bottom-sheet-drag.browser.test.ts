/**
 * `repo:RD-197` property 10: the drag of `mx-bottom-sheet`'s handle, B12 of
 * `.plan/bottom-sheets-1/bottom-sheets-plan.md`. The window is 412px by 800px,
 * where a long sheet is 400px tall collapsed and 728px expanded.
 */
import { afterEach, describe, expect, it } from 'vitest';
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

/** Moves the held pointer from `from` by `distance`, 4px in each frame. */
async function moveSlowly(from: number, distance: number): Promise<void> {
  const steps = Math.abs(distance) / 4;

  for (let step = 1; step <= steps; step += 1) {
    // oxlint-disable-next-line no-await-in-loop -- one move in each frame
    await commands.pointerMove(X, from + (distance * step) / steps, 1);
    // oxlint-disable-next-line no-await-in-loop -- one move in each frame
    await nextFrame();
  }
}

/** Drags the handle by `distance`, slowly or in two moves, and releases it. */
async function drag(
  sheet: Sheet,
  distance: number,
  speed: 'slow' | 'fast',
): Promise<void> {
  const y = await press(sheet);

  if (speed === 'slow') {
    await moveSlowly(y, distance);
  } else {
    await commands.pointerMove(X, y + distance, 2);
  }

  await commands.pointerRelease();
  await nextFrame();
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
