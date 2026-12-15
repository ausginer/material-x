/**
 * `repo:RD-155` property 10: the tooltips' scale and fade, row T17 of
 * `.plan/tooltip-1/tooltip-plan.md`. Opening scales the container from 0.8 to
 * 1 on `expressive.fast-spatial` and fades it in on `expressive.fast-effects`,
 * from its centre; closing reverses both and keeps the container in the top
 * layer for the scale's time where the engine transitions `overlay`. Reduced
 * motion takes the scale's time and keeps the fade's.
 */
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { describe, expect, it, onTestFinished } from 'vitest';
import { server } from 'vitest/browser';
import { setReducedMotion, settleAnimations } from '../browser.ts';
import {
  createRichTooltip,
  createTooltip,
  popoverOf,
  type AnyTooltip,
} from './tooltip.fixtures.ts';

const SPATIAL = 'expressive.fast-spatial' as const;
const EFFECTS = 'expressive.fast-effects' as const;

type Motion = typeof SPATIAL | typeof EFFECTS;

/**
 * Whether the engine transitions `overlay`, which keeps a closing tooltip in
 * the top layer until its scale ends.
 */
const TRANSITIONS_OVERLAY = CSS.supports('overlay', 'auto');

function duration(motion: Motion): number {
  return Number.parseFloat(motionEffects[`${motion}.duration`]);
}

/**
 * The easing of `motion` as the engine's animations serialize it: WebKit's
 * rounds a `linear()` stop to two decimals, and its computed style doesn't.
 */
function easing(motion: Motion): string {
  return new KeyframeEffect(null, null, {
    easing: motionEffects[motion],
  }).getTiming().easing!;
}

type Transition = Readonly<{
  target: string;
  property: string;
  duration: unknown;
  easing?: unknown;
}>;

/**
 * The running transitions of the tooltip's shadow tree, by property. A
 * discrete property's easing has no effect, so it isn't read.
 */
function transitions(host: AnyTooltip): Transition[] {
  const popover = popoverOf(host);

  return host
    .shadowRoot!.getAnimations()
    .filter((animation) => animation instanceof CSSTransition)
    .map((animation) => {
      const effect = animation.effect as KeyframeEffect;
      const timing = effect.getTiming();
      const property = animation.transitionProperty;

      return {
        target: effect.target === popover ? 'popover' : 'other',
        property,
        duration: timing.duration,
        ...(['opacity', 'scale'].includes(property) && {
          easing: timing.easing,
        }),
      };
    })
    .sort((a, b) => a.property.localeCompare(b.property));
}

/** The scale on `expressive.fast-spatial` and the fade on `fast-effects`. */
function scaleAndFade(): Transition[] {
  return [
    {
      target: 'popover',
      property: 'opacity',
      duration: duration(EFFECTS),
      easing: easing(EFFECTS),
    },
    {
      target: 'popover',
      property: 'scale',
      duration: duration(SPATIAL),
      easing: easing(SPATIAL),
    },
  ];
}

async function reduceMotion(): Promise<void> {
  await setReducedMotion(true);
  onTestFinished(async () => {
    await setReducedMotion(false);
  });
}

/**
 * A fixed box 200px below the window's top edge, where both tooltips fit at
 * their first place. Firefox's computed style of an element placed by a
 * `position-try-fallbacks` option leaves out its running transitions, though
 * its box has them, so a plain tooltip at the top edge, which flips below its
 * anchor, would read its end values.
 */
function frame(): HTMLElement {
  const element = document.createElement('div');
  element.style.cssText = 'position: fixed; top: 200px; left: 200px;';
  document.body.append(element);

  return element;
}

describe.each([
  [
    'mx-tooltip',
    async () => await createTooltip(undefined, undefined, frame()),
  ],
  ['mx-rich-tooltip', async () => await createRichTooltip({}, frame())],
] as const)('%s motion (T17)', (_, create) => {
  it('should scale and fade the container in on opening, and animate nothing else', async () => {
    const host = await create();
    host.show();

    expect(transitions(host)).toEqual(scaleAndFade());
  });

  it('should scale from 0.8 and fade from 0, from its centre', async () => {
    const host = await create();
    host.show();
    const popover = popoverOf(host);
    const scale = popover
      .getAnimations()
      .find(
        (animation) =>
          (animation as CSSTransition).transitionProperty === 'scale',
      )!;
    const fade = popover
      .getAnimations()
      .find(
        (animation) =>
          (animation as CSSTransition).transitionProperty === 'opacity',
      )!;
    scale.pause();
    fade.pause();
    scale.currentTime = 0;
    fade.currentTime = 0;
    const style = getComputedStyle(popover);
    // The origin is in the box before its scale, which `width` and `height`
    // are, with `box-sizing: border-box`. WebKit serializes a length to six
    // significant digits, so the origin is compared as numbers.
    const origin = style.transformOrigin.split(' ').map(Number.parseFloat);

    expect([style.scale, style.opacity, ...origin]).toEqual([
      '0.8',
      '0',
      expect.closeTo(Number.parseFloat(style.width) / 2, 3),
      expect.closeTo(Number.parseFloat(style.height) / 2, 3),
    ]);
  });

  it.runIf(TRANSITIONS_OVERLAY)(
    'should scale and fade the container out on closing, and animate nothing else but its presence',
    async () => {
      const host = await create();
      host.show();
      await settleAnimations(host);
      host.close();

      expect(transitions(host)).toEqual(
        [
          ...scaleAndFade(),
          ...['display', 'overlay'].map((property) => ({
            target: 'popover',
            property,
            duration: duration(SPATIAL),
          })),
        ].sort((a, b) => a.property.localeCompare(b.property)),
      );
    },
  );

  it.skipIf(TRANSITIONS_OVERLAY)(
    'should leave at once on closing',
    async () => {
      const host = await create();
      host.show();
      await settleAnimations(host);
      host.close();

      expect(popoverOf(host).checkVisibility()).toBe(false);
    },
  );

  it.skipIf(server.provider !== 'playwright')(
    'should take no time to scale under reduced motion, and keep the fade’s',
    async () => {
      await reduceMotion();
      const host = await create();
      host.show();
      // A transition of no time runs no animation, so the computed style is read.
      const style = getComputedStyle(popoverOf(host));
      const durations = style.transitionDuration.split(', ');
      const durationOf = (property: string): string =>
        durations[style.transitionProperty.split(', ').indexOf(property)]!;

      expect([durationOf('opacity'), durationOf('scale')]).toEqual([
        `${duration(EFFECTS) / 1000}s`,
        '0s',
      ]);
    },
  );
});

describe.runIf(TRANSITIONS_OVERLAY)('mx-tooltip exit (T17)', () => {
  it('should draw the container at its place, scaled between 0.8 and 1, partway through its exit', async () => {
    const host = await createTooltip();
    host.show();
    await settleAnimations(host);
    const popover = popoverOf(host);
    const centre = popover.getBoundingClientRect();
    host.close();
    const scale = popover
      .getAnimations()
      .find(
        (animation) =>
          (animation as CSSTransition).transitionProperty === 'scale',
      )!;
    scale.pause();
    scale.currentTime = duration(SPATIAL) / 4;
    const value = Number(getComputedStyle(popover).scale);
    const box = popover.getBoundingClientRect();

    expect([
      popover.checkVisibility(),
      box.left + box.width / 2,
      box.top + box.height / 2,
      value > 0.8 && value < 1,
    ]).toEqual([
      true,
      centre.left + centre.width / 2,
      centre.top + centre.height / 2,
      true,
    ]);
  });
});
