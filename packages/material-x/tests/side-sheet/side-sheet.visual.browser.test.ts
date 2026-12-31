/**
 * `repo:RD-221`: `mx-side-sheet`'s visual rows, V1 to V5 of
 * `.plan/side-sheets-1/side-sheets-plan.md`.
 */
import '../../src/button/button.ts';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { commands, page } from 'vitest/browser';
import { nextFrame, settleAnimations, whenFontsReady } from '../browser.ts';
import searchIconsFontUrl from '../support/fonts/search-icons.ttf?url';
import {
  createSheet,
  deepActiveElement,
  start,
  type SheetOptions,
} from './side-sheet.fixtures.ts';

/** The family of `search-icons.ttf`, which holds the glyphs below. */
const ICON_FAMILY = 'Search Icons';

const PHONE = [412, 915] as const;
const DESKTOP = [1200, 800] as const;

function createParagraphs(texts: readonly string[]): HTMLElement[] {
  return texts.map((text) => {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;

    return paragraph;
  });
}

/**
 * Opens a sheet with a header and a text beside a body of text, in a page as
 * large as the window, ends its motion, and takes focus from the sheet.
 */
async function openSheet(
  modal: boolean,
  [width, height]: readonly [number, number],
  options: SheetOptions,
): Promise<void> {
  const { host, row, body } = await createSheet({
    ...options,
    divider: true,
    actions: [],
    content: createParagraphs(['Show the articles that you saved.']),
  });
  await page.viewport(width, height);
  row.dataset['testid'] = 'frame';
  row.style.blockSize = '100vh';
  row.style.background = 'white';
  body.replaceChildren(
    ...createParagraphs([
      'The articles that you read, the last one this morning.',
      'The articles that you saved, the last one yesterday.',
    ]),
  );
  body.style.padding = '0 16px';

  for (const [name, glyph] of [
    ['back', 'arrow_back'],
    ['close', 'close'],
  ] as const) {
    const icon = host.querySelector<HTMLElement>(`[slot=${name}] mx-icon`);

    if (icon) {
      icon.style.setProperty('--md-icon-font', `'${ICON_FAMILY}'`);
      icon.textContent = glyph;
    }
  }

  if (modal) {
    for (const [label, color] of [
      ['Save', 'filled'],
      ['Cancel', 'outlined'],
    ] as const) {
      const button = document.createElement('mx-button');
      button.slot = 'actions';
      button.setAttribute('color', color);
      button.textContent = label;
      host.append(button);
    }
  }

  await nextFrame();
  start({ host }, modal);
  (deepActiveElement() as HTMLElement | null)?.blur();
  await nextFrame();
  await settleAnimations(host);
  await whenFontsReady();
  await nextFrame();
}

/** Compares the window with the baseline `name`. */
async function expectWindow(name: string): Promise<void> {
  await expect
    .element(page.getByTestId('frame'))
    .toMatchScreenshot(`${name}.png`);
}

describe('mx-side-sheet visual regression', () => {
  beforeAll(async () => {
    document.fonts.add(
      await new FontFace(ICON_FAMILY, `url(${searchIconsFontUrl})`).load(),
    );
  });

  afterEach(async () => {
    await commands.emulateForcedColors(false);
    await page.viewport(1280, 720);
  });

  it('should match a standard sheet beside a page’s body (V1)', async () => {
    await openSheet(false, DESKTOP, {});
    await expectWindow('side-sheet-standard');
  });

  it('should match a standard sheet in RTL (V2)', async () => {
    await openSheet(false, DESKTOP, { dir: 'rtl' });
    await expectWindow('side-sheet-standard-rtl');
  });

  it('should match a modal sheet over a page (V3)', async () => {
    await openSheet(true, PHONE, { back: true });
    await expectWindow('side-sheet-modal');
  });

  it('should match a detached modal sheet (V4)', async () => {
    await openSheet(true, PHONE, { back: true, detached: true });
    await expectWindow('side-sheet-modal-detached');
  });

  it('should match a modal sheet in forced colors (V5)', async () => {
    await commands.emulateForcedColors(true);
    await openSheet(true, PHONE, { back: true });
    await expectWindow('side-sheet-modal-forced-colors');
  });
});
