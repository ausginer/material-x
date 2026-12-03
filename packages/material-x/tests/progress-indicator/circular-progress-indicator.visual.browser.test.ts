import { describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import type CircularProgressIndicator from '../../src/progress-indicator/circular-progress-indicator.ts';
import '../../src/progress-indicator/circular-progress-indicator.ts';

/**
 * Pauses every CSS animation of the indicator's drawing at `time` ms, and its
 * `<animate>` timeline where it is.
 */
function pauseAt(indicator: CircularProgressIndicator, time: number): void {
  for (const animation of indicator.shadowRoot!.getAnimations()) {
    animation.pause();
    animation.currentTime = time;
  }

  indicator.shadowRoot!.querySelector('svg')!.pauseAnimations();
}

/** Each frame: the indicator's attributes, and where it is paused, in ms. */
const FRAMES: ReadonlyArray<
  readonly [Readonly<Record<string, string>>, number]
> = [
  ...['0', '0.05', '0.5', '1'].flatMap(
    (value) =>
      [
        [{ value }, 0],
        [{ value, wavy: '' }, 0],
      ] as const,
  ),
  ...[500, 2000, 4000].flatMap(
    (time) =>
      [
        [{}, time],
        [{ wavy: '' }, time],
      ] as const,
  ),
];

describe('mx-circular-progress-indicator visual regression', () => {
  it('should match the determinate and indeterminate frames, flat and wavy', async () => {
    // `.mx-test-fixture` stops every animation in it with `!important`, which
    // would leave the indeterminate arc at its start. This frame has the same
    // look, and each indicator's animations are paused.
    const fixture = document.createElement('div');
    fixture.dataset['testid'] = 'circular-progress-indicators';
    fixture.style.cssText =
      'display: inline-grid; grid-template-columns: repeat(2, 48px); gap: 16px; padding: 16px; background: white; place-items: center; contain: layout paint';

    const indicators = FRAMES.map(([attributes]) => {
      const indicator = document.createElement(
        'mx-circular-progress-indicator',
      );
      for (const [name, value] of Object.entries(attributes)) {
        indicator.setAttribute(name, value);
      }

      fixture.append(indicator);
      return indicator;
    });

    // An indicator has animations once it is connected.
    document.body.append(fixture);

    for (const [i, indicator] of indicators.entries()) {
      pauseAt(indicator, FRAMES[i]![1]);
    }

    await expect
      .element(page.getByTestId('circular-progress-indicators'))
      // Playwright's screenshot cancels infinite animations by default, which
      // would move each indeterminate arc to its end. They are paused.
      .toMatchScreenshot('circular-progress-indicators.png', {
        screenshotOptions: { animations: 'allow' },
      });
  });
});
