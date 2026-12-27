/**
 * `repo:RD-197` property 12: `mx-bottom-sheet`'s motion and its closing, B14
 * and B16 to B18 of `.plan/bottom-sheets-1/bottom-sheets-plan.md`. The closing
 * sheet takes no press, so a row on what covers what reads the drawn pixels.
 */
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { afterEach, describe, expect, it } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import '../../src/snackbar/snackbar.ts';
import { clickCentre, nextFrame, setReducedMotion } from '../browser.ts';
import {
  animations,
  boxOf,
  closingAt,
  COLLAPSED,
  createCover,
  createSheet,
  drawnAt,
  EXPANDED,
  fillOf,
  finish,
  hasBox,
  open,
  square,
  VARIANTS,
  WINDOW,
  type Sheet,
} from './bottom-sheet.fixtures.ts';

const SPATIAL = 'expressive.default-spatial';
/** A time at which neither the slide nor the scrim's fade has ended. */
const PARTWAY = 50;
const X = WINDOW.width / 2;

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
        'max-height',
        'max-block-size',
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
/** How far below its open place the sheet is drawn, in CSS pixels. */
const offset = (sheet: Sheet) => boxOf(sheet).bottom - WINDOW.height;

describe('mx-bottom-sheet motion (B14)', () => {
  it('should slide in on the spatial spring, from below the window, while the scrim fades in', async () => {
    const sheet = await createSheet();
    sheet.host.showModal();

    expect([transitions(sheet), boxOf(sheet).top]).toEqual([
      {
        'dialog translate': duration(SPATIAL),
        'scrim opacity': duration('expressive.default-effects'),
      },
      WINDOW.height,
    ]);
  });

  it('should ease the slide as the spatial spring', async () => {
    const sheet = await createSheet();
    sheet.host.show();
    const [slide] = animations(sheet);
    const { easing } = new KeyframeEffect(null, null, {
      easing: motionEffects[SPATIAL],
    }).getTiming();

    expect((slide!.effect as KeyframeEffect).getTiming().easing).toBe(easing);
  });

  it('should move the top edge on the spatial spring at a change of height', async () => {
    const sheet = await createSheet();
    await open(sheet, false);
    sheet.host.expanded = true;

    expect(transitions(sheet)).toEqual({
      'dialog max-block-size': duration(SPATIAL),
    });
  });

  it(
    'should take no time under reduced motion, but for the scrim’s fade',
    { tags: ['playwright'] },
    async () => {
      await setReducedMotion(true);
      const sheet = await createSheet();
      sheet.host.showModal();
      const opening = [transitions(sheet), offset(sheet)];
      await finish(sheet);
      sheet.host.expanded = true;
      const change = [transitions(sheet), boxOf(sheet).height];
      sheet.host.close();
      const closing = [transitions(sheet), offset(sheet)];
      await setReducedMotion(false);

      expect([opening, change, closing]).toEqual([
        [{ 'scrim opacity': duration('expressive.default-effects') }, 0],
        [{}, EXPANDED],
        [
          { 'scrim opacity': duration('expressive.fast-effects') },
          expect.any(Number),
        ],
      ]);
      expect(closing[1]).toBeGreaterThanOrEqual(COLLAPSED);
    },
  );
});

type Closing = readonly [
  way: string,
  modal: boolean,
  close: (sheet: Sheet) => Promise<void> | void,
  height: number,
];

const CLOSINGS: readonly Closing[] = [
  ['close() of a modal sheet', true, ({ host }) => host.close(), EXPANDED],
  ['close() of a standard sheet', false, ({ host }) => host.close(), EXPANDED],
  ['Escape', true, async () => await userEvent.keyboard('{Escape}'), EXPANDED],
  [
    'a click on the scrim',
    true,
    async () => {
      await commands.pointerPress(X, 20);
      await commands.pointerRelease();
    },
    EXPANDED,
  ],
  [
    'a dismissing drag',
    true,
    async (sheet) => {
      const y = boxOf(sheet).top + 24;
      await commands.pointerPress(X, y);
      await commands.pointerMove(X, y + 550, 4);
      await commands.pointerRelease();
    },
    EXPANDED - 550,
  ],
];

describe('mx-bottom-sheet closing (B16)', () => {
  it.each(CLOSINGS)(
    'should be drawn between its places, at its height, above the page, on %s, and then not at all',
    async (_way, modal, close, height) => {
      const sheet = await createSheet();
      const cover = createCover();
      await open(sheet, modal, true);
      await close(sheet);
      await closingAt(sheet, PARTWAY);
      const moved = offset(sheet);
      const scrim = scrimOpacity(sheet);

      expect([boxOf(sheet).height, await drawnAt(cover)]).toEqual([
        height,
        fillOf(sheet.dialog),
      ]);
      expect(moved > 0 && moved < height).toBe(true);
      expect(modal ? scrim > 0 && scrim < 1 : scrim === 0).toBe(true);

      await finish(sheet);
      await expect.poll(() => isShown(sheet)).toBe(false);
      expect(hasBox(sheet)).toBe(false);
    },
  );

  it.each(VARIANTS)(
    'should take no press or focus while a %s sheet closes, and have fired close and returned focus',
    async (_variant, modal) => {
      const sheet = await createSheet();
      const cover = createCover();
      let clicks = 0;
      cover.addEventListener('click', () => {
        clicks += 1;
      });
      await open(sheet, modal);
      sheet.host.close();
      await closingAt(sheet, PARTWAY);
      await expect.poll(() => sheet.events).toEqual(['close']);
      const returned = document.activeElement;
      sheet.first.focus();
      sheet.handle.focus();
      const focused = document.activeElement;
      await clickCentre(cover);

      expect([returned, focused, clicks, isShown(sheet)]).toEqual([
        sheet.opener,
        sheet.opener,
        1,
        true,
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

describe('mx-bottom-sheet order above the page (B17)', () => {
  describe.each(VARIANTS)('a %s sheet', (_variant, modal) => {
    it.each(['dialog', 'popover'] as const)(
      'should close under a %s that was opened over it',
      async (kind) => {
        const sheet = await createSheet();
        const cover = createCover();
        await open(sheet, modal);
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
      snackbar.textContent = 'Link copied';
      document.body.append(snackbar);
      await open(sheet, modal);
      snackbar.show();
      const container = snackbar.shadowRoot!.querySelector('.host')!;

      for (const animation of snackbar.shadowRoot!.getAnimations()) {
        animation.finish();
      }

      // A place inside the snackbar, before its text.
      const { left, top, height } = container.getBoundingClientRect();
      cover.style.inset = `${top + height / 2 - 4}px auto auto ${left + 4}px`;
      cover.style.width = '8px';
      cover.style.height = '8px';
      sheet.host.close();
      await closingAt(sheet, PARTWAY);

      expect(await drawnAt(cover)).toEqual(fillOf(container));
    });

    it('should close under a dialog that opens while it closes', async () => {
      const sheet = await createSheet();
      const cover = createCover();
      await open(sheet, modal);
      sheet.host.close();
      await closingAt(sheet, PARTWAY);
      show('dialog');

      expect(await drawnAt(cover)).toEqual(ABOVE);
    });
  });
});

describe('mx-bottom-sheet interrupted closing (B18)', () => {
  describe.each(VARIANTS)('a %s sheet', (_variant, modal) => {
    it('should continue from its drawn place, over what was opened over it, when it opens again', async () => {
      const sheet = await createSheet();
      const cover = createCover();
      // Slow, so that a stalled frame changes little.
      sheet.host.style.setProperty('--_spatial-duration', '4000ms');
      sheet.host.style.setProperty('--_spatial-easing', 'linear');
      await open(sheet, modal);
      show('popover');
      sheet.host.close();
      await expect
        .poll(() => offset(sheet), { timeout: 5000 })
        .toBeGreaterThan(60);
      const place = offset(sheet);

      if (modal) {
        sheet.host.showModal();
      } else {
        sheet.host.show();
      }

      const again = offset(sheet);
      await finish(sheet);

      expect(Math.abs(again - place)).toBeLessThan(40);
      expect([offset(sheet), await drawnAt(cover)]).toEqual([
        0,
        fillOf(sheet.dialog),
      ]);
    });

    it('should open at once as the other variant', async () => {
      const sheet = await createSheet();
      await open(sheet, modal);
      sheet.host.close();
      await closingAt(sheet, PARTWAY);

      if (modal) {
        sheet.host.show();
      } else {
        sheet.host.showModal();
      }

      expect([
        sheet.host.open,
        sheet.dialog.matches(':modal'),
        boxOf(sheet).top,
      ]).toEqual([true, !modal, WINDOW.height]);
    });

    it('should be closed with no box once it is removed and connected again, and open as before', async () => {
      const sheet = await createSheet();
      await open(sheet, modal);
      sheet.host.close();
      await closingAt(sheet, PARTWAY);
      sheet.host.remove();
      document.body.append(sheet.host);
      const state = [sheet.host.open, hasBox(sheet)];
      await expect.poll(() => sheet.events.length).toBeGreaterThan(0);
      await nextFrame();
      const events = [...sheet.events];
      await open(sheet, modal);

      expect([state, events, sheet.host.open, offset(sheet)]).toEqual([
        [false, false],
        ['close'],
        true,
        0,
      ]);
    });
  });
});

describe.skipIf(!('moveBefore' in Element.prototype))(
  'mx-bottom-sheet moveBefore() (B18)',
  () => {
    function move(element: Element): void {
      const place = document.createElement('div');
      document.body.append(place);
      // Chromium draws the opening again in a parent that it hasn't styled yet.
      place.getBoundingClientRect();
      (
        place as unknown as { moveBefore: (node: Node, child: null) => void }
      ).moveBefore(element, null);
    }

    /** Whether the browser keeps a plain element's layer through the move. */
    function isKept(modal: boolean): boolean {
      const plain = document.createElement('div');
      const root = plain.attachShadow({ mode: 'open' });
      root.innerHTML = '<div popover="manual"><dialog></dialog></div>';
      const layer = root.querySelector<HTMLElement>('div')!;
      const dialog = root.querySelector('dialog')!;
      document.body.append(plain);
      layer.showPopover();

      if (modal) {
        dialog.showModal();
      } else {
        dialog.show();
      }

      move(plain);
      const kept = layer.matches(':popover-open');
      plain.remove();

      return kept;
    }

    it.each(VARIANTS)(
      'should keep a %s sheet as it is where the browser keeps its layer, and close it otherwise',
      async (_variant, modal) => {
        const kept = isKept(modal);
        const sheet = await createSheet();
        await open(sheet, modal, true);
        move(sheet.host);
        const state = [
          sheet.host.open,
          sheet.dialog.matches(':modal'),
          sheet.host.expanded,
          hasBox(sheet),
        ];
        await expect.poll(() => sheet.events).toEqual(kept ? [] : ['close']);
        await nextFrame();

        expect([state, sheet.events]).toEqual([
          [kept, kept && modal, kept, kept],
          kept ? [] : ['close'],
        ]);
      },
    );
  },
);
