/**
 * `repo:RD-218` property 9: `mx-modal-date-picker`'s fade and its closing,
 * DP-48 of `.plan/date-pickers-1/date-pickers-plan.md`. The closing dialog
 * takes no press, so a row on what covers what reads the drawn pixels.
 */
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { afterEach, describe, expect, it } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import '../../src/snackbar/snackbar.ts';
import { drawnAt, fillOf } from '../bottom-sheet/bottom-sheet.fixtures.ts';
import { clickCentre } from '../browser.ts';
import {
  animations,
  closingAt,
  createPicker,
  dayOf,
  finish,
  hasBox,
  nativeButton,
  openPicker,
  part,
  type Picker,
} from './modal-date-picker.fixtures.ts';

/** A time at which neither of the slow fades below has ended. */
const PARTWAY = 500;

/** Slows the closing, so that a stalled press doesn't outlast it. */
function slowDown({ host }: Picker): void {
  host.style.setProperty('--_exit-duration', '2000ms');
  host.style.setProperty('--_scrim-exit-duration', '2000ms');
}

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
});

/** The running transitions' properties and times, by the part. */
function transitions(picker: Picker): Record<string, unknown> {
  return Object.fromEntries(
    animations(picker).map((animation) => {
      const effect = animation.effect as KeyframeEffect;

      return [
        `${effect.target === picker.dialog ? 'dialog' : 'scrim'} ${(animation as CSSTransition).transitionProperty}`,
        effect.getTiming().duration,
      ];
    }),
  );
}

const duration = (name: 'default' | 'fast') =>
  Number.parseFloat(motionEffects[`expressive.${name}-effects.duration`]);

/** The opacities of the dialog and its scrim. */
const opacities = ({ dialog, layer }: Picker) => [
  Number(getComputedStyle(dialog).opacity),
  Number(getComputedStyle(layer, '::backdrop').opacity),
];

describe('mx-modal-date-picker fade', () => {
  it('should fade the dialog and its scrim in on the default effects, and out on the fast ones', async () => {
    const picker = await createPicker();
    picker.host.showModal();
    const opening = transitions(picker);
    await finish(picker);
    picker.host.close();

    expect([opening, transitions(picker)]).toEqual([
      {
        'dialog opacity': duration('default'),
        'scrim opacity': duration('default'),
      },
      { 'dialog opacity': duration('fast'), 'scrim opacity': duration('fast') },
    ]);
  });
});

describe('mx-modal-date-picker closing (DP-48)', () => {
  it.each<
    readonly [string, (picker: Picker) => Promise<void> | void, string[]]
  >([
    ['close()', ({ host }) => host.close(), ['close']],
    [
      'Escape',
      async () => await userEvent.keyboard('{Escape}'),
      ['cancel', 'close'],
    ],
    [
      'the confirm action',
      async (picker) => {
        await clickCentre(dayOf(picker, 5));
        await clickCentre(nativeButton(picker, '.confirm'));
      },
      ['change', 'close'],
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
    'should fade out on %s, over a page that takes presses, and then have no box',
    async (_way, close, events) => {
      const picker = await openPicker();
      slowDown(picker);
      const below = document.createElement('button');
      below.style.cssText =
        'position: fixed; inset: 300px auto auto 150px; width: 100px; height: 40px;';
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
      dayOf(picker, 5).focus();
      const state = [
        picker.host.open,
        hasBox(picker),
        activeElement,
        document.activeElement,
      ];
      await clickCentre(below);

      expect(drawn.every((opacity) => opacity > 0 && opacity < 1)).toBe(true);
      expect([state, clicks]).toEqual([
        [false, true, picker.opener, picker.opener],
        1,
      ]);

      await finish(picker);
      await expect.poll(() => hasBox(picker)).toBe(false);
    },
  );

  it('should close under an mx-snackbar that was opened over it', async () => {
    // The dialog is as high as the window, so it lies behind the snackbar.
    const picker = await openPicker({ window: [412, 600] });
    slowDown(picker);
    const snackbar = document.createElement('mx-snackbar');
    snackbar.textContent = 'Saved';
    document.body.append(snackbar);
    snackbar.show();
    const container = part({ host: snackbar as never }, '.host');

    for (const animation of snackbar.shadowRoot!.getAnimations()) {
      animation.finish();
    }

    // A place inside the snackbar, before its text.
    const { left, top, height } = container.getBoundingClientRect();
    const frame = document.createElement('div');
    frame.style.cssText = `position: fixed; inset: ${top + height / 2 - 4}px auto auto ${left + 4}px; width: 8px; height: 8px;`;
    document.body.append(frame);
    picker.host.close();
    await closingAt(picker, PARTWAY);

    expect(await drawnAt(frame)).toEqual(fillOf(container));
  });
});
