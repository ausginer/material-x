import { afterEach, describe, expect, it } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import '../../src/radio/radio.ts';
import { nextFrame, resolveComputed } from '../browser.ts';

const CONTRACT = 'radio.default';

/**
 * `mx-radio` visual-contract deltas. The state-layer box, full radius and icon
 * size shared with `mx-checkbox` are covered in
 * `tests/core/elements/checkbox-radio.spec.browser.test.ts`.
 */
function createRadio(...attributes: readonly string[]): HTMLElement {
  const element = document.createElement('mx-radio');
  for (const name of attributes) {
    element.toggleAttribute(name, true);
  }
  document.body.append(element);
  return element;
}

/** A state's state layer in the default contract, as the engine computes it. */
async function stateLayer(
  state: string,
): Promise<Readonly<{ color: string; opacity: number }>> {
  const { values } = await commands.resolveTokenContract({
    contract: CONTRACT,
    state,
    tokens: ['state-layer.color', 'state-layer.opacity'],
  });

  return {
    color: resolveComputed('color', String(values['state-layer.color']!)),
    opacity: Number(values['state-layer.opacity']!),
  };
}

/** The press wave, the ripple's `::after`: its color and opacity. */
function waveOf(
  element: HTMLElement,
): Readonly<{ color: string; opacity: number }> {
  const wave = getComputedStyle(
    element.shadowRoot!.querySelector('.ripple')!,
    '::after',
  );

  return { color: wave.backgroundColor, opacity: Number(wave.opacity) };
}

/** Whether the press wave's animation runs. */
function waveRuns(element: HTMLElement): boolean {
  return element
    .shadowRoot!.getAnimations()
    .some(
      (animation) =>
        (animation.effect as KeyframeEffect | null)?.pseudoElement ===
        '::after',
    );
}

/** Holds the primary button down at the host's center. */
async function press(element: HTMLElement): Promise<void> {
  await nextFrame();
  const { left, top, width, height } = element.getBoundingClientRect();
  await commands.pointerPress(left + width / 2, top + height / 2);
}

/**
 * Activates a focused radio with Space, which runs the press wave from the
 * keyboard's click. The host doesn't match `:active` for it in any engine, and
 * the wave is read before its fade starts.
 */
async function activateByKeyboard(element: HTMLElement): Promise<void> {
  await nextFrame();
  element.focus();
  await nextFrame();
  await userEvent.keyboard('{Space}');
}

afterEach(async () => {
  // A pointer row leaves the button down, and so does a row that fails mid-press.
  await commands.pointerRelease().catch(() => {});
});

describe('mx-radio press wave visual contract', () => {
  /*
   * The press wave draws the pressed state layer of the host's selection for
   * every activation: a pointer press, which also hovers the host, and a
   * keyboard one, which neither hovers it nor makes it `:active`. The radio is
   * controlled, so an activation doesn't change its selection. Each row
   * asserts that the wave runs, because the rule sets the `::after` style
   * whether or not it does.
   */
  it('should draw the keyboard press wave as the unselected pressed state layer', async () => {
    const element = createRadio();
    await activateByKeyboard(element);

    expect({ runs: waveRuns(element), ...waveOf(element) }).toStrictEqual({
      runs: true,
      ...(await stateLayer('unselected.pressed')),
    });
  });

  /*
   * Space on a focused checked radio fires no `click` in Chromium and WebKit,
   * so neither runs the press wave there. Firefox fires one and runs it.
   */
  it.runIf(server.browser === 'firefox')(
    'should draw the keyboard press wave as the selected pressed state layer when checked',
    async () => {
      const element = createRadio('checked');
      await activateByKeyboard(element);

      expect({ runs: waveRuns(element), ...waveOf(element) }).toStrictEqual({
        runs: true,
        ...(await stateLayer('selected.pressed')),
      });
    },
  );

  it.each([
    ['unselected', [], 'unselected.pressed'],
    ['checked', ['checked'], 'selected.pressed'],
  ] as const)(
    'should draw the pointer press wave as the pressed state layer when %s',
    async (_, attributes, state) => {
      const element = createRadio(...attributes);
      await press(element);

      expect({ runs: waveRuns(element), ...waveOf(element) }).toStrictEqual({
        runs: true,
        ...(await stateLayer(state)),
      });
    },
  );
});
