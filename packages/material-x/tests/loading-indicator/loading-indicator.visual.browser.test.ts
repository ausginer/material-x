import { describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import type LoadingIndicator from '../../src/loading-indicator/loading-indicator.ts';
import '../../src/loading-indicator/loading-indicator.ts';

/** A tick, in ms: a rotation of 4666 ms closes the seven shapes. */
const TICK = 4666 / 7;

/** Where the pulse rests in a tick, in ms, from the spec video's measurement. */
const REST = 500;

const SHAPES = [0, 1, 2, 3, 4, 5, 6] as const;

/** Pauses every animation of the indicator at `time` ms. */
function pauseAt(indicator: LoadingIndicator, time: number): void {
  for (const animation of indicator.getAnimations({ subtree: true })) {
    animation.pause();
    animation.currentTime = time;
  }
}

describe('mx-loading-indicator visual regression', () => {
  it('should match the seven rest shapes, uncontained and contained', async () => {
    // `.mx-test-fixture` stops every animation in it with `!important`, which
    // would leave each indicator on its first shape. This frame has the same
    // look, and each indicator's animations are paused at a rest frame.
    const fixture = document.createElement('div');
    fixture.dataset['testid'] = 'loading-indicators';
    fixture.style.cssText =
      'display: inline-grid; grid-template-columns: repeat(7, 48px); gap: 16px; padding: 16px; background: white; contain: layout paint';

    for (const contained of [false, true]) {
      for (const _ of SHAPES) {
        const indicator = document.createElement('mx-loading-indicator');
        indicator.toggleAttribute('contained', contained);
        fixture.append(indicator);
      }
    }

    // An indicator has animations once it is connected.
    document.body.append(fixture);

    // A tick's morph reaches the next shape before the pulse rests, so column
    // `i` rests at tick `i` as shape `i + 1`: the columns are shapes 1 to 6,
    // then shape 0.
    for (const [i, indicator] of Array.from(fixture.children).entries()) {
      pauseAt(indicator as LoadingIndicator, (i % SHAPES.length) * TICK + REST);
    }

    await expect
      .element(page.getByTestId('loading-indicators'))
      // Playwright's screenshot cancels infinite animations by default, which
      // would also put each indicator back on its first shape. They are paused.
      .toMatchScreenshot('loading-indicators.png', {
        screenshotOptions: { animations: 'allow' },
      });
  });
});
