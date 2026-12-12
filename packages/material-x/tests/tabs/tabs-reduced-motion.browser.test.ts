/**
 * `repo:RD-160` properties 8 to 10, rows T12 to T14 of
 * `.plan/tabs-1/tabs-plan.md`: the indicator's motion from the former
 * selected tab to the new one, with and without reduced motion; the bar's
 * scroll to a selected tab that is out of view; and the drawing under forced
 * colours.
 */
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { afterEach, describe, expect, it } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import {
  nextFrame,
  resolveComputed,
  setReducedMotion,
  settleAnimations,
} from '../browser.ts';
import { focusFirst } from '../focus-indicator.ts';
import {
  barOf,
  createTabs,
  implOf,
  indicatorOf,
  readFocusedIndicator,
  select,
  type TabsOptions,
} from './tabs.fixtures.ts';

const MOTION = 'expressive.fast-spatial' as const;

afterEach(async () => {
  if (server.provider === 'playwright') {
    await setReducedMotion(false);

    if (server.browser !== 'webkit') {
      await commands.emulateForcedColors(false);
    }
  }
});

/** The indicator's running animations. */
function animationsOf(item: HTMLElement): Animation[] {
  return item
    .shadowRoot!.getAnimations()
    .filter(
      ({ effect }) => (effect as KeyframeEffect).target === indicatorOf(item),
    );
}

describe('mx-tabs indicator motion', () => {
  it('should draw the first selection in place', async () => {
    const { items } = await createTabs();

    select(items, items[1]!);
    await nextFrame();

    expect(animationsOf(items[1]!)).toEqual([]);
  });

  it(`should move the indicator from the former tab's place and width in ${MOTION}'s duration`, async () => {
    const { items } = await createTabs({ selected: 0, width: 800 });
    const from = indicatorOf(items[0]!).getBoundingClientRect();
    const to = indicatorOf(items[2]!).getBoundingClientRect();

    select(items, items[2]!);
    await nextFrame();
    const [animation] = animationsOf(items[2]!);
    animation!.pause();
    // The easing overshoots the end past its middle: an early sample lies
    // between the two.
    animation!.currentTime =
      Number.parseFloat(motionEffects[`${MOTION}.duration`]) / 8;
    const during = indicatorOf(items[2]!).getBoundingClientRect();

    expect([
      animationsOf(items[2]!).length,
      animation!.effect!.getTiming().duration,
      from.left < during.left && during.left < to.left,
      Math.min(from.width, to.width) <= during.width &&
        during.width <= Math.max(from.width, to.width),
    ]).toEqual([
      1,
      Number.parseFloat(motionEffects[`${MOTION}.duration`]),
      true,
      true,
    ]);
  });

  it('should move it again when the page selects another tab during the motion', async () => {
    const { items } = await createTabs({ selected: 0, width: 800 });

    select(items, items[2]!);
    await nextFrame();
    select(items, items[1]!);
    await nextFrame();

    // The former tab's motion, hidden with its indicator, runs out.
    expect(animationsOf(items[1]!).length).toBe(1);
  });

  it('should draw the indicator in place when its container is shown again after the motion', async () => {
    const { tabs, items } = await createTabs({ selected: 0, width: 800 });
    select(items, items[2]!);
    await nextFrame();
    await settleAnimations(items[2]!);
    // The motion's `animationend` arrives in the next frame.
    await nextFrame();
    const rest = indicatorOf(items[2]!).getBoundingClientRect().left;

    tabs.style.display = 'none';
    await nextFrame();
    tabs.style.display = '';
    await nextFrame();

    expect([
      animationsOf(items[2]!),
      indicatorOf(items[2]!).getBoundingClientRect().left,
    ]).toEqual([[], rest]);
  });

  describe.each(['after', 'during'] as const)(
    'secondary tabs in a primary tab’s panel, %s the motion',
    (moment) => {
      it('should draw the indicator in place when the primary tab is selected again', async () => {
        const outer = await createTabs({ labels: ['One', 'Two'], selected: 0 });
        const inner = await createTabs({
          variant: 'secondary',
          selected: 0,
          width: 800,
        });
        outer.panels[0]!.replaceChildren(inner.tabs);
        await nextFrame();
        const rest = indicatorOf(inner.items[3]!).getBoundingClientRect().left;
        select(inner.items, inner.items[3]!);
        await nextFrame();

        if (moment === 'after') {
          await settleAnimations(inner.items[3]!);
          await nextFrame();
        }

        select(outer.items, outer.items[1]!);
        await nextFrame();
        select(outer.items, outer.items[0]!);
        await nextFrame();

        expect([
          animationsOf(inner.items[3]!),
          indicatorOf(inner.items[3]!).getBoundingClientRect().left,
        ]).toEqual([[], rest]);
      });
    },
  );

  describe.skipIf(server.provider !== 'playwright')('reduced motion', () => {
    it('should take no time', async () => {
      await setReducedMotion(true);
      const { items } = await createTabs({ selected: 0, width: 800 });

      select(items, items[2]!);
      await nextFrame();

      expect(
        animationsOf(items[2]!).map(
          (animation) => animation.effect!.getComputedTiming().duration,
        ),
      ).toEqual(animationsOf(items[2]!).map(() => 0));
    });
  });
});

describe.each(['ltr', 'rtl'] as const)(
  'mx-tabs scroll into view, %s',
  (dir) => {
    const LABELS = [
      'First destination',
      'Second destination',
      'Third destination',
      'Fourth destination',
      'Fifth destination',
      'Sixth destination',
    ];

    it('should scroll the bar until the selected tab is in view, and no outer scroll container or the window', async () => {
      const outer = document.createElement('div');
      outer.style.cssText = 'block-size: 200px; overflow: auto';
      const spacer = document.createElement('div');
      spacer.style.blockSize = '1000px';
      document.body.append(outer);
      const { tabs, items } = await createTabs({
        layout: 'scrollable',
        labels: LABELS,
        selected: 0,
        width: 300,
        dir,
      });
      outer.append(spacer, tabs);
      outer.scrollTop = 100;
      document.documentElement.style.blockSize = '3000px';
      window.scrollTo(0, 50);
      await nextFrame();
      const bar = barOf(tabs);
      const before = implOf(items[4]!).getBoundingClientRect();
      const box = bar.getBoundingClientRect();

      select(items, items[4]!);
      await nextFrame();
      const after = implOf(items[4]!).getBoundingClientRect();
      const { scrollY } = window;
      document.documentElement.style.blockSize = '';

      expect({
        outOfView: before.right > box.right || before.left < box.left,
        inView: after.left >= box.left && after.right <= box.right,
        outer: outer.scrollTop,
        window: scrollY,
      }).toEqual({ outOfView: true, inView: true, outer: 100, window: 50 });
    });
  },
);

describe.skipIf(
  server.browser === 'webkit' || server.provider !== 'playwright',
)('mx-tabs forced colors', () => {
  it('should draw the selected indicator and the divider in CanvasText', async () => {
    await commands.emulateForcedColors(true);
    const { tabs, items } = await createTabs({ selected: 1 });
    const bar = getComputedStyle(barOf(tabs));

    expect([
      getComputedStyle(indicatorOf(items[1]!)).backgroundColor,
      bar.borderBottomStyle,
      bar.borderBottomColor,
    ]).toEqual([
      resolveComputed('color', 'CanvasText'),
      'solid',
      resolveComputed('color', 'CanvasText'),
    ]);
  });

  it.each([
    ['a primary tab', {}],
    ['a secondary tab', { variant: 'secondary' }],
    ['a primary link tab', { kind: 'link-tabs' }],
  ] as const)(
    'should draw %s’s active indicator over its focus indicator',
    async (_, options: TabsOptions) => {
      await commands.emulateForcedColors(true);
      const fixture = await createTabs({ ...options, selected: 0, width: 800 });
      const { indicator, ring, ringBeside } =
        await readFocusedIndicator(fixture);

      expect({ indicator, ring, ringBeside }).toEqual({
        indicator: indicator.map(() => true),
        ring: true,
        ringBeside: options.variant === 'secondary' ? null : true,
      });
    },
  );

  it('should draw the focus indicator', async () => {
    await commands.emulateForcedColors(true);
    const { tabs, items } = await createTabs({ selected: 0 });

    await focusFirst(tabs);
    await userEvent.keyboard('{ArrowRight}');

    expect(getComputedStyle(implOf(items[1]!)).outlineStyle).toBe('solid');
  });
});
