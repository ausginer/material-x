/**
 * `repo:RD-151`: `mx-dialog`'s fade, row D18 of
 * `.plan/dialog-1/dialog-plan.md`. Opening fades the dialog and its backdrop
 * in on `expressive.default-effects`; closing fades them out on
 * `expressive.fast-effects`, keeping the dialog drawn and in the top layer for
 * that time where the engine transitions `overlay`, and leaving at once where
 * it doesn't. Reduced motion keeps the durations.
 */
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { describe, expect, it, onTestFinished } from 'vitest';
import { server } from 'vitest/browser';
import { setReducedMotion } from '../browser.ts';
import { createDialog, open, type Dialog } from './dialog.fixtures.ts';

const ENTER = 'expressive.default-effects' as const;
const EXIT = 'expressive.fast-effects' as const;

type Motion = typeof ENTER | typeof EXIT;

/**
 * Whether the engine transitions `overlay`, which keeps a closing dialog in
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

function byTarget(a: Transition, b: Transition): number {
  return `${a.target}${a.property}`.localeCompare(`${b.target}${b.property}`);
}

/** Opens the dialog, and waits until its entry has ended. */
async function openSettled(dialog: Dialog): Promise<void> {
  await open(dialog);
  await Promise.all(
    dialog.host
      .shadowRoot!.getAnimations()
      .map(async (animation) => await animation.finished),
  );
}

/**
 * The running transitions of the dialog and its backdrop, by target. A
 * discrete property's easing has no effect, so it isn't read. WebKit gives the
 * backdrop's effect the pseudo-element `""`.
 */
function transitions({ host, dialog }: Dialog): Transition[] {
  return host
    .shadowRoot!.getAnimations()
    .filter((animation) => animation instanceof CSSTransition)
    .map((animation) => {
      const effect = animation.effect as KeyframeEffect;
      const timing = effect.getTiming();
      const property = animation.transitionProperty;
      const pseudoElement =
        effect.pseudoElement === '' ? '::backdrop' : effect.pseudoElement;

      return {
        target:
          effect.target === dialog ? (pseudoElement ?? 'dialog') : 'other',
        property,
        duration: timing.duration,
        ...(property === 'opacity' && { easing: timing.easing }),
      };
    })
    .sort(byTarget);
}

/** The fade of the dialog and of its backdrop, on `motion`. */
function fades(motion: Motion): Transition[] {
  return ['::backdrop', 'dialog'].map((target) => ({
    target,
    property: 'opacity',
    duration: duration(motion),
    easing: easing(motion),
  }));
}

async function reduceMotion(): Promise<void> {
  await setReducedMotion(true);
  onTestFinished(async () => {
    await setReducedMotion(false);
  });
}

describe('mx-dialog fade (D18)', () => {
  it('should fade the dialog and its backdrop in on opening, and animate nothing else', async () => {
    const dialog = await createDialog();
    dialog.host.showModal();

    expect(transitions(dialog)).toEqual(fades(ENTER));
  });

  it.runIf(TRANSITIONS_OVERLAY)(
    'should fade the dialog and its backdrop out on closing, and animate nothing else but its presence',
    async () => {
      const dialog = await createDialog();
      await openSettled(dialog);
      dialog.host.close();

      expect(transitions(dialog)).toEqual(
        [
          ...fades(EXIT),
          ...['display', 'overlay'].map((property) => ({
            target: 'dialog',
            property,
            duration: duration(EXIT),
          })),
        ].sort(byTarget),
      );
    },
  );

  it.skipIf(TRANSITIONS_OVERLAY)(
    'should leave at once on closing, with nothing animated',
    async () => {
      const dialog = await createDialog();
      await openSettled(dialog);
      dialog.host.close();

      expect([transitions(dialog), dialog.dialog.checkVisibility()]).toEqual([
        [],
        false,
      ]);
    },
  );

  it.skipIf(server.provider !== 'playwright')(
    'should keep the durations under reduced motion',
    async () => {
      await reduceMotion();
      const dialog = await createDialog();
      dialog.host.showModal();
      const entered = transitions(dialog);
      await Promise.all(
        dialog.host
          .shadowRoot!.getAnimations()
          .map(async (animation) => await animation.finished),
      );
      dialog.host.close();
      const closed = getComputedStyle(dialog.dialog).transitionDuration;

      expect([entered, closed]).toEqual([
        fades(ENTER),
        Array.from({ length: 3 }, () => `${duration(EXIT) / 1000}s`).join(', '),
      ]);
    },
  );
});

describe.runIf(TRANSITIONS_OVERLAY)('mx-dialog exit (D18)', () => {
  it('should draw the dialog at its place, between opacity 0 and 1, partway through its exit', async () => {
    const dialog = await createDialog();
    await openSettled(dialog);
    const box = dialog.dialog.getBoundingClientRect().toJSON();
    dialog.host.close();
    const fade = dialog.dialog
      .getAnimations()
      .find(
        (animation) =>
          (animation as CSSTransition).transitionProperty === 'opacity',
      )!;
    fade.pause();
    fade.currentTime = duration(EXIT) / 2;
    const opacity = Number(getComputedStyle(dialog.dialog).opacity);

    expect([
      dialog.dialog.checkVisibility(),
      dialog.dialog.getBoundingClientRect().toJSON(),
      opacity > 0 && opacity < 1,
    ]).toEqual([true, box, true]);
  });
});
