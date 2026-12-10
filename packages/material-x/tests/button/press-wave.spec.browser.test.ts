import { afterEach, describe, expect, it } from 'vitest';
import { commands } from 'vitest/browser';
import '../../src/button/button.ts';
import '../../src/button/icon-button.ts';
import { nextFrame } from '../browser.ts';

type PressCase = readonly [
  name: string,
  tag: 'mx-button' | 'mx-icon-button',
  color: string | null,
  token: string,
];

/**
 * Each button and color, with the set whose pressed state layer opacity the
 * button's tokens name. An `mx-button` with no color takes the general button
 * set's, and an elevated icon button draws the elevated button's set, because
 * no icon button set is elevated.
 */
const CASES: readonly PressCase[] = [
  [
    'mx-button',
    'mx-button',
    null,
    'md.comp.button.pressed.state-layer.opacity',
  ],
  ...(['outlined', 'elevated', 'text', 'tonal'] as const).map(
    (color): PressCase => [
      `mx-button[color=${color}]`,
      'mx-button',
      color,
      `md.comp.button.${color}.pressed.state-layer.opacity`,
    ],
  ),
  [
    'mx-icon-button',
    'mx-icon-button',
    null,
    'md.comp.icon-button.filled.pressed.state-layer.opacity',
  ],
  [
    'mx-icon-button[color=elevated]',
    'mx-icon-button',
    'elevated',
    'md.comp.button.elevated.pressed.state-layer.opacity',
  ],
  ...(['outlined', 'tonal', 'standard'] as const).map((color): PressCase => [
    `mx-icon-button[color=${color}]`,
    'mx-icon-button',
    color,
    `md.comp.icon-button.${color}.pressed.state-layer.opacity`,
  ]),
];

function createButton(
  tag: PressCase[1],
  color: string | null,
): Readonly<{ host: HTMLElement; target: HTMLElement }> {
  const host = document.createElement(tag);

  if (color) {
    host.setAttribute('color', color);
  }

  if (tag === 'mx-icon-button') {
    host.setAttribute('aria-label', 'Add');
    host.textContent = 'add';
  } else {
    host.textContent = 'Undo';
  }

  document.body.append(host);

  return {
    host,
    target: host.shadowRoot!.querySelector<HTMLElement>('.host')!,
  };
}

afterEach(async () => {
  // A row that fails mid-press leaves the button down.
  await commands.pointerRelease().catch(() => {});
  document.body.replaceChildren();
});

describe('button press wave visual contract', () => {
  /*
   * The press wave is the ripple's `::after`. A press under the pointer also
   * hovers the host, and the row reads the wave while the press is held.
   */
  it.each(CASES)(
    'should draw the pointer press wave at the pressed state layer opacity: %s',
    async (_, tag, color, token) => {
      const { host, target } = createButton(tag, color);
      await nextFrame();
      const { left, top, width, height } = target.getBoundingClientRect();
      await commands.pointerPress(left + width / 2, top + height / 2);
      await nextFrame();

      const { values } = await commands.resolveMaterialTokens({
        tokens: [token],
      });
      const wave = getComputedStyle(
        host.shadowRoot!.querySelector('.ripple')!,
        '::after',
      );

      expect(host.matches(':hover:active')).toBe(true);
      expect(Number(wave.opacity)).toBe(Number(values[token]!));
    },
  );
});
