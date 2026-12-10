// Probe for the finding on the buttons' press wave, from the snackbar's implementation report (#673): the opacity that
// `mx-button` and `mx-icon-button` draw their press wave at, under a pointer press, in Vitest's Chromium.
//
// cp .plan/snackbar-1/probes/press-opacity.browser.test.ts packages/material-x/tests/
// cd packages/material-x && aube exec vitest run --project browser tests/press-opacity.browser.test.ts
// rm tests/press-opacity.browser.test.ts
//
// For each button: the ripple's hover layer (`::before`) and press wave (`::after`) opacities and its
// `--_ripple-opacity`, at rest, hovered, and pressed under the pointer by a real press that is held while the probe
// reads. The row fails on purpose: its diff prints the readings.
import { expect, it } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import '../src/button/button.ts';
import '../src/button/icon-button.ts';
import { nextFrame } from './browser.ts';

const BUTTONS = [
  ['mx-button', { color: 'text' }, 'Undo'],
  ['mx-button', {}, 'Undo'],
  ['mx-icon-button', {}, 'close'],
] as const;

it('reads the press wave’s opacity', async () => {
  const log: string[] = [];

  for (const [tag, attributes, text] of BUTTONS) {
    const button = document.createElement(tag);

    for (const [name, value] of Object.entries(attributes)) {
      button.setAttribute(name, value);
    }

    button.textContent = text;
    document.body.append(button);
    await nextFrame();

    const target = button.shadowRoot!.querySelector<HTMLElement>('.host')!;
    const ripple = button.shadowRoot!.querySelector<HTMLElement>('.ripple')!;
    const name = `${tag}${Object.entries(attributes)
      .map(([k, v]) => `[${k}=${v}]`)
      .join('')}`;
    const read = (state: string) =>
      log.push(
        `${name} ${state}: ::before ${getComputedStyle(ripple, '::before').opacity}, ::after ${getComputedStyle(ripple, '::after').opacity}, --_ripple-opacity ${getComputedStyle(ripple).getPropertyValue('--_ripple-opacity')}, :hover ${button.matches(':hover')}, :active ${button.matches(':active')}`,
      );

    read('rest');
    await userEvent.hover(target);
    await nextFrame();
    read('hovered');

    const { left, top, width, height } = target.getBoundingClientRect();
    await commands.pointerPress(left + width / 2, top + height / 2);
    await nextFrame();
    read('pressed');
    await commands.pointerRelease();
    button.remove();
  }

  expect(log).toEqual([]);
});
