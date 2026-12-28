/**
 * `repo:RD-196`: `mx-fab-menu` closed and open with three items, in each color
 * and both directions, and open in forced colors.
 */
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { commands, page } from 'vitest/browser';
import type { FABColor } from '../../src/fab-menu/fab-menu.ts';
import { nextFrame, whenFontsReady } from '../browser.ts';
import navigationIconsFontUrl from '../support/fonts/navigation-icons.woff2?url';
import { open, partsOf, settle, whenWaveEnds } from './fab-menu.fixtures.ts';

/** The family of `navigation-icons.woff2`, which holds the glyphs below. */
const ICON_FAMILY = 'Navigation Icons';

const COLORS: readonly FABColor[] = ['tertiary', 'primary', 'secondary'];
const DIRECTIONS = ['ltr', 'rtl'] as const;

const ITEMS = [
  ['inbox', 'Archive'],
  ['favorite', 'Add to favorites'],
  ['settings', 'Change the settings'],
] as const;

const icon = (name: string) => `<mx-icon slot="icon">${name}</mx-icon>`;

/** The markup of a FAB menu. */
function menu(attributes: string): string {
  return `<mx-fab-menu aria-label="Actions" ${attributes}>${icon('home')}${ITEMS.map(
    ([name, label]) =>
      `<mx-fab-menu-item>${icon(name)}${label}</mx-fab-menu-item>`,
  ).join('')}</mx-fab-menu>`;
}

/** A frame of the page with `content` and room for an open FAB menu. */
async function renderFrame(
  dir: 'ltr' | 'rtl',
  content: string,
  style = '',
): Promise<HTMLElement> {
  const frame = document.createElement('div');
  frame.dataset['testid'] = 'frame';
  frame.dir = dir;
  frame.style.cssText = `position: relative; box-sizing: border-box; inline-size: 320px; block-size: 300px; padding: 16px; --md-icon-font: '${ICON_FAMILY}'; ${style}`;
  frame.innerHTML = content;
  document.body.append(frame);
  await nextFrame();
  await whenFontsReady();

  return frame;
}

const CORNER =
  'style="position: absolute; inset-block-end: 16px; inset-inline-end: 16px"';

/**
 * Opens the frame's FAB menu, with focus that shows no indicator, and waits
 * until its button shows no press and no hover.
 */
async function openIn(frame: HTMLElement): Promise<void> {
  const parts = partsOf(frame.querySelector('mx-fab-menu')!);
  await open(parts);
  await commands.pointerMove(0, 0, 1);
  await nextFrame();
  await whenWaveEnds(parts);
  await settle(parts);
}

async function expectFrame(name: string): Promise<void> {
  await expect
    .element(page.getByTestId('frame'))
    .toMatchScreenshot(`${name}.png`);
}

describe('mx-fab-menu visual regression', () => {
  beforeAll(async () => {
    document.fonts.add(
      await new FontFace(ICON_FAMILY, `url(${navigationIconsFontUrl})`).load(),
    );
  });

  afterEach(async () => {
    await commands.emulateForcedColors(false);
  });

  describe.each(DIRECTIONS)('%s', (dir) => {
    it('should match the closed FAB menu in each color, regular and medium with tonal', async () => {
      await renderFrame(
        dir,
        COLORS.flatMap((color) =>
          ['size="regular"', 'size="medium" tonal'].map((attributes) =>
            menu(`color="${color}" ${attributes}`),
          ),
        ).join(''),
        'display: flex; flex-wrap: wrap; align-content: start; align-items: start; gap: 16px;',
      );
      await expectFrame(`fab-menu-closed-${dir}`);
    });

    it.each(COLORS)('should match the open FAB menu in %s', async (color) => {
      await openIn(await renderFrame(dir, menu(`color="${color}" ${CORNER}`)));
      await expectFrame(`fab-menu-open-${color}-${dir}`);
    });
  });

  it('should match the open FAB menu in forced colors', async () => {
    await commands.emulateForcedColors(true);
    await openIn(await renderFrame('ltr', menu(CORNER)));
    await expectFrame('fab-menu-open-forced-colors');
  });
});
