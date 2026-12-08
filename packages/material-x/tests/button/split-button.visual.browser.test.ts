import { beforeAll, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { settleAnimations, whenFontsReady } from '../browser.ts';
import arrowFontUrl from '../support/fonts/keyboard-arrow-down.ttf?url';
import { appendSizesFixture, ARROW_FAMILY } from './split-button-sizes.ts';

describe('mx-split-button visual regression', () => {
  beforeAll(async () => {
    const arrow = new FontFace(ARROW_FAMILY, `url(${arrowFontUrl})`);
    document.fonts.add(await arrow.load());
  });

  it('should match the sizes, closed and open', async () => {
    const { splits } = appendSizesFixture();

    await Promise.all(splits.map(settleAnimations));
    await whenFontsReady();
    await expect
      .element(page.getByTestId('split-sizes'))
      .toMatchScreenshot('split-button-sizes.png');
  });
});
