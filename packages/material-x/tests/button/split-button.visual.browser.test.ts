import { beforeAll, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import '../../src/button/split-button.ts';
import { settleAnimations, whenFontsReady } from '../browser.ts';
import arrowFontUrl from '../support/fonts/keyboard-arrow-down.ttf?url';

/** The family of `keyboard-arrow-down.ttf`, which holds the chevron's glyph. */
const ARROW_FAMILY = 'Split Arrow';

function appendSplitButton(row: HTMLElement, size: string, open: boolean) {
  const split = document.createElement('mx-split-button');

  if (size) {
    split.setAttribute('size', size);
  }

  split.toggleAttribute('open', open);
  split.setAttribute('secondarylabel', 'More');

  // A character that the loaded Roboto faces hold, so that no system font
  // renders part of the fixture.
  const glyph = document.createElement('span');
  glyph.slot = 'icon';
  glyph.textContent = '+';
  split.append(glyph, 'Save');
  row.append(split);

  return split;
}

describe('mx-split-button visual regression', () => {
  beforeAll(async () => {
    const arrow = new FontFace(ARROW_FAMILY, `url(${arrowFontUrl})`);
    document.fonts.add(await arrow.load());
  });

  it('should match the sizes, closed and open', async () => {
    const fixture = document.createElement('div');
    fixture.className = 'mx-test-fixture';
    fixture.dataset['testid'] = 'split-sizes';
    fixture.style.cssText = `flex-direction: column; align-items: start; --md-icon-font: ${ARROW_FAMILY};`;
    document.body.append(fixture);

    const splits = ['xsmall', '', 'medium', 'large', 'xlarge'].flatMap(
      (size) => {
        const row = document.createElement('div');
        row.style.cssText = 'display: flex; align-items: center; gap: 16px;';
        fixture.append(row);

        return [false, true].map((open) => appendSplitButton(row, size, open));
      },
    );

    await Promise.all(splits.map(settleAnimations));
    await whenFontsReady();
    await expect
      .element(page.getByTestId('split-sizes'))
      .toMatchScreenshot('split-button-sizes.png');
  });
});
