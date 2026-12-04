import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { commands, page } from 'vitest/browser';
import { nextFrame, settleAnimations, whenFontsReady } from '../browser.ts';
import navigationIconsFontUrl from '../support/fonts/navigation-icons.woff2?url';
import { addBadge, createBar } from './navigation.fixtures.ts';

/**
 * The family of `navigation-icons.woff2`, which has a fill axis, so that the
 * selected icon renders filled.
 */
const ICON_FAMILY = 'Navigation Icons';

const ICONS = ['home', 'inbox', 'favorite', 'settings'];

/**
 * A bar of four items with the second selected, each with its own icon, in
 * the page's direction or the one given. The third has a small badge, and the
 * fourth a large one with the text given.
 */
async function createFixture(
  layout: 'horizontal' | undefined,
  width: number,
  dir?: 'rtl',
  count = '3',
): Promise<HTMLElement> {
  const { bar, items } = await createBar({
    layout,
    width,
    dir,
    selected: 1,
    labels: ['Home', 'Inbox', 'Favorites', 'Settings'],
  });
  bar.dataset['testid'] = 'bar';
  bar.style.setProperty('--md-icon-font', ICON_FAMILY);

  items.forEach((item, index) => {
    item.querySelector('mx-icon')!.textContent = ICONS[index]!;
  });
  addBadge(items[2]!);
  addBadge(items[3]!, count);

  for (const item of items) {
    // oxlint-disable-next-line no-await-in-loop
    await settleAnimations(item);
  }

  await whenFontsReady();
  await nextFrame();
  return bar;
}

describe('mx-navigation-bar visual regression', () => {
  beforeAll(async () => {
    const icons = new FontFace(ICON_FAMILY, `url(${navigationIconsFontUrl})`);
    document.fonts.add(await icons.load());
  });

  afterEach(async () => {
    await commands.emulateForcedColors(false);
  });

  it('should match a vertical bar', async () => {
    await createFixture(undefined, 400);

    await expect
      .element(page.getByTestId('bar'))
      .toMatchScreenshot('navigation-bar-vertical.png');
  });

  it('should match a horizontal bar', async () => {
    await createFixture('horizontal', 720);

    await expect
      .element(page.getByTestId('bar'))
      .toMatchScreenshot('navigation-bar-horizontal.png');
  });

  it('should match a vertical bar right to left', async () => {
    await createFixture(undefined, 400, 'rtl', '999+');

    await expect
      .element(page.getByTestId('bar'))
      .toMatchScreenshot('navigation-bar-vertical-rtl.png');
  });

  it('should match a vertical bar in forced colors', async () => {
    await commands.emulateForcedColors(true);
    await createFixture(undefined, 400);

    await expect
      .element(page.getByTestId('bar'))
      .toMatchScreenshot('navigation-bar-forced-colors.png');
  });
});
