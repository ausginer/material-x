/**
 * `repo:RD-219` property 10: `mx-modal-time-picker`'s fade and its closing, T24
 * of `.plan/time-pickers-1/time-pickers-plan.md`.
 */
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { afterEach, describe, expect, it, onTestFinished } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import { clickCentre, setReducedMotion } from '../browser.ts';
import {
  animations,
  closingAt,
  createModalPicker,
  finish,
  hasBox,
  nativeButton,
  openModalPicker,
  type Picker,
} from './modal-time-picker.fixtures.ts';
import { part } from './time-picker.fixtures.ts';

/** A time at which neither of the slow fades below has ended. */
const PARTWAY = 500;

/** Slows the closing, so that a stalled press doesn't outlast it. */
function slowDown({ host }: Picker): void {
  host.style.setProperty('--_exit-duration', '2000ms');
  host.style.setProperty('--_scrim-exit-duration', '2000ms');
}

/** The durations of the running transitions of the dialog and its scrim. */
function transitions(picker: Picker): Record<string, unknown> {
  return Object.fromEntries(
    animations(picker)
      .filter(({ effect }) =>
        [picker.dialog, picker.layer].includes(
          (effect as KeyframeEffect).target as HTMLElement,
        ),
      )
      .map((animation) => [
        `${(animation.effect as KeyframeEffect).target === picker.dialog ? 'dialog' : 'scrim'} ${(animation as CSSTransition).transitionProperty}`,
        animation.effect!.getTiming().duration,
      ]),
  );
}

const duration = (name: 'default' | 'fast') =>
  Number.parseFloat(motionEffects[`expressive.${name}-effects.duration`]);

/** The opacities of the dialog and its scrim. */
const opacities = ({ dialog, layer }: Picker) => [
  Number(getComputedStyle(dialog).opacity),
  Number(getComputedStyle(layer, '::backdrop').opacity),
];

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
});

describe('The fade (T24)', () => {
  it.each([
    ['', false],
    [', also under reduced motion', true],
  ])(
    'should be the default effects at the opening and the fast ones at the closing%s',
    { tags: ['playwright'] },
    async (_, isReduced) => {
      await setReducedMotion(isReduced);
      onTestFinished(async () => await setReducedMotion(false));
      const picker = await createModalPicker();
      picker.host.showModal();
      const opening = transitions(picker);
      await finish(picker);
      picker.host.close();

      expect([opening, transitions(picker)]).toEqual([
        {
          'dialog opacity': duration('default'),
          'scrim opacity': duration('default'),
        },
        {
          'dialog opacity': duration('fast'),
          'scrim opacity': duration('fast'),
        },
      ]);
    },
  );

  it.each<readonly [string, (picker: Picker) => Promise<void>, string[]]>([
    [
      'OK',
      async (picker) => await clickCentre(nativeButton(picker, '.confirm')),
      ['close'],
    ],
    [
      'Cancel',
      async (picker) => await clickCentre(nativeButton(picker, '.cancel')),
      ['cancel', 'close'],
    ],
    [
      'Escape',
      async () => await userEvent.keyboard('{Escape}'),
      ['cancel', 'close'],
    ],
    [
      'a press on the scrim',
      async () => {
        await commands.pointerPress(5, 5);
        await commands.pointerRelease();
      },
      ['cancel', 'close'],
    ],
  ])(
    'should go on after %s has closed the dialog, over a page that takes presses',
    async (_way, close, events) => {
      const picker = await openModalPicker();
      slowDown(picker);
      const { left, top } = picker.dialog.getBoundingClientRect();
      const below = document.createElement('button');
      below.style.cssText = `position: fixed; inset: ${top + 20}px auto auto ${left + 20}px; width: 100px; height: 40px;`;
      document.body.append(below);
      let clicks = 0;
      below.addEventListener('click', () => {
        clicks += 1;
      });
      await close(picker);
      await closingAt(picker, PARTWAY);
      const drawn = opacities(picker);
      await expect.poll(() => picker.events).toEqual(events);
      const { activeElement } = document;
      part(picker.host, '.hour-toggle').focus();
      const state = [
        picker.host.open,
        hasBox(picker),
        activeElement,
        document.activeElement,
      ];
      await clickCentre(below);
      below.remove();

      expect(drawn.every((opacity) => opacity > 0 && opacity < 1)).toBe(true);
      expect([state, clicks]).toEqual([
        [false, true, picker.opener, picker.opener],
        1,
      ]);

      await finish(picker);
      await expect.poll(() => hasBox(picker)).toBe(false);
    },
  );
});
