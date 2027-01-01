/**
 * Rows V1 to V8 of `.plan/tabs-1/tabs-plan.md`: the tabs as Material's figures
 * and the landing site's board draw them.
 */
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { commands, page } from 'vitest/browser';
import { nextFrame, settleAnimations, whenFontsReady } from '../browser.ts';
import { focusFirst } from '../focus-indicator.ts';
import navigationIconsFontUrl from '../support/fonts/navigation-icons.woff2?url';
import { addBadge, barOf, createTabs } from './tabs.fixtures.ts';

/** The family of `navigation-icons.woff2`. */
const ICON_FAMILY = 'Navigation Icons';

/** A `surface-container` other than the bar's default color. No style of the
 * package declares the role, so the test gives the color itself. */
const SURFACE_CONTAINER = 'rgb(225, 228, 213)';

const ICONS = ['home', 'inbox', 'favorite', 'settings'];

/** A frame that holds `content`, the row's screenshot. */
function frame(...content: readonly HTMLElement[]): HTMLElement {
  const element = document.createElement('div');
  element.dataset['testid'] = 'frame';
  element.style.cssText = 'display: grid; gap: 16px';
  element.append(...content);
  document.body.append(element);
  return element;
}

async function settle(items: readonly HTMLElement[]): Promise<void> {
  for (const item of items) {
    // oxlint-disable-next-line no-await-in-loop
    await settleAnimations(item);
  }

  await whenFontsReady();
  await nextFrame();
}

/** V1: four primary tabs with icons, the second selected, a badge on the first. */
async function createIconTabs(dir?: 'rtl'): Promise<HTMLElement> {
  const { tabs, items } = await createTabs({
    labels: ['Home', 'Inbox', 'Favorites', 'Settings'],
    selected: 1,
    icon: 'home',
    width: 412,
    dir,
  });
  tabs.style.setProperty('--md-icon-font', ICON_FAMILY);
  items.forEach((item, index) => {
    item.querySelector('mx-icon')!.textContent = ICONS[index]!;
  });
  addBadge(items[0]!, '3');
  frame(tabs);
  await settle(items);
  return tabs;
}

/** V5: scrollable link tabs, the second selected, focused with Tab. */
async function createSectionBar(dir?: 'rtl'): Promise<HTMLElement> {
  const { tabs, items } = await createTabs({
    kind: 'link-tabs',
    labels: [
      'Playground',
      'Colours, sizes and shapes',
      'Tokens',
      'Accessibility',
    ],
    selected: 1,
    layout: 'scrollable',
    width: 1000,
    dir,
  });
  frame(tabs);
  await settle(items);
  await focusFirst(tabs);
  await nextFrame();
  return tabs;
}

/** V2: primary fixed tabs of labels, with secondary fixed tabs below them. */
async function createPlacement(): Promise<void> {
  const primary = await createTabs({
    labels: ['Flights', 'Trips', 'Explore'],
    selected: 0,
    width: 600,
    panels: 0,
  });
  const secondary = await createTabs({
    labels: ['Overview', 'Specifications'],
    selected: 0,
    width: 600,
    variant: 'secondary',
    panels: 0,
  });
  const placement = document.createElement('div');
  placement.append(primary.tabs, secondary.tabs);
  frame(placement);
  await settle([...primary.items, ...secondary.items]);
}

describe('mx-tabs visual regression', () => {
  beforeAll(async () => {
    const icons = new FontFace(ICON_FAMILY, `url(${navigationIconsFontUrl})`);
    document.fonts.add(await icons.load());
  });

  afterEach(async () => {
    await commands.emulateForcedColors(false);
  });

  it('should match primary tabs with icons and a badge (V1)', async () => {
    await createIconTabs();

    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot('tabs-primary-icons.png');
  });

  it('should match primary tabs with secondary tabs below them (V2)', async () => {
    await createPlacement();

    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot('tabs-placement.png');
  });

  it('should match secondary tabs with inline icons and a badge (V3)', async () => {
    const { tabs, items } = await createTabs({
      labels: ['Home', 'Inbox', 'Favorites'],
      selected: 0,
      icon: 'home',
      variant: 'secondary',
      width: 412,
      panels: 0,
    });
    tabs.style.setProperty('--md-icon-font', ICON_FAMILY);
    items.forEach((item, index) => {
      item.querySelector('mx-icon')!.textContent = ICONS[index]!;
    });
    addBadge(items[1]!, '3');
    frame(tabs);
    await settle(items);

    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot('tabs-secondary-icons.png');
  });

  it('should match scrollable tabs on surface-container with a panel (V4)', async () => {
    const { tabs, items, panels } = await createTabs({
      labels: ['npm', 'pnpm', 'Yarn', 'Bun'],
      selected: 0,
      layout: 'scrollable',
      width: 480,
      panels: 4,
    });
    tabs.style.setProperty('--md-tabs-container-color', SURFACE_CONTAINER);
    tabs.style.backgroundColor = SURFACE_CONTAINER;
    panels.forEach((panel, index) => {
      const code = document.createElement('pre');
      code.style.margin = '16px';
      code.textContent = `${['npm', 'pnpm', 'yarn', 'bun'][index]} add @ydinjs/material-x`;
      panel.replaceChildren(code);
    });
    frame(tabs);
    await settle(items);

    // The image shows the color only if the declaration above is valid.
    expect(getComputedStyle(barOf(tabs)).backgroundColor).toBe(
      SURFACE_CONTAINER,
    );
    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot('tabs-scrollable-panel.png');
  });

  it('should match a section bar of link tabs, focused with Tab (V5)', async () => {
    await createSectionBar();

    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot('link-tabs-section-bar.png');
  });

  it('should match primary tabs with icons right to left (V6)', async () => {
    await createIconTabs('rtl');

    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot('tabs-primary-icons-rtl.png');
  });

  it('should match a section bar right to left (V6)', async () => {
    await createSectionBar('rtl');

    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot('link-tabs-section-bar-rtl.png');
  });

  it('should match primary and secondary tabs in forced colors (V7)', async () => {
    await commands.emulateForcedColors(true);
    await createPlacement();

    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot('tabs-placement-forced-colors.png');
  });

  it('should match a focused section bar in forced colors (V8)', async () => {
    await commands.emulateForcedColors(true);
    await createSectionBar();

    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot('link-tabs-section-bar-forced-colors.png');
  });
});
