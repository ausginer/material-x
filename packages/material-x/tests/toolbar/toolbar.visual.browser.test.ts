import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { commands, page } from 'vitest/browser';
import { nextFrame, whenFontsReady } from '../browser.ts';
import navigationIconsFontUrl from '../support/fonts/navigation-icons.woff2?url';
import { renderToolbar } from './toolbar.fixtures.ts';

/** The family of `navigation-icons.woff2`, whose glyphs the buttons draw. */
const ICON_FAMILY = 'Navigation Icons';

function icon(name: string): string {
  return `<mx-icon aria-hidden="true">${name}</mx-icon>`;
}

function iconButton(name: string, glyph: string, attributes = ''): string {
  return `<mx-icon-button aria-label="${name}" ${attributes}>${icon(glyph)}</mx-icon-button>`;
}

/** Four icon buttons and a filled square one in the middle (specs-5). */
const DOCKED = [
  iconButton('Home', 'home'),
  iconButton('Inbox', 'inbox'),
  iconButton('Favorite', 'favorite', 'color="filled" shape="square"'),
  iconButton('Settings', 'settings'),
  iconButton('More', 'home'),
].join('');

/** Four icon buttons, the third a checked toggle, and a FAB (guidelines-23). */
const FLOATING = [
  iconButton('Home', 'home'),
  iconButton('Inbox', 'inbox'),
  `<mx-switch-icon-button checked aria-label="Favorite">${icon('favorite')}</mx-switch-icon-button>`,
  iconButton('Settings', 'settings'),
  `<mx-fab slot="fab" aria-label="Add"><mx-icon slot="icon" aria-hidden="true">home</mx-icon></mx-fab>`,
].join('');

async function render(
  tag: 'mx-docked-toolbar' | 'mx-floating-toolbar',
  content: string,
  attributes: string,
  width?: number,
): Promise<void> {
  const toolbar = await renderToolbar(tag, content, attributes, width);
  toolbar.dataset['testid'] = 'toolbar';
  toolbar.style.setProperty('--md-icon-font', ICON_FAMILY);
  // The frame gives the floating toolbar's elevation room in the shot. It leaves
  // out the last 5px of the shadow under the container, which differ from the
  // background by less than the comparator counts.
  toolbar.parentElement!.style.padding = '16px';
  toolbar.parentElement!.style.inlineSize ||= 'fit-content';
  toolbar.parentElement!.dataset['testid'] = 'frame';
  await whenFontsReady();
  await nextFrame();
}

describe('toolbar visual regression', () => {
  beforeAll(async () => {
    const icons = new FontFace(ICON_FAMILY, `url(${navigationIconsFontUrl})`);
    document.fonts.add(await icons.load());
  });

  afterEach(async () => {
    await commands.emulateForcedColors(false);
  });

  it('should match a standard spaced docked toolbar', async () => {
    await render('mx-docked-toolbar', DOCKED, '', 412);

    await expect
      .element(page.getByTestId('toolbar'))
      .toMatchScreenshot('docked-toolbar-standard-spaced.png');
  });

  it('should match a vibrant centered docked toolbar', async () => {
    await render(
      'mx-docked-toolbar',
      DOCKED,
      'color="vibrant" arrangement="centered"',
      900,
    );

    await expect
      .element(page.getByTestId('toolbar'))
      .toMatchScreenshot('docked-toolbar-vibrant-centered.png');
  });

  it.each([
    ['standard', '', 'floating-toolbar-standard.png'],
    ['vibrant', 'color="vibrant"', 'floating-toolbar-vibrant.png'],
    ['vertical', 'layout="vertical"', 'floating-toolbar-vertical.png'],
    ['right-to-left', 'dir="rtl"', 'floating-toolbar-rtl.png'],
  ])('should match a %s floating toolbar', async (_, attributes, name) => {
    await render('mx-floating-toolbar', FLOATING, attributes);

    await expect.element(page.getByTestId('frame')).toMatchScreenshot(name);
  });

  it('should match a floating toolbar in forced colors', async () => {
    await commands.emulateForcedColors(true);
    await render('mx-floating-toolbar', FLOATING, '');

    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot('floating-toolbar-forced-colors.png');
  });

  it('should match a docked toolbar in forced colors', async () => {
    await commands.emulateForcedColors(true);
    await render('mx-docked-toolbar', DOCKED, '', 412);

    await expect
      .element(page.getByTestId('toolbar'))
      .toMatchScreenshot('docked-toolbar-forced-colors.png');
  });
});
