/**
 * The second probe of `repo:RD-156`'s plan, on material-x's own elements at
 * the plan's base. Copied to `packages/material-x/tests/` to run, with
 * `--silent=false`, and removed after. Every reading is printed, and none is
 * asserted.
 *
 * - Q1: does a standard group's pressed member widen, and its neighbours
 *   narrow, under a real pointer press?
 * - Q2: does an animation of a registered `<number>` on a button's host, whose
 *   `display` is `contents`, reach the button's shadow tree?
 */
import { afterEach, describe, it } from 'vitest';
import { commands } from 'vitest/browser';
import '../src/button-group/button-group.ts';
import '../src/button/button.ts';
import { nextFrame, settleAnimations } from './browser.ts';

CSS.registerProperty({
  name: '--probe-host-press',
  syntax: '<number>',
  inherits: true,
  initialValue: '0',
});

function log(label: string, value: unknown): void {
  console.log(`PROBE ${label} => ${String(value)}`);
}

const boxOf = (button: Element): HTMLElement =>
  button.shadowRoot!.querySelector<HTMLElement>('.host')!;

const widths = (buttons: readonly Element[]): string =>
  buttons
    .map((button) => boxOf(button).getBoundingClientRect().width.toFixed(2))
    .join(', ');

const paddings = (button: Element): string => {
  const style = getComputedStyle(boxOf(button));
  return `${style.paddingInlineStart} ${style.paddingInlineEnd}`;
};

afterEach(async () => {
  await commands.pointerRelease();
  document.body.replaceChildren();
});

describe('press host', () => {
  it('Q1: a standard group under a real pointer press', async () => {
    document.body.innerHTML =
      '<mx-button-group><mx-button>One</mx-button><mx-button>Two</mx-button><mx-button>Three</mx-button></mx-button-group>';
    const group = document.querySelector('mx-button-group')!;
    const buttons = [...group.children];
    await nextFrame();
    await settleAnimations(group);
    log('Q1 widths at rest', widths(buttons));
    log('Q1 middle paddings at rest', paddings(buttons[1]!));
    log(
      'Q1 middle host display, host padding-inline-start',
      `${getComputedStyle(buttons[1]!).display}, ${getComputedStyle(buttons[1]!).paddingInlineStart}`,
    );

    const { left, top, width, height } = boxOf(
      buttons[1]!,
    ).getBoundingClientRect();
    await commands.pointerPress(left + width / 2, top + height / 2);
    await nextFrame();
    await Promise.all(
      buttons.map(async (b) => settleAnimations(b as HTMLElement)),
    );
    log('Q1 middle :active', buttons[1]!.matches(':active'));
    log('Q1 widths pressed', widths(buttons));
    log('Q1 middle paddings pressed', paddings(buttons[1]!));
    log('Q1 first paddings pressed', paddings(buttons[0]!));
    log(
      'Q1 middle host padding-inline-start pressed',
      getComputedStyle(buttons[1]!).paddingInlineStart,
    );
  });

  it('Q2: an animation on a display: contents host', async () => {
    document.body.innerHTML = '<mx-button>One</mx-button>';
    const button = document.querySelector('mx-button')!;
    await nextFrame();
    const animation = button.animate(
      [{ '--probe-host-press': 0 }, { '--probe-host-press': 1 }],
      { duration: 1000, fill: 'forwards' },
    );
    animation.pause();
    animation.currentTime = 500;
    log('Q2 host display', getComputedStyle(button).display);
    log(
      'Q2 press on the host, on .host',
      `${getComputedStyle(button).getPropertyValue('--probe-host-press')}, ${getComputedStyle(boxOf(button)).getPropertyValue('--probe-host-press')}`,
    );
    animation.play();
    await nextFrame();
    await nextFrame();
    log(
      'Q2 press on .host while it plays (between 0.5 and 1)',
      getComputedStyle(boxOf(button)).getPropertyValue('--probe-host-press'),
    );
    animation.cancel();
  });
});
