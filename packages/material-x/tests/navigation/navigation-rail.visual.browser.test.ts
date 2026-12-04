import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { commands, page } from 'vitest/browser';
import { nextFrame, settleAnimations, whenFontsReady } from '../browser.ts';
import navigationIconsFontUrl from '../support/fonts/navigation-icons.woff2?url';
import railIconsFontUrl from '../support/fonts/rail-icons.ttf?url';
import { addBadge, createRail, setExpanded } from './navigation.fixtures.ts';

/**
 * The family of `navigation-icons.woff2`, which has a fill axis, so that the
 * selected icon renders filled.
 */
const ICON_FAMILY = 'Navigation Icons';

const ICONS = ['home', 'inbox', 'favorite', 'settings'];

/** The family of `rail-icons.ttf`, for the menu's and the FAB's icons. */
const RAIL_ICON_FAMILY = 'Rail Icons';

type FixtureOptions = Readonly<{
  expanded?: boolean;
  dir?: 'rtl';
  /** The text of the fourth item's large badge. */
  count?: string;
}>;

/**
 * A rail 600px tall with a menu button, a FAB and four items, the second
 * selected, each with its own icon. The third has a small badge, and the
 * fourth a large one with the text given. Expanded, the FAB is extended and
 * open, with a label.
 */
async function createFixture({
  expanded = false,
  dir,
  count = '3',
}: FixtureOptions = {}): Promise<HTMLElement> {
  const { rail, items, menu, fab } = await createRail({
    height: 600,
    dir,
    selected: 1,
    menu: true,
    fab: true,
    labels: ['Home', 'Inbox', 'Favorites', 'Settings'],
  });
  rail.dataset['testid'] = 'rail';
  rail.style.setProperty('--md-icon-font', ICON_FAMILY);
  menu!.style.setProperty('--md-icon-font', RAIL_ICON_FAMILY);
  fab!.style.setProperty('--md-icon-font', RAIL_ICON_FAMILY);

  items.forEach((item, index) => {
    item.querySelector('mx-icon')!.textContent = ICONS[index]!;
  });
  addBadge(items[2]!);
  addBadge(items[3]!, count);

  if (expanded) {
    const menuIcon = menu!.querySelector('mx-icon')!;
    menuIcon.textContent = 'menu_open';
    // The page mirrors `menu_open`, a directional icon, as the documentation's
    // handler does.
    if (dir === 'rtl') {
      menuIcon.style.scale = '-1 1';
    }
    fab!.setAttribute('extended', 'open');
    fab!.append('Compose');
    await setExpanded(rail, true);
  }

  for (const element of [menu!, fab!, ...items]) {
    // oxlint-disable-next-line no-await-in-loop
    await settleAnimations(element);
  }

  await whenFontsReady();
  await nextFrame();
  return rail;
}

describe('mx-navigation-rail visual regression', () => {
  beforeAll(async () => {
    const icons = new FontFace(ICON_FAMILY, `url(${navigationIconsFontUrl})`);
    const railIcons = new FontFace(
      RAIL_ICON_FAMILY,
      `url(${railIconsFontUrl})`,
    );
    document.fonts.add(await icons.load());
    document.fonts.add(await railIcons.load());
  });

  afterEach(async () => {
    await commands.emulateForcedColors(false);
  });

  it('should match a collapsed rail', async () => {
    await createFixture();

    await expect
      .element(page.getByTestId('rail'))
      .toMatchScreenshot('navigation-rail-collapsed.png');
  });

  it('should match an expanded rail', async () => {
    await createFixture({ expanded: true });

    await expect
      .element(page.getByTestId('rail'))
      .toMatchScreenshot('navigation-rail-expanded.png');
  });

  it('should match an expanded rail right to left', async () => {
    await createFixture({ expanded: true, dir: 'rtl', count: '999+' });

    await expect
      .element(page.getByTestId('rail'))
      .toMatchScreenshot('navigation-rail-expanded-rtl.png');
  });

  it('should match a collapsed rail in forced colors', async () => {
    await commands.emulateForcedColors(true);
    await createFixture();

    await expect
      .element(page.getByTestId('rail'))
      .toMatchScreenshot('navigation-rail-forced-colors.png');
  });
});
