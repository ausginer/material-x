import { afterEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { nextPaint } from '../browser.ts';
import {
  createResults,
  createView,
  part,
  type View,
} from './search.fixtures.ts';

/** The least height of a docked view (`search-view.spec.browser.test.ts`). */
const MIN_HEIGHT = 240;
const SCROLLED = 1500;
const DIRECTIONS = ['ltr', 'rtl'] as const;

type PlacedOptions = Readonly<{
  /** The anchor's place in the page, as CSS declarations. */
  anchor: string;
  anchorWidth?: number;
  dir?: 'ltr' | 'rtl';
  results?: number;
  /** The page's scroll position before the view opens. */
  scroll?: number;
}>;

/** A closed view in a page taller than the window, scrolled to `scroll`. */
async function createPlaced({
  anchor,
  anchorWidth = 400,
  dir = 'ltr',
  results = 3,
  scroll = 0,
}: PlacedOptions): Promise<View> {
  document.documentElement.dir = dir;
  const view = await createView({ layout: 'docked', results, anchorWidth });
  view.opener.style.cssText = `margin: 0; position: absolute; ${anchor}`;
  const content = document.createElement('div');
  content.style.blockSize = '4000px';
  document.body.append(content);
  scrollTo(0, scroll);
  await nextPaint();
  return view;
}

/** Opens the view by the page's shortcut, from where the user is. */
async function openByKey({ view }: View): Promise<void> {
  document.addEventListener(
    'keydown',
    (event) => {
      event.preventDefault();
      view.showModal();
    },
    { once: true },
  );
  await userEvent.keyboard('k');
  await nextPaint();
}

async function openPlaced(options: PlacedOptions): Promise<View> {
  const view = await createPlaced(options);
  await openByKey(view);
  return view;
}

async function openFullScreen(options: PlacedOptions): Promise<View> {
  const view = await createPlaced(options);
  view.view.removeAttribute('layout');
  await openByKey(view);
  return view;
}

function boxOf(element: Element): Readonly<Record<string, number>> {
  const { left, top, right, bottom } = element.getBoundingClientRect();
  return { left, top, right, bottom };
}

/**
 * How far each edge of the dialog is past the window's, and 0 where it isn't.
 * An engine gives a box's edge in its own layout unit, at most 1/60px, so a
 * smaller excess is rounding.
 */
function pastWindow({ dialog }: View): Readonly<Record<string, number>> {
  const { left, top, right, bottom } = dialog.getBoundingClientRect();
  const past = (excess: number) => (excess > 1 / 60 ? excess : 0);
  return {
    left: past(-left),
    top: past(-top),
    right: past(right - innerWidth),
    bottom: past(bottom - innerHeight),
  };
}

const WHOLE = { left: 0, top: 0, right: 0, bottom: 0 };

function centreOf(element: Element): number {
  const { left, width } = element.getBoundingClientRect();
  return left + width / 2;
}

afterEach(async () => {
  document.documentElement.removeAttribute('dir');
  document.documentElement.style.removeProperty('zoom');
  scrollTo(0, 0);
  await page.viewport(1280, 720);
});

describe.each(DIRECTIONS)('mx-search-view docked in the window, %s', (dir) => {
  it.each([
    [
      'scrolled out above',
      { anchor: 'top: 16px; left: 400px', scroll: SCROLLED },
    ],
    ['below the window', { anchor: 'top: 2500px; left: 400px' }],
    [
      '8px from the left',
      { anchor: 'top: 100px; left: 8px', anchorWidth: 300 },
    ],
    [
      '8px from the right',
      { anchor: 'top: 100px; right: 8px', anchorWidth: 300 },
    ],
    [
      'in the middle, under 30 results',
      { anchor: 'top: 360px; left: 400px', results: 30 },
    ],
    ['at the bottom', { anchor: 'bottom: 8px; left: 400px' }],
  ] as const)('should be whole with the anchor %s', async (_, options) => {
    const view = await openPlaced({ ...options, dir });

    expect(pastWindow(view)).toEqual(WHOLE);
  });

  it.each(['left', 'right'] as const)(
    'should move a view wider than its anchor no further than the window’s %s edge',
    async (side) => {
      const { dialog } = await openPlaced({
        anchor: `top: 100px; ${side}: 8px`,
        anchorWidth: 300,
        dir,
      });

      expect(boxOf(dialog)[side]).toBe(side === 'left' ? 0 : innerWidth);
    },
  );

  it('should cover the top of an anchor in the window of a scrolled page, centred on it', async () => {
    const { dialog, opener } = await openPlaced({
      anchor: `top: ${SCROLLED + 100}px; left: 400px`,
      dir,
      scroll: SCROLLED,
    });

    expect([boxOf(dialog)['top'], centreOf(dialog)]).toEqual([
      100,
      centreOf(opener),
    ]);
  });

  it('should move a view with an anchor at the bottom no further than the window’s bottom', async () => {
    const { dialog } = await openPlaced({
      anchor: 'bottom: 8px; left: 400px',
      dir,
    });

    expect(boxOf(dialog)).toMatchObject({
      top: innerHeight - MIN_HEIGHT,
      bottom: innerHeight,
    });
  });
});

describe('mx-search-view docked with changing results', () => {
  async function openAndFill(count: number): Promise<View> {
    const view = await openPlaced({
      anchor: 'top: 360px; left: 400px',
      results: 1,
    });
    view.list!.remove();
    view.view.append(createResults(count));
    await nextPaint();
    return view;
  }

  it.each([0, 30])(
    'should stay on the anchor’s top with %i results',
    async (count) => {
      const { dialog, opener } = await openAndFill(count);

      expect(boxOf(dialog)['top']).toBe(boxOf(opener)['top']);
    },
  );

  it.each([0, 30])(
    'should be whole in the window with %i results',
    async (count) => {
      expect(pastWindow(await openAndFill(count))).toEqual(WHOLE);
    },
  );
});

describe('mx-search-view docked while the page scrolls', () => {
  it('should stay in place when the page scrolls its anchor out of the window', async () => {
    const { dialog } = await openPlaced({ anchor: 'top: 100px; left: 400px' });
    const before = boxOf(dialog);
    scrollTo(0, SCROLLED);
    await nextPaint();

    expect([scrollY, boxOf(dialog)]).toEqual([SCROLLED, before]);
  });

  it('should stay in place when the page opens it again while it is open', async () => {
    const { view, dialog } = await openPlaced({
      anchor: 'top: 100px; left: 400px',
    });
    const before = boxOf(dialog);
    scrollTo(0, 50);
    await nextPaint();
    view.showModal();
    await nextPaint();

    expect(boxOf(dialog)).toEqual(before);
  });

  it('should leave the page’s scroll position when it opens', async () => {
    await openPlaced({ anchor: 'top: 16px; left: 400px', scroll: SCROLLED });

    expect(scrollY).toBe(SCROLLED);
  });

  it('should leave the page’s scroll position when it closes', async () => {
    const { view } = await openPlaced({
      anchor: 'top: 16px; left: 400px',
      scroll: SCROLLED,
    });
    view.close();
    await nextPaint();

    expect(scrollY).toBe(SCROLLED);
  });
});

describe('mx-search-view docked again while it is open', () => {
  it('should centre the header on its anchor after the window narrows', async () => {
    const { header, opener } = await openPlaced({
      anchor: 'top: 100px; left: calc(50% - 200px)',
    });
    await page.viewport(900, 720);
    await nextPaint();

    expect(centreOf(header)).toBe(centreOf(opener));
  });

  it('should be whole in the window when layout docks a full-screen view', async () => {
    const view = await openFullScreen({
      anchor: 'top: 16px; left: 400px',
      scroll: SCROLLED,
    });
    view.view.setAttribute('layout', 'docked');
    await nextPaint();

    expect(pastWindow(view)).toEqual(WHOLE);
  });

  it('should stay in place while the page scrolls after layout docks it', async () => {
    const view = await openFullScreen({ anchor: 'top: 100px; left: 400px' });
    view.view.setAttribute('layout', 'docked');
    await nextPaint();
    const before = boxOf(view.dialog);
    scrollTo(0, 50);
    await nextPaint();

    expect(boxOf(view.dialog)).toEqual(before);
  });

  it('should cover the anchor’s new place when the window narrows after the page scrolled', async () => {
    const { header, opener } = await openPlaced({
      anchor: 'top: 400px; left: calc(50% - 200px)',
    });
    scrollTo(0, 250);
    await nextPaint();
    await page.viewport(900, 720);
    await nextPaint();

    expect([boxOf(header)['top'], centreOf(header)]).toEqual([
      150,
      centreOf(opener),
    ]);
  });

  it('should cover the anchor’s new place when layout docks it after the page scrolled', async () => {
    const { view, header, opener } = await openFullScreen({
      anchor: 'top: 400px; left: 400px',
    });
    scrollTo(0, 250);
    await nextPaint();
    view.setAttribute('layout', 'docked');
    await nextPaint();

    expect([boxOf(header)['top'], centreOf(header)]).toEqual([
      150,
      centreOf(opener),
    ]);
  });

  // The row reads the header before any frame, because the view reads its place
  // again in the next two, and those reads are right in every engine. With an
  // `.anchor` that keeps its box between reads, the row fails in Chromium and
  // Firefox, and passes in WebKit: the change of `layout` invalidates the
  // element's styles, and WebKit then takes the anchor's new place for the box
  // that it has kept.
  it('should cover the anchor’s new place at once when layout docks it again in the task that scrolled the page', async () => {
    const { view, header, opener } = await openPlaced({
      anchor: 'top: 400px; left: 400px',
    });
    scrollTo(0, 250);
    view.removeAttribute('layout');
    view.setAttribute('layout', 'docked');

    expect([boxOf(header)['top'], centreOf(header)]).toEqual([
      150,
      centreOf(opener),
    ]);
  });

  it('should cover the anchor’s new place as showModal() returns when it opens again after the page scrolled', async () => {
    const { view, header, opener } = await openPlaced({
      anchor: 'top: 400px; left: 400px',
    });
    view.close();
    scrollTo(0, 250);
    await nextPaint();
    view.showModal();

    expect([boxOf(header)['top'], centreOf(header)]).toEqual([
      150,
      centreOf(opener),
    ]);
  });

  it('should take its place at a resize after it shows, when it opened hidden', async () => {
    const view = await createPlaced({
      anchor: 'top: 16px; left: calc(50% - 200px)',
      scroll: SCROLLED,
    });
    view.view.hidden = true;
    await openByKey(view);
    view.view.hidden = false;
    await page.viewport(900, 720);
    await nextPaint();

    expect([pastWindow(view), centreOf(view.header)]).toEqual([
      WHOLE,
      centreOf(view.opener),
    ]);
  });

  it('should keep the place that it had when it opens again hidden', async () => {
    const view = await openPlaced({ anchor: 'top: 100px; left: 400px' });
    const before = boxOf(view.dialog);
    view.view.close();
    view.view.hidden = true;
    await openByKey(view);
    view.view.hidden = false;
    await nextPaint();

    expect(boxOf(view.dialog)).toEqual(before);
  });

  it('should not read its place in the next frames when the page removes it in the task that opened it', async () => {
    const view = await createPlaced({ anchor: 'top: 100px; left: 400px' });
    const read = vi.spyOn(part(view.view, '.anchor'), 'showPopover');
    view.view.showModal();
    view.view.remove();
    read.mockClear();
    await nextPaint();

    expect(read).not.toHaveBeenCalled();
  });

  // A read of a removed view ends at the dialog's visibility, before it reaches
  // `.anchor`, so the row watches that call.
  it('should start no read at a resize after the page removes it', async () => {
    const { view, dialog } = await openPlaced({
      anchor: 'top: 100px; left: 400px',
    });
    view.remove();
    const visibility = vi.spyOn(dialog, 'checkVisibility');
    dispatchEvent(new Event('resize'));
    await nextPaint();

    expect(visibility).not.toHaveBeenCalled();
  });
});

describe('mx-search-view docked on an anchor that the page moves in the same change', () => {
  const ANCHOR = 'top: 100px; left: 400px';

  function move({ opener }: View): void {
    opener.style.top = '200px';
    opener.style.left = '100px';
  }

  async function expectOnAnchor({ header, opener }: View): Promise<void> {
    await nextPaint();

    expect([boxOf(header)['top'], centreOf(header)]).toEqual([
      200,
      centreOf(opener),
    ]);
  }

  it('should cover the place that a later resize listener of the page gives it', async () => {
    const view = await openPlaced({ anchor: ANCHOR });
    addEventListener('resize', () => move(view), { once: true });
    dispatchEvent(new Event('resize'));

    await expectOnAnchor(view);
  });

  it('should cover the place that a frame callback of the page’s resize listener gives it', async () => {
    const view = await openPlaced({ anchor: ANCHOR });
    addEventListener(
      'resize',
      () => {
        requestAnimationFrame(() => move(view));
      },
      { once: true },
    );
    dispatchEvent(new Event('resize'));

    await expectOnAnchor(view);
  });

  it('should cover the place that the page gives it right after showModal()', async () => {
    const view = await createPlaced({ anchor: ANCHOR });
    view.view.showModal();
    move(view);

    await expectOnAnchor(view);
  });

  it('should cover the place that the page gives it right after layout docks an open view', async () => {
    const view = await openFullScreen({ anchor: ANCHOR });
    view.view.setAttribute('layout', 'docked');
    move(view);

    await expectOnAnchor(view);
  });
});

describe('mx-search-view docked under the page’s effects on its dialog', () => {
  const ANCHOR = 'top: 100px; left: 400px';

  /** Opens the view with the page's `declarations` on the part `impl`. */
  async function openStyled(declarations: string, rules = ''): Promise<View> {
    const view = await createPlaced({ anchor: ANCHOR });
    const style = document.createElement('style');
    style.textContent = `mx-search-view::part(impl) { ${declarations} } ${rules}`;
    document.body.append(style);
    await openByKey(view);
    return view;
  }

  it.each([
    ['moves', 'translateY(-40px)'],
    ['scales', 'scale(0.8)'],
  ])(
    'should cover the anchor’s top, centred on it, after an opening animation that %s it has ended',
    async (_, transform) => {
      // The view's reads run in the animation's first frames, so the animation
      // is long and the row ends it.
      const { dialog, header, opener } = await openStyled(
        'animation: search-view-in 60s linear;',
        `@keyframes search-view-in { from { transform: ${transform}; } }`,
      );
      const animations = dialog.getAnimations();
      animations.forEach((animation) => animation.finish());
      await nextPaint();

      expect([
        animations.length,
        boxOf(header)['top'],
        centreOf(header),
      ]).toEqual([1, 100, centreOf(opener)]);
    },
  );

  it('should cover the anchor’s top, centred on it, with a filter', async () => {
    const { header, opener } = await openStyled(
      'filter: drop-shadow(0 2px 4px black);',
    );

    expect([boxOf(header)['top'], centreOf(header)]).toEqual([
      100,
      centreOf(opener),
    ]);
  });

  it('should cover the anchor’s new place after a resize with a filter', async () => {
    const { header, opener } = await openStyled(
      'filter: drop-shadow(0 2px 4px black);',
    );
    opener.style.top = '200px';
    opener.style.left = '100px';
    dispatchEvent(new Event('resize'));
    await nextPaint();

    expect([boxOf(header)['top'], centreOf(header)]).toEqual([
      200,
      centreOf(opener),
    ]);
  });
});

describe('mx-search-view docked while a popover of the page opens or closes', () => {
  /** An `auto` popover of the page with a button in it, closed. */
  function createPopover(parent: Element): HTMLElement {
    const popover = document.createElement('div');
    popover.popover = 'auto';
    popover.append(document.createElement('button'));
    parent.append(popover);
    return popover;
  }

  /**
   * A view that was closed in a page that then scrolled, so that the place of
   * its last opening isn't its anchor's.
   */
  async function createClosed(): Promise<View> {
    const view = await openPlaced({ anchor: 'top: 400px; left: 400px' });
    view.view.close();
    scrollTo(0, 250);
    await nextPaint();
    return view;
  }

  /** Runs `act` in the `beforetoggle` listener of a popover that opens. */
  function actAsPopoverOpens(popover: HTMLElement, act: () => void): void {
    popover.addEventListener('beforetoggle', act, { once: true });
    popover.showPopover();
  }

  function placeOf({ header }: View): readonly number[] {
    return [boxOf(header)['top']!, centreOf(header)];
  }

  // An error of `showModal()` ends the listener, and the row then has no place.
  it('should cover the anchor’s new place as showModal() returns in a beforetoggle listener', async () => {
    const view = await createClosed();
    let place: readonly number[] = [];
    actAsPopoverOpens(createPopover(document.body), () => {
      view.view.showModal();
      place = placeOf(view);
    });

    expect(place).toEqual([150, centreOf(view.opener)]);
  });

  it('should cover the anchor’s new place as showModal() returns at the focus that Escape returns', async () => {
    const view = await createClosed();
    const popover = createPopover(document.body);
    view.opener.focus({ preventScroll: true });
    popover.showPopover();
    popover.querySelector('button')!.focus({ preventScroll: true });
    await nextPaint();
    let place: readonly number[] = [];
    view.opener.addEventListener(
      'focus',
      () => {
        view.view.showModal();
        place = placeOf(view);
      },
      { once: true },
    );
    await userEvent.keyboard('{Escape}');

    expect(place).toEqual([150, centreOf(view.opener)]);
  });

  it('should cover the anchor’s new place at once, with no error, when layout docks it again in a beforetoggle listener', async () => {
    const view = await openPlaced({ anchor: 'top: 400px; left: 400px' });
    scrollTo(0, 250);
    await nextPaint();
    const onError = vi.fn<() => void>();
    addEventListener('error', onError, { once: true });
    let place: readonly number[] = [];
    actAsPopoverOpens(createPopover(view.view), () => {
      view.view.removeAttribute('layout');
      view.view.setAttribute('layout', 'docked');
      place = placeOf(view);
    });
    removeEventListener('error', onError);

    expect([onError.mock.calls.length, place]).toEqual([
      0,
      [150, centreOf(view.opener)],
    ]);
  });

  it('should cover the place that the page gives its anchor right after showModal() in a beforetoggle listener', async () => {
    const view = await createClosed();
    actAsPopoverOpens(createPopover(document.body), () => {
      view.view.showModal();
      view.opener.style.top = '500px';
    });
    await nextPaint();

    expect(placeOf(view)).toEqual([250, centreOf(view.opener)]);
  });

  it('should cover the anchor’s new place by the second frame with a filter, when it opens in a beforetoggle listener', async () => {
    const view = await createClosed();
    const style = document.createElement('style');
    style.textContent =
      'mx-search-view::part(impl) { filter: drop-shadow(0 2px 4px black); }';
    document.body.append(style);
    actAsPopoverOpens(createPopover(document.body), () => {
      view.view.showModal();
    });
    await nextPaint();

    expect(placeOf(view)).toEqual([150, centreOf(view.opener)]);
  });

  it('should leave an auto popover in it open at a resize', async () => {
    const { view } = await openPlaced({ anchor: 'top: 100px; left: 400px' });
    const popover = createPopover(view);
    popover.showPopover();
    dispatchEvent(new Event('resize'));
    await nextPaint();

    expect(popover.matches(':popover-open')).toBe(true);
  });
});

describe('mx-search-view docked in a modal dialog that the page opens later', () => {
  /** A closed modal dialog of the page that holds the view and its bar. */
  async function createSurface(): Promise<[View, HTMLDialogElement]> {
    const view = await createPlaced({ anchor: 'top: 100px; left: 200px' });
    const surface = document.createElement('dialog');
    surface.style.cssText =
      'margin: 0; padding: 0; border: 0; inset: 50px auto auto 100px; inline-size: 900px; block-size: 600px;';
    document.body.append(surface);
    surface.append(view.view.parentElement!);
    return [view, surface];
  }

  function placeOf({ header }: View): readonly number[] {
    return [boxOf(header)['top']!, centreOf(header)];
  }

  it('should cover the anchor’s top, centred on it', async () => {
    const [view, surface] = await createSurface();
    surface.showModal();
    await openByKey(view);

    expect(placeOf(view)).toEqual([150, centreOf(view.opener)]);
  });

  // The view shows an element of its own as a popover to read its place. One
  // that stays shown after a read is in the top layer when the dialog opens
  // again, and is then no longer in the dialog's place.
  it('should cover the anchor’s top, centred on it, when the dialog opens again', async () => {
    const [view, surface] = await createSurface();
    surface.showModal();
    await openByKey(view);
    view.view.close();
    surface.close();
    await nextPaint();
    surface.showModal();
    await openByKey(view);

    expect(placeOf(view)).toEqual([150, centreOf(view.opener)]);
  });
});

describe('mx-search-view docked under a CSS zoom', () => {
  /** Opens the view with a `zoom` on the root element or on the view alone. */
  async function openZoomed(
    zoomed: 'root' | 'view',
    zoom: string,
    options: PlacedOptions,
  ): Promise<View> {
    const view = await createPlaced(options);
    const target = zoomed === 'root' ? document.documentElement : view.view;
    target.style.setProperty('zoom', zoom);
    await nextPaint();
    await openByKey(view);
    return view;
  }

  it.each(['root', 'view'] as const)(
    'should cover the anchor’s top, centred on it, with a zoom on the %s',
    async (zoomed) => {
      const { header, opener } = await openZoomed(zoomed, '1.5', {
        anchor: 'top: 100px; left: 200px',
      });

      expect(boxOf(header)['top']).toBeCloseTo(boxOf(opener)['top']!, 1);
      expect(centreOf(header)).toBeCloseTo(centreOf(opener), 1);
    },
  );

  it('should move a view with an anchor at the bottom no further than the window’s bottom', async () => {
    const { dialog } = await openZoomed('root', '0.5', {
      anchor: 'bottom: 8px; left: 400px',
    });

    expect(boxOf(dialog)['bottom']).toBeCloseTo(innerHeight, 1);
  });

  it('should be two thirds of the window tall with 30 results', async () => {
    const { dialog } = await openZoomed('root', '1.5', {
      anchor: 'top: 8px; left: 200px',
      results: 30,
    });

    expect(dialog.getBoundingClientRect().height).toBeCloseTo(
      (innerHeight * 2) / 3,
      1,
    );
  });

  // The anchor's top is 300px from the window's. The room below it is less than
  // two thirds of the window and more than the view's least height, so the room
  // alone sets the view's height.
  it('should end at the window’s bottom with 30 results and an anchor low in the window', async () => {
    const { dialog } = await openZoomed('root', '1.5', {
      anchor: 'top: 200px; left: 200px',
      results: 30,
    });

    expect(boxOf(dialog)['bottom']).toBeCloseTo(innerHeight, 1);
  });
});
