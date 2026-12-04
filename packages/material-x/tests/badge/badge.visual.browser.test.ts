import { afterEach, describe, expect, it } from 'vitest';
import { commands, page } from 'vitest/browser';
import '../../src/badge/badge.ts';
import { nextFrame, whenFontsReady } from '../browser.ts';

/** A small badge, a large one with one digit, and one with the longest text, on `surface`. */
async function capture(name: string): Promise<void> {
  const fixture = document.createElement('div');
  fixture.className = 'mx-test-fixture';
  fixture.dataset['testid'] = name;
  fixture.style.cssText =
    'display: flex; align-items: center; gap: 16px; padding: 8px; background-color: var(--md-sys-color-surface, #f9faef);';
  fixture.innerHTML =
    '<mx-badge></mx-badge><mx-badge>3</mx-badge><mx-badge>999+</mx-badge>';
  document.body.append(fixture);

  await whenFontsReady();
  await nextFrame();
  await expect.element(page.getByTestId(name)).toMatchScreenshot(`${name}.png`);
}

afterEach(async () => {
  await commands.emulateForcedColors(false);
});

describe('mx-badge visual regression', () => {
  it('should match the small badge and the large badge', async () => {
    await capture('badges');
  });

  it('should match the badges in forced colors', async () => {
    await commands.emulateForcedColors(true);
    await capture('badges-forced-colors');
  });
});
