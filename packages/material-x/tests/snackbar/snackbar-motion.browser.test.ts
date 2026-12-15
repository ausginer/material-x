/**
 * `repo:RD-152` property 11: `mx-snackbar`'s fade, row S15 of
 * `.plan/snackbar-1/snackbar-plan.md`. Opening fades the container in on
 * `expressive.default-effects`; closing fades it out on
 * `expressive.fast-effects`, keeping it drawn and in the top layer for that
 * time where the engine transitions `overlay`, and leaving at once where it
 * doesn't. Reduced motion keeps the durations.
 */
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { describe, expect, it, onTestFinished } from 'vitest';
import { server } from 'vitest/browser';
import { capture, setReducedMotion } from '../browser.ts';
import {
  createSnackbar,
  openSettled,
  type Snackbar,
} from './snackbar.fixtures.ts';

const ENTER = 'expressive.default-effects' as const;
const EXIT = 'expressive.fast-effects' as const;

type Motion = typeof ENTER | typeof EXIT;

/**
 * Whether the engine transitions `overlay`, which keeps a closing popover in
 * the top layer until its fade ends.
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

function byProperty(a: Transition, b: Transition): number {
  return `${a.target}${a.property}`.localeCompare(`${b.target}${b.property}`);
}

/**
 * The running transitions of the snackbar's shadow tree, by target. A
 * discrete property's easing has no effect, so it isn't read.
 */
function transitions({ host, container }: Snackbar): Transition[] {
  return host
    .shadowRoot!.getAnimations()
    .filter((animation) => animation instanceof CSSTransition)
    .map((animation) => {
      const effect = animation.effect as KeyframeEffect;
      const timing = effect.getTiming();
      const property = animation.transitionProperty;

      return {
        target: effect.target === container ? 'container' : 'other',
        property,
        duration: timing.duration,
        ...(property === 'opacity' && { easing: timing.easing }),
      };
    })
    .sort(byProperty);
}

function fade(motion: Motion): Transition {
  return {
    target: 'container',
    property: 'opacity',
    duration: duration(motion),
    easing: easing(motion),
  };
}

async function reduceMotion(): Promise<void> {
  await setReducedMotion(true);
  onTestFinished(async () => {
    await setReducedMotion(false);
  });
}

describe('mx-snackbar fade (S15)', () => {
  it('should fade the container in on opening, and animate nothing else', async () => {
    const snackbar = await createSnackbar();
    snackbar.host.show();

    expect(transitions(snackbar)).toEqual([fade(ENTER)]);
  });

  it('should fade in from opacity 0', async () => {
    const snackbar = await createSnackbar();
    snackbar.host.show();
    const animation = snackbar.container
      .getAnimations()
      .find(
        (item) => (item as CSSTransition).transitionProperty === 'opacity',
      )!;
    animation.pause();
    animation.currentTime = 0;

    expect(Number(getComputedStyle(snackbar.container).opacity)).toBe(0);
  });

  it.runIf(TRANSITIONS_OVERLAY)(
    'should fade the container out on closing, and animate nothing else but its presence',
    async () => {
      const snackbar = await createSnackbar();
      await openSettled(snackbar);
      snackbar.host.close();

      expect(transitions(snackbar)).toEqual(
        [
          fade(EXIT),
          ...['display', 'overlay'].map((property) => ({
            target: 'container',
            property,
            duration: duration(EXIT),
          })),
        ].sort(byProperty),
      );
    },
  );

  it.skipIf(TRANSITIONS_OVERLAY)(
    'should leave at once on closing, with nothing animated',
    async () => {
      const snackbar = await createSnackbar();
      await openSettled(snackbar);
      snackbar.host.close();

      expect([
        transitions(snackbar),
        snackbar.container.checkVisibility(),
      ]).toEqual([[], false]);
    },
  );

  it.skipIf(server.provider !== 'playwright')(
    'should keep the durations under reduced motion',
    async () => {
      await reduceMotion();
      const snackbar = await createSnackbar();
      snackbar.host.show();
      const entered = transitions(snackbar);
      await Promise.all(
        snackbar.host
          .shadowRoot!.getAnimations()
          .map(async (animation) => await animation.finished),
      );
      snackbar.host.close();
      const closed = getComputedStyle(snackbar.container).transitionDuration;

      expect([entered, closed]).toEqual([
        [fade(ENTER)],
        Array.from({ length: 3 }, () => `${duration(EXIT) / 1000}s`).join(', '),
      ]);
    },
  );
});

describe.runIf(TRANSITIONS_OVERLAY)('mx-snackbar exit (S15)', () => {
  it('should draw the container at its place, in the top layer, between opacity 0 and 1, partway through its exit', async () => {
    const cover = document.createElement('div');
    cover.style.cssText =
      'position: fixed; inset: 0; z-index: 2147483647; background: white;';
    document.body.append(cover);
    const snackbar = await createSnackbar();
    await openSettled(snackbar);
    const rect = snackbar.container.getBoundingClientRect();
    snackbar.host.close();
    // The fade, and the presence that `display` and `overlay` keep, held at
    // half the exit.
    for (const animation of snackbar.container.getAnimations()) {
      animation.pause();
      animation.currentTime = duration(EXIT) / 2;
    }
    const opacity = Number(getComputedStyle(snackbar.container).opacity);
    // A closing popover takes no hit test, so the screenshot tells whether it
    // is drawn over the cover, in the top layer.
    const { data, width } = await capture(cover);
    const scale = width / innerWidth;
    const pixel =
      4 *
      (Math.round((rect.y + rect.height / 2) * scale) * width +
        Math.round((rect.x + rect.width / 2) * scale));
    const white = [...data.slice(pixel, pixel + 3)].every(
      (channel) => channel === 255,
    );

    expect([
      snackbar.container.checkVisibility(),
      snackbar.container.getBoundingClientRect().toJSON(),
      opacity > 0 && opacity < 1,
      white,
    ]).toEqual([true, rect.toJSON(), true, false]);
  });
});
