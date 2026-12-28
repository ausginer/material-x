/**
 * `repo:RD-221` property 12: `mx-side-sheet`'s motion and its closing, S12 to
 * S15 and S18 of `.plan/side-sheets-1/side-sheets-plan.md`. The closing sheet
 * takes no press, so a row on what covers what reads the drawn pixels.
 */
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { afterEach, describe, expect, it, onTestFinished } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import '../../src/snackbar/snackbar.ts';
import { clickCentre, nextFrame, setReducedMotion } from '../browser.ts';
import {
  animations,
  boxOf,
  closingAt,
  createCover,
  createSheet,
  drawnAt,
  fillOf,
  finish,
  hasBox,
  open,
  pauseAt,
  square,
  start,
  VARIANTS,
  WIDTH,
  WINDOW,
  type Sheet,
} from './side-sheet.fixtures.ts';

const SPATIAL = 'expressive.default-spatial';
/** A time at which neither the sheet's motion nor the scrim's fade has ended. */
const PARTWAY = 50;

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
});

function duration(
  motion:
    | typeof SPATIAL
    | 'expressive.default-effects'
    | 'expressive.fast-effects',
): number {
  return Number.parseFloat(motionEffects[`${motion}.duration`]);
}

/** The running transitions' times, by the part and the property. */
function transitions(sheet: Sheet): Record<string, unknown> {
  return Object.fromEntries(
    animations(sheet).map((animation) => {
      const effect = animation.effect as KeyframeEffect;
      // Chromium names the physical property.
      const property = (animation as CSSTransition).transitionProperty.replace(
        /^width$/u,
        'inline-size',
      );

      return [
        `${effect.target === sheet.dialog ? 'dialog' : 'scrim'} ${property}`,
        effect.getTiming().duration,
      ];
    }),
  );
}

const isShown = ({ layer }: Sheet) => layer.matches(':popover-open');
const scrimOpacity = ({ layer }: Sheet) =>
  Number(getComputedStyle(layer, '::backdrop').opacity);
/** How far outside the window the modal sheet is drawn, in CSS pixels. */
const offset = (sheet: Sheet) => boxOf(sheet).right - WINDOW.width;
/** The part of the sheet that isn't drawn, from 0 to 1. */
const away = (sheet: Sheet, modal: boolean) =>
  modal ? offset(sheet) / WIDTH : 1 - boxOf(sheet).width / WIDTH;

/** The time at which the spring is the furthest past its end. */
const OVERSHOOT = duration(SPATIAL) * 0.65;
const TIMES = [0, 0.1, 0.25, 0.5, 0.65, 0.9].map(
  (part) => part * duration(SPATIAL),
);

describe('mx-side-sheet standard opening (S12)', () => {
  it.each([
    ['ltr', false],
    ['rtl', false],
    ['ltr', true],
  ] as const)(
    'should start where the body ends and end at the layout’s end in each frame, with its content at one width, %s, detached %s',
    async (dir, detached) => {
      const sheet = await createSheet({ dir, detached });
      const margin = detached ? 16 : 0;
      await open(sheet, false);
      const { width } = sheet.content.getBoundingClientRect();
      sheet.host.close();
      await finish(sheet);
      await expect.poll(() => hasBox(sheet)).toBe(false);
      sheet.host.show();

      for (const time of TIMES) {
        pauseAt(sheet, time);
        const box = boxOf(sheet);
        const body = sheet.body.getBoundingClientRect();
        const style = getComputedStyle(sheet.dialog);
        const inset = Number.parseFloat(style.marginLeft);
        const [gap, end] =
          dir === 'ltr'
            ? [box.left - body.right, WINDOW.width - box.right]
            : [body.left - box.right, box.left];

        expect(gap, `the space beside the body at ${time}`).toBeCloseTo(
          inset,
          1,
        );
        expect(end, `the space beside the edge at ${time}`).toBeCloseTo(
          inset,
          1,
        );
        expect(inset).toBeLessThanOrEqual(margin * 1.02);
        expect(sheet.content.getBoundingClientRect().width).toBe(width);
        expect(document.documentElement.scrollWidth).toBe(WINDOW.width);
      }

      expect(boxOf(sheet).width).toBeGreaterThan(WIDTH * 0.9);
    },
  );

  it('should never scroll the page sideways while a detached sheet closes', async () => {
    const sheet = await createSheet({ detached: true });
    await open(sheet, false);
    sheet.host.close();
    await closingAt(sheet, 0);
    const widths = TIMES.map((time) => {
      pauseAt(sheet, time);

      return [document.documentElement.scrollWidth, boxOf(sheet).width >= 0];
    });

    expect(widths).toEqual(TIMES.map(() => [WINDOW.width, true]));
  });

  it('should grow from no width on the spatial spring', async () => {
    const sheet = await createSheet();
    sheet.host.show();
    const [growth] = animations(sheet);
    const { easing } = new KeyframeEffect(null, null, {
      easing: motionEffects[SPATIAL],
    }).getTiming();

    expect([
      transitions(sheet),
      (growth!.effect as KeyframeEffect).getTiming().easing,
      boxOf(sheet).width,
    ]).toEqual([{ 'dialog inline-size': duration(SPATIAL) }, easing, 0]);
  });
});

/** A strip of the page at the edge of the window where the modal sheet is. */
function createStrip(dir: 'ltr' | 'rtl'): HTMLElement {
  const strip = document.createElement('div');
  strip.style.cssText = `position: fixed; inset-block: 300px auto; ${dir === 'ltr' ? 'right' : 'left'}: 0; inline-size: 2px; block-size: 20px;`;
  document.body.append(strip);

  return strip;
}

describe('mx-side-sheet modal opening (S12)', () => {
  it.each([
    ['ltr', false],
    ['ltr', true],
    ['rtl', false],
    ['rtl', true],
  ] as const)(
    'should slide in from beyond the window’s end on the spatial spring while the scrim fades in, %s, detached %s',
    async (dir, detached) => {
      const sheet = await createSheet({ dir, detached });
      sheet.host.showModal();
      const { left, right } = boxOf(sheet);

      expect([
        transitions(sheet),
        dir === 'ltr' ? left : right,
        scrimOpacity(sheet),
      ]).toEqual([
        {
          'dialog translate': duration(SPATIAL),
          'scrim opacity': duration('expressive.default-effects'),
        },
        dir === 'ltr' ? WINDOW.width : 0,
        0,
      ]);
    },
  );

  it.each(['ltr', 'rtl'] as const)(
    'should reach the window’s edge at the spring’s overshoot, %s',
    async (dir) => {
      const sheet = await createSheet({ dir, width: 400 });
      const strip = createStrip(dir);
      sheet.host.showModal();
      pauseAt(sheet, OVERSHOOT);
      const { left, right } = boxOf(sheet);

      // The box itself leaves the edge.
      expect(dir === 'ltr' ? WINDOW.width - right : left).toBeGreaterThan(2);
      expect(await drawnAt(strip)).toEqual(fillOf(sheet.dialog));
    },
  );

  // Playwright doesn't emulate forced colors in WebKit.
  it.skipIf(server.browser === 'webkit').each(['ltr', 'rtl'] as const)(
    'should reach the window’s edge at the spring’s overshoot in forced colors, %s',
    { tags: ['playwright'] },
    async (dir) => {
      await commands.emulateForcedColors(true);
      onTestFinished(async () => {
        await commands.emulateForcedColors(false);
      });
      const width = 400;
      const sheet = await createSheet({ dir, width });
      // The page's own fill is the sheet's in forced colors.
      sheet.body.style.background = 'CanvasText';
      const strip = createStrip(dir);
      sheet.host.showModal();
      pauseAt(sheet, OVERSHOOT);
      const { left, right } = boxOf(sheet);

      expect(await drawnAt(strip)).toEqual(fillOf(sheet.dialog));
      // The sheet is further from the edge than its width.
      expect(dir === 'ltr' ? WINDOW.width - left : right).toBeGreaterThan(
        width + 2,
      );
    },
  );
});

type Closing = readonly [
  way: string,
  modal: boolean,
  close: (sheet: Sheet) => Promise<void> | void,
];

const CLOSINGS: readonly Closing[] = [
  ['close() of a modal sheet', true, ({ host }) => host.close()],
  ['close() of a standard sheet', false, ({ host }) => host.close()],
  ['Escape', true, async () => await userEvent.keyboard('{Escape}')],
  [
    'a click on the scrim',
    true,
    async () => {
      await commands.pointerPress(300, 300);
      await commands.pointerRelease();
    },
  ],
];

describe('mx-side-sheet closing (S13)', () => {
  it.each(CLOSINGS)(
    'should be drawn between its places on %s, and then not at all',
    async (_way, modal, close) => {
      const sheet = await createSheet();
      const cover = createCover();
      await open(sheet, modal);
      await close(sheet);
      await closingAt(sheet, PARTWAY);
      const part = away(sheet, modal);

      expect([part > 0 && part < 1, sheet.host.open]).toEqual([true, false]);

      if (modal) {
        const scrim = scrimOpacity(sheet);

        expect(scrim > 0 && scrim < 1).toBe(true);
        expect(await drawnAt(cover)).toEqual(fillOf(sheet.dialog));
      }

      await finish(sheet);
      await expect.poll(() => hasBox(sheet)).toBe(false);
      expect([isShown(sheet), sheet.body.clientWidth]).toEqual([
        false,
        WINDOW.width,
      ]);
    },
  );

  it.each(VARIANTS)(
    'should take no press or focus while a %s sheet closes, and have fired close and returned focus',
    async (_variant, modal) => {
      const sheet = await createSheet();
      const cover = createCover();
      cover.style.zIndex = '-1';
      const targets: unknown[] = [];
      document.addEventListener(
        'click',
        ({ target }) => {
          targets.push(target);
        },
        { once: true },
      );
      await open(sheet, modal);
      sheet.host.close();
      await closingAt(sheet, PARTWAY);
      await expect.poll(() => sheet.events).toEqual(['close']);
      const returned = document.activeElement;
      sheet.first.focus();
      const focused = document.activeElement;
      await clickCentre(sheet.content);

      expect([
        returned,
        focused,
        targets.length,
        sheet.host.contains(targets[0] as Node),
        hasBox(sheet),
      ]).toEqual([sheet.opener, sheet.opener, 1, false, true]);
    },
  );
});

describe('mx-side-sheet interrupted closing (S14)', () => {
  describe.each(VARIANTS)('a %s sheet', (_variant, modal) => {
    it('should continue from its drawn place when the same method opens it again', async () => {
      const sheet = await createSheet();
      // Slow, so that a stalled frame changes little.
      sheet.host.style.setProperty('--_spatial-duration', '4000ms');
      sheet.host.style.setProperty('--_spatial-easing', 'linear');
      await open(sheet, modal);
      sheet.host.close();
      await expect
        .poll(() => away(sheet, modal), { timeout: 5000 })
        .toBeGreaterThan(0.2);
      const place = away(sheet, modal);
      start(sheet, modal);

      expect(Math.abs(away(sheet, modal) - place)).toBeLessThan(0.15);

      await finish(sheet);
      expect([sheet.host.open, away(sheet, modal)]).toEqual([true, 0]);
    });

    it('should open at once as the other variant', async () => {
      const sheet = await createSheet();
      await open(sheet, modal);
      sheet.host.close();
      await closingAt(sheet, PARTWAY);
      start(sheet, !modal);

      expect([
        sheet.host.open,
        sheet.dialog.matches(':modal'),
        away(sheet, !modal),
        sheet.body.clientWidth,
      ]).toEqual([true, !modal, 1, WINDOW.width]);

      await finish(sheet);
      expect(away(sheet, !modal)).toBe(0);
    });

    it('should be closed with no box once it is removed and connected again, and open as before', async () => {
      const sheet = await createSheet();
      await open(sheet, modal);
      sheet.host.close();
      await closingAt(sheet, PARTWAY);
      sheet.host.remove();
      sheet.row.append(sheet.host);
      const state = [sheet.host.open, hasBox(sheet)];
      await expect.poll(() => sheet.events.length).toBeGreaterThan(0);
      await nextFrame();
      const events = [...sheet.events];
      await open(sheet, modal);

      expect([state, events, sheet.host.open, away(sheet, modal)]).toEqual([
        [false, false],
        ['close'],
        true,
        0,
      ]);
    });
  });
});

describe('mx-side-sheet reduced motion (S15)', () => {
  it.each(VARIANTS)(
    'should take no time for a %s sheet’s size and slide, and keep the fade’s',
    { tags: ['playwright'] },
    async (_variant, modal) => {
      await setReducedMotion(true);
      const sheet = await createSheet({ detached: true });
      start(sheet, modal);
      const opening = [transitions(sheet), boxOf(sheet).right];
      await finish(sheet);
      sheet.host.close();
      const closing = transitions(sheet);
      await finish(sheet);
      await expect.poll(() => hasBox(sheet)).toBe(false);
      await setReducedMotion(false);

      expect([opening, closing]).toEqual([
        [
          modal
            ? { 'scrim opacity': duration('expressive.default-effects') }
            : {},
          WINDOW.width - 16,
        ],
        modal ? { 'scrim opacity': duration('expressive.fast-effects') } : {},
      ]);
    },
  );
});

const ABOVE = [0, 200, 0];

function show(kind: 'dialog' | 'popover'): HTMLElement {
  const element = document.createElement(kind === 'dialog' ? 'dialog' : 'div');
  element.style.cssText = square(`rgb(${ABOVE.join(' ')})`);
  document.body.append(element);

  if (element instanceof HTMLDialogElement) {
    element.showModal();
  } else {
    element.popover = 'manual';
    element.showPopover();
  }

  return element;
}

describe('mx-side-sheet order above the page (S18)', () => {
  it.each(['dialog', 'popover'] as const)(
    'should close under a %s that was opened over it',
    async (kind) => {
      const sheet = await createSheet();
      const cover = createCover();
      await open(sheet, true);
      show(kind);
      sheet.host.close();
      await closingAt(sheet, PARTWAY);

      expect(await drawnAt(cover)).toEqual(ABOVE);
    },
  );

  it('should close under an mx-snackbar that was opened over it', async () => {
    const sheet = await createSheet();
    const cover = createCover();
    const snackbar = document.createElement('mx-snackbar');
    snackbar.textContent = 'Filters saved';
    document.body.append(snackbar);
    await open(sheet, true);
    snackbar.show();
    const container = snackbar.shadowRoot!.querySelector<HTMLElement>('.host')!;

    for (const animation of snackbar.shadowRoot!.getAnimations()) {
      animation.finish();
    }

    // Over the sheet, at the window's end.
    snackbar.style.insetInline = 'auto 0';
    container.style.insetInline = 'auto 0';
    // A place inside both, after the snackbar's text.
    const { right, top, height } = container.getBoundingClientRect();
    cover.style.inset = `${top + height / 2 - 4}px auto auto ${right - 12}px`;
    cover.style.width = '8px';
    cover.style.height = '8px';
    sheet.host.close();
    await closingAt(sheet, PARTWAY);

    expect(right).toBeGreaterThan(boxOf(sheet).left + 12);
    expect(await drawnAt(cover)).toEqual(fillOf(container));
  });

  it('should close under a dialog that opens while it closes', async () => {
    const sheet = await createSheet();
    const cover = createCover();
    await open(sheet, true);
    sheet.host.close();
    await closingAt(sheet, PARTWAY);
    show('dialog');

    expect(await drawnAt(cover)).toEqual(ABOVE);
  });

  it('should cover what was opened over it when it opens again while it closes', async () => {
    const sheet = await createSheet();
    const cover = createCover();
    await open(sheet, true);
    show('popover');
    sheet.host.close();
    await closingAt(sheet, PARTWAY);
    await open(sheet, true);

    expect(await drawnAt(cover)).toEqual(fillOf(sheet.dialog));
  });
});
