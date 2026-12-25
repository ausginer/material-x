/**
 * `repo:RD-246`: `mx-search-view`'s motion. A docked view's header grows out of
 * its bar while its results unfold below it and the scrim fades in. A
 * full-screen view fades in while its header widens. Closing runs the motion
 * back, where the engine transitions `overlay`, and leaves at once where it
 * doesn't.
 */
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import {
  afterEach,
  describe,
  expect,
  it,
  onTestFinished,
  vi,
  type Mock,
} from 'vitest';
import { commands, page, server, userEvent } from 'vitest/browser';
import {
  capture,
  nextFrame,
  nextPaint,
  resolveComputed,
  setReducedMotion,
  settleAnimations,
  srgb,
} from '../browser.ts';
import { createView, type View } from './search.fixtures.ts';

const SPATIAL = 'expressive.fast-spatial' as const;
const ENTER = 'expressive.default-effects' as const;
const EXIT = 'expressive.fast-effects' as const;

type Motion = typeof SPATIAL | typeof ENTER | typeof EXIT;

/**
 * Whether the engine transitions `overlay`, which keeps a closing dialog in
 * the top layer until its exit ends.
 */
const TRANSITIONS_OVERLAY = CSS.supports('overlay', 'auto');

const LAYOUTS = [
  ['docked', 'docked'],
  ['full-screen', undefined],
] as const;

type Running = Readonly<{
  target: string;
  name: string;
  duration: unknown;
  easing?: unknown;
}>;

type Box = readonly [left: number, top: number, width: number, height: number];

function duration(motion: Motion): number {
  return Number.parseFloat(motionEffects[`${motion}.duration`]);
}

/** The running animation of `name` on `target`, on `motion`. */
function on(target: string, name: string, motion: Motion): Running {
  return {
    target,
    name,
    duration: duration(motion),
    // As the engine's animations serialize it: WebKit's rounds the stops of a
    // `linear()`, and its computed style doesn't.
    easing: new KeyframeEffect(null, null, {
      easing: motionEffects[motion],
    }).getTiming().easing,
  };
}

function sorted(running: readonly Running[]): readonly Running[] {
  return running.toSorted((a, b) =>
    `${a.target} ${a.name}`.localeCompare(`${b.target} ${b.name}`),
  );
}

/**
 * The running transitions and animations of the shadow tree. A discrete
 * property's easing has no effect, so it isn't read. WebKit gives the
 * backdrop's effect the pseudo-element `""`.
 */
function runningIn({
  view,
  dialog,
  header,
  results,
}: View): readonly Running[] {
  const names = new Map<Element, string>([
    [dialog, 'dialog'],
    [header, 'header'],
    [results, 'results'],
  ]);

  return sorted(
    view.shadowRoot!.getAnimations().map((animation) => {
      const effect = animation.effect as KeyframeEffect;
      const { target, pseudoElement } = effect;
      const { duration: time, easing: whole } = effect.getTiming();
      // A transition's easing is its effect's, and an animation's is its
      // keyframes'.
      const [name, easing] =
        animation instanceof CSSTransition
          ? [animation.transitionProperty, whole]
          : [
              `@${(animation as CSSAnimation).animationName}`,
              effect.getKeyframes()[0]!.easing,
            ];

      return {
        target:
          pseudoElement == null
            ? (names.get(target!) ?? 'other')
            : pseudoElement || '::backdrop',
        name,
        duration: time,
        ...(name !== 'display' && name !== 'overlay' && { easing }),
      };
    }),
  );
}

/** Stops each animation of the shadow tree at `time`, in milliseconds. */
function holdAt({ view }: View, time: number): void {
  for (const animation of view.shadowRoot!.getAnimations()) {
    animation.pause();
    animation.currentTime = time;
  }
}

function boxOf(element: Element): Box {
  const { left, top, width, height } = element.getBoundingClientRect();
  return [left, top, width, height];
}

/** The horizontal distances from the dialog's edges to the header's. */
function insetOf({ dialog, header }: View): readonly [number, number] {
  const outer = dialog.getBoundingClientRect();
  const inner = header.getBoundingClientRect();
  return [inner.left - outer.left, outer.right - inner.right];
}

/** The part of the results' height that their clip cuts off, in percent. */
function cutOf({ results }: View): number {
  return Number.parseFloat(
    /[\d.]+(?=%)/u.exec(getComputedStyle(results).clipPath)?.[0] ?? '0',
  );
}

async function openSettled(view: View): Promise<void> {
  view.opener.focus();
  view.view.showModal();
  await nextPaint();
  await settleAnimations(view.view);
}

/** The dialog's boxes in the frames from `close()` until it isn't drawn. */
async function boxesWhileClosing(
  { view, dialog }: View,
  act: () => Promise<void> | void = () => {},
): Promise<Box[]> {
  view.close();
  const boxes: Box[] = [boxOf(dialog)];
  await act();

  while (dialog.checkVisibility()) {
    boxes.push(boxOf(dialog));
    // oxlint-disable-next-line no-await-in-loop -- one read per frame
    await nextFrame();
  }

  return boxes;
}

/** Makes the page taller than the window. */
function growPage(): void {
  const content = document.createElement('div');
  content.style.blockSize = '4000px';
  document.body.append(content);
}

afterEach(async () => {
  document.documentElement.style.removeProperty('zoom');
  scrollTo(0, 0);
  await page.viewport(1280, 720);
});

describe('mx-search-view header’s growth', () => {
  it.each(['ltr', 'rtl'] as const)(
    'should start a docked header in its bar’s box and end it as wide as the view, %s',
    async (dir) => {
      for (const anchorWidth of [500, 712, 720]) {
        // oxlint-disable-next-line no-await-in-loop -- one view at a time
        const view = await createView({ layout: 'docked', anchorWidth, dir });
        view.view.showModal();
        const start = boxOf(view.header);
        // oxlint-disable-next-line no-await-in-loop
        await settleAnimations(view.view);

        expect({ start, inset: insetOf(view) }).toEqual({
          start: boxOf(view.opener),
          inset: [0, 0],
        });
        view.view.close();
        view.view.parentElement!.remove();
      }
    },
  );

  it('should start a docked header 12px inside the view on each side with a bar of 200px', async () => {
    const view = await createView({ layout: 'docked', anchorWidth: 200 });
    view.view.showModal();

    expect(insetOf(view)).toEqual([12, 12]);
  });

  it.each(['root', 'view'] as const)(
    'should start a docked header in its bar’s box with a CSS zoom on the %s',
    async (zoomed) => {
      const view = await createView({
        layout: 'docked',
        anchorWidth: zoomed === 'root' ? 500 : 750,
      });
      (zoomed === 'root' ? document.documentElement : view.view).style.zoom =
        '1.5';
      view.view.showModal();
      const start = boxOf(view.header);
      const bar = boxOf(view.opener);

      expect(start[0]).toBeCloseTo(bar[0], 1);
      expect(start[1]).toBeCloseTo(bar[1], 1);
      expect(start[2]).toBeCloseTo(bar[2], 1);
    },
  );

  it('should widen a full-screen header from the bar’s margins to the view’s', async () => {
    const view = await createView();
    view.view.showModal();
    const start = insetOf(view);
    await settleAnimations(view.view);

    expect([start, insetOf(view)]).toEqual([
      [24, 24],
      [12, 12],
    ]);
  });
});

describe('mx-search-view entry', () => {
  it('should grow a docked header, unfold and fade the results in and fade the scrim in, and animate nothing else', async () => {
    const view = await createView({ layout: 'docked', results: 3 });
    view.view.showModal();

    expect(runningIn(view)).toEqual(
      sorted([
        on('header', '@header-widen', SPATIAL),
        on('results', '@results-unfold', SPATIAL),
        on('results', '@fade-in', ENTER),
        on('::backdrop', TRANSITIONS_OVERLAY ? 'opacity' : '@fade-in', ENTER),
      ]),
    );
  });

  it('should fade the scrim in once', async () => {
    const view = await createView({ layout: 'docked', results: 3 });
    const fades = new Set<Animation>();
    view.view.showModal();
    const start = performance.now();

    // Three times as long as the fade, which has ended by then.
    while (performance.now() - start < 3 * duration(ENTER)) {
      for (const animation of view.view.shadowRoot!.getAnimations()) {
        if ((animation.effect as KeyframeEffect).target === view.dialog) {
          fades.add(animation);
        }
      }

      // oxlint-disable-next-line no-await-in-loop -- one read per frame
      await nextFrame();
    }

    expect(fades.size).toBe(1);
  });

  it.runIf(TRANSITIONS_OVERLAY)(
    'should turn the scrim’s fade back from where it is when the view closes during it',
    async () => {
      const view = await createView({ layout: 'docked', results: 3 });
      const read = () =>
        Number(getComputedStyle(view.dialog, '::backdrop').opacity);
      view.view.showModal();
      holdAt(view, 50);
      const opened = read();
      view.view.close();
      const closed = read();

      expect(opened > 0 && opened < 1).toBe(true);
      expect(closed).toBeCloseTo(opened, 1);
    },
  );

  it('should fade a full-screen view in and widen its header, and animate nothing else', async () => {
    const view = await createView({ results: 3 });
    view.view.showModal();

    expect(runningIn(view)).toEqual(
      sorted([
        on('header', '@header-widen', SPATIAL),
        on('dialog', 'opacity', ENTER),
      ]),
    );
  });

  it('should draw a docked header opaque and none of its results in the first frame', async () => {
    const view = await createView({ layout: 'docked', results: 3 });
    view.view.showModal();
    holdAt(view, 0);
    const results = getComputedStyle(view.results);

    expect({
      header: getComputedStyle(view.header).opacity,
      dialog: getComputedStyle(view.dialog).opacity,
      results: results.opacity,
      isCut: results.clipPath.includes('100%'),
    }).toEqual({ header: '1', dialog: '1', results: '0', isCut: true });
  });

  it('should cut a part of the docked results off in the middle of the motion', async () => {
    const view = await createView({ layout: 'docked', results: 3 });
    view.view.showModal();
    holdAt(view, 40);

    expect(cutOf(view)).toBeGreaterThan(0);
    expect(cutOf(view)).toBeLessThan(100);
  });

  it('should keep the results’ content in place', async () => {
    const view = await createView({ layout: 'docked', results: 3 });
    view.view.showModal();
    const first = boxOf(view.list!);
    await settleAnimations(view.view);

    expect(first).toEqual(boxOf(view.list!));
  });
});

describe.runIf(TRANSITIONS_OVERLAY)('mx-search-view exit', () => {
  const presence = ['display', 'overlay'].map((name) => ({
    target: 'dialog',
    name,
    duration: duration(EXIT),
  }));

  it.each([
    [
      'docked',
      'docked',
      [
        on('results', '@results-fold', SPATIAL),
        on('results', 'opacity', EXIT),
        on('::backdrop', 'opacity', EXIT),
      ],
    ],
    ['full-screen', undefined, [on('dialog', 'opacity', EXIT)]],
  ] as const)(
    'should run the motion of a %s view back, and animate nothing else but its presence',
    async (_, layout, running) => {
      const view = await createView({ layout, results: 3 });
      await openSettled(view);
      view.view.close();

      expect([view.dialog.checkVisibility(), runningIn(view)]).toEqual([
        true,
        sorted([
          on('header', '@header-narrow', SPATIAL),
          ...presence,
          ...running,
        ]),
      ]);
    },
  );

  it('should cut a part of the docked results off in the middle of the motion', async () => {
    const view = await createView({ layout: 'docked', results: 3 });
    await openSettled(view);
    view.view.close();
    holdAt(view, 40);

    expect(cutOf(view)).toBeGreaterThan(0);
    expect(cutOf(view)).toBeLessThan(100);
  });

  it.each(LAYOUTS)(
    'should not draw a %s view after the exit’s time',
    async (_, layout) => {
      const view = await createView({ layout, results: 3 });
      await openSettled(view);
      view.view.close();
      // The end of the exit removes the box, which cancels what still runs.
      await Promise.allSettled(
        view.dialog
          .getAnimations()
          .map(async (animation) => await animation.finished),
      );
      await nextFrame();

      expect(view.dialog.checkVisibility()).toBe(false);
    },
  );
});

describe.skipIf(TRANSITIONS_OVERLAY)(
  'mx-search-view closing without a transition of overlay',
  () => {
    it.each(LAYOUTS)('should leave a %s view at once', async (_, layout) => {
      const view = await createView({ layout, results: 3 });
      await openSettled(view);
      view.view.close();

      expect([view.dialog.checkVisibility(), runningIn(view)]).toEqual([
        false,
        [],
      ]);
    });
  },
);

// Of the three engines, only Firefox focuses a scrolling area that holds
// nothing focusable.
describe.runIf(server.browser === 'firefox')(
  'mx-search-view after the motion',
  () => {
    /** An area taller than any box of the row, with nothing focusable in it. */
    function createMessage(): HTMLElement {
      const message = document.createElement('div');
      message.style.blockSize = '900px';
      message.textContent = 'No results';
      return message;
    }

    /**
     * How many pixels to the left of `area`, at its middle, change when Tab
     * focuses it: the width of its focus ring there.
     */
    async function ringWidth(area: HTMLElement): Promise<number> {
      const before = await capture(document.body);
      await userEvent.keyboard('{Tab}');
      const after = await capture(document.body);
      const body = document.body.getBoundingClientRect();
      const { left, top, height } = area.getBoundingClientRect();
      const scale = after.width / body.width;
      const edge = Math.round((left - body.left) * scale);
      const row =
        Math.round((top - body.top + height / 2) * scale) * after.width;
      let width = 0;

      for (let x = edge - Math.round(10 * scale); x < edge; x += 1) {
        const index = (row + x) * 4;
        const isChanged = [0, 1, 2].some(
          (channel) =>
            before.data[index + channel] !== after.data[index + channel],
        );
        width += Number(isChanged);
      }

      return width;
    }

    it('should draw the focus ring of docked results as wide as that of a scrolling element of the page', async () => {
      const { style } = document.body;
      const { cssText } = style;
      onTestFinished(() => {
        style.cssText = cssText;
      });
      // On gray, the ring's blue and its white both show.
      style.background = 'gray';
      style.minBlockSize = '600px';
      const view = await createView({ layout: 'docked' });
      const area = document.createElement('div');
      area.style.cssText =
        'overflow: auto; margin: 40px; block-size: 200px; border-radius: 12px; background: white;';
      area.append(createMessage());
      view.opener.after(area);
      view.opener.focus();
      const expected = await ringWidth(area);
      area.remove();
      view.view.append(createMessage());
      await openSettled(view);
      const actual = await ringWidth(view.results);

      expect(expected).toBeGreaterThan(1);
      expect([actual, view.results.matches(':focus-visible')]).toEqual([
        expected,
        true,
      ]);
    });
  },
);

describe('mx-search-view place during the entry', () => {
  it('should have its place and size as showModal() returns', async () => {
    const view = await createView({ layout: 'docked', results: 3 });
    view.view.showModal();
    const first = boxOf(view.dialog);
    await nextPaint();
    await settleAnimations(view.view);

    expect(first).toEqual(boxOf(view.dialog));
  });
});

describe.runIf(TRANSITIONS_OVERLAY).each(LAYOUTS)(
  'mx-search-view place while it closes, %s',
  (_, layout) => {
    /** Expects at least two boxes, each of them `open`. */
    function expectKept(boxes: readonly Box[], open: Box): void {
      expect(boxes.length).toBeGreaterThan(1);
      expect(boxes).toEqual(boxes.map(() => open));
    }

    it('should keep its box when the page has scrolled and scrolls again', async () => {
      const view = await createView({ layout, results: 3 });
      growPage();
      await openSettled(view);
      const open = boxOf(view.dialog);
      scrollTo(0, 300);
      await nextPaint();

      expectKept(await boxesWhileClosing(view, () => scrollTo(0, 600)), open);
    });

    // The smaller window has no room for the view where it is.
    it('should keep its box when the window’s size changes', async () => {
      const view = await createView({ layout, results: 30 });
      view.opener.style.marginBlockStart = '300px';
      await openSettled(view);
      const open = boxOf(view.dialog);
      view.view.close();
      holdAt(view, 40);
      await page.viewport(600, 400);
      await nextPaint();
      const closing = boxOf(view.dialog);

      expect([innerWidth, closing]).toEqual([600, open]);
    });

    it('should keep its box when it closes in the task that opened it', async () => {
      const view = await createView({ layout, results: 3 });
      growPage();
      view.opener.focus();
      view.view.showModal();
      const open = boxOf(view.dialog);

      expectKept(await boxesWhileClosing(view), open);
    });

    it('should keep its header’s start when the window’s size changes', async () => {
      const view = await createView({ layout, results: 3, anchorWidth: 712 });
      await openSettled(view);
      view.view.close();
      // Near the exit's end the header is at its start.
      holdAt(view, duration(EXIT) - 1);
      const before = boxOf(view.header);
      dispatchEvent(new Event('resize'));
      await nextPaint();

      expect(boxOf(view.header)).toEqual(before);
    });

    it('should keep its box when it opened hidden and shows', async () => {
      const view = await createView({ layout, results: 3 });
      view.view.hidden = true;
      view.view.showModal();
      await nextPaint();
      view.view.hidden = false;
      await nextPaint();
      const open = boxOf(view.dialog);

      expectKept(await boxesWhileClosing(view), open);
    });
  },
);

describe.each(LAYOUTS)(
  'mx-search-view while the motion runs, %s',
  (_, layout) => {
    it('should focus the field as showModal() returns', async () => {
      const view = await createView({ layout });
      view.view.showModal();

      expect([
        runningIn(view).length > 0,
        view.view.shadowRoot!.activeElement,
      ]).toEqual([true, view.field]);
    });

    it('should let a click under the closing view reach the page, with the focus back and close fired once', async () => {
      const view = await createView({ layout, results: 3 });
      const button = document.createElement('button');
      button.style.cssText =
        'position: fixed; left: calc(50% - 50px); top: 180px; inline-size: 100px; block-size: 40px;';
      view.opener.after(button);
      const click: Mock<EventListener> = vi.fn();
      button.addEventListener('click', click);
      const close: Mock<EventListener> = vi.fn();
      view.view.addEventListener('close', close);
      await openSettled(view);
      view.view.close();
      const focused = document.activeElement;
      // Holds the closing view for the click's round trip.
      holdAt(view, 20);
      onTestFinished(async () => {
        await commands.pointerRelease().catch(() => {});
      });
      await commands.pointerPress(innerWidth / 2, 200);
      await commands.pointerRelease();
      await nextFrame();

      expect({
        drawn: view.dialog.checkVisibility(),
        focused,
        clicks: click.mock.calls.length,
        closes: close.mock.calls.length,
      }).toEqual({
        drawn: TRANSITIONS_OVERLAY,
        focused: view.opener,
        clicks: 1,
        closes: 1,
      });
    });
  },
);

describe(
  'mx-search-view under reduced motion',
  { tags: ['playwright'] },
  () => {
    it('should have the header and the results in place from the first frame, while the results fade in', async () => {
      await setReducedMotion(true);
      const view = await createView({ layout: 'docked', results: 3 });
      view.view.showModal();
      holdAt(view, 0);
      const { opacity, clipPath } = getComputedStyle(view.results);

      expect({
        inset: insetOf(view),
        opacity,
        isCut: clipPath.includes('100%'),
      }).toEqual({ inset: [0, 0], opacity: '0', isCut: false });
    });

    it.runIf(TRANSITIONS_OVERLAY)(
      'should keep the header and the results in place while the results fade out',
      async () => {
        await setReducedMotion(true);
        const view = await createView({ layout: 'docked', results: 3 });
        await openSettled(view);
        view.view.close();
        holdAt(view, duration(EXIT) / 4);
        const { opacity, clipPath } = getComputedStyle(view.results);

        expect({
          inset: insetOf(view),
          isFading: Number(opacity) > 0 && Number(opacity) < 1,
          isCut: clipPath.includes('100%'),
        }).toEqual({ inset: [0, 0], isFading: true, isCut: false });
      },
    );
  },
);

// Playwright emulates forced colors in Chromium and Firefox, not WebKit.
describe.skipIf(server.browser === 'webkit')(
  'mx-search-view motion in forced colors',
  { tags: ['playwright'] },
  () => {
    /** How many pixels of the results' left edge are painted `CanvasText`. */
    async function edgePixels({ dialog, results }: View): Promise<number> {
      const image = await capture(dialog);
      const outer = dialog.getBoundingClientRect();
      const { top, height } = results.getBoundingClientRect();
      const scale = image.width / outer.width;
      const edge = srgb(resolveComputed('color', 'CanvasText')).slice(0, 3);
      let count = 0;

      // The rows between the edge's rounded corners.
      for (
        let y = Math.ceil((top - outer.top + 16) * scale);
        y < Math.floor((top - outer.top + height - 16) * scale);
        y += 1
      ) {
        const index = y * image.width * 4;
        const pixel = [...image.data.slice(index, index + 3)];

        if (pixel.every((channel, i) => channel === edge[i])) {
          count += 1;
        }
      }

      return count;
    }

    it('should paint the docked results’ edge after the entry and not in its first frame', async () => {
      await commands.emulateForcedColors(true);
      onTestFinished(async () => {
        await commands.emulateForcedColors(false);
      });
      const view = await createView({ layout: 'docked', results: 3 });
      view.view.showModal();
      holdAt(view, 0);
      const first = await edgePixels(view);
      await settleAnimations(view.view);

      expect([first, (await edgePixels(view)) > 0]).toEqual([0, true]);
    });

    it.runIf(TRANSITIONS_OVERLAY)(
      'should move the docked results’ edge as the results in both directions',
      async () => {
        await commands.emulateForcedColors(true);
        onTestFinished(async () => {
          await commands.emulateForcedColors(false);
        });
        const view = await createView({ layout: 'docked', results: 3 });
        const read = (pseudo?: string) => {
          const { opacity, clipPath } = getComputedStyle(
            pseudo ? view.dialog : view.results,
            pseudo,
          );
          return [opacity, clipPath];
        };
        view.view.showModal();
        holdAt(view, 60);
        const entry = [read(), read('::after')];
        await settleAnimations(view.view);
        view.view.close();
        holdAt(view, 60);

        expect([entry[1], read('::after')]).toEqual([entry[0], read()]);
      },
    );
  },
);
