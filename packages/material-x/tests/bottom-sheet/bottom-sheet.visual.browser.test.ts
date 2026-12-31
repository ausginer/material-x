/**
 * `repo:RD-197`: `mx-bottom-sheet`'s visual rows, V1 to V6 of
 * `.plan/bottom-sheets-1/bottom-sheets-plan.md`.
 */
import '../../src/button/icon-button.ts';
import '../../src/icon/icon.ts';
import '../../src/list/list-button-item.ts';
import '../../src/list/list-item.ts';
import '../../src/list/list.ts';
import '../../src/top-app-bar/top-app-bar.ts';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { commands, page, userEvent } from 'vitest/browser';
import {
  nextFrame,
  nextPaint,
  settleAnimations,
  whenFontsReady,
} from '../browser.ts';
import navigationIconsFontUrl from '../support/fonts/navigation-icons.woff2?url';
import {
  createSheet,
  deepActiveElement,
  type Sheet,
} from './bottom-sheet.fixtures.ts';

/** The family of `navigation-icons.woff2`, which holds the glyphs below. */
const ICON_FAMILY = 'Navigation Icons';

const PHONE = [412, 915] as const;
const DESKTOP = [1200, 800] as const;

/**
 * The page under the sheet, as large as the window: a top app bar and two
 * paragraphs.
 */
function createPage(): void {
  const frame = document.createElement('div');
  frame.dataset['testid'] = 'frame';
  frame.style.cssText = 'position: fixed; inset: 0; background: white;';
  const bar = document.createElement('mx-top-app-bar');
  const headline = document.createElement('h1');
  headline.textContent = 'Places';
  bar.append(headline);
  frame.append(bar);

  for (const text of [
    'The places that you saved, the last one this morning.',
    'The places that you visited, the last one yesterday.',
  ]) {
    const paragraph = document.createElement('p');
    paragraph.style.margin = '16px';
    paragraph.textContent = text;
    frame.append(paragraph);
  }

  document.body.append(frame);
}

function createIcon(name: string): HTMLElement {
  const icon = document.createElement('mx-icon');
  icon.style.setProperty('--md-icon-font', `'${ICON_FAMILY}'`);
  icon.textContent = name;

  return icon;
}

/** A list of actions that no height of the sheet holds. */
function createActions(): HTMLElement {
  const list = document.createElement('mx-list');

  for (let index = 0; index < 20; index += 1) {
    const item = document.createElement('mx-list-button-item');
    const icon = createIcon(
      ['home', 'favorite', 'inbox', 'settings'][index % 4]!,
    );
    icon.slot = 'lead';
    item.append(icon, `Action ${index + 1}`);
    list.append(item);
  }

  return list;
}

/** A player's row: a song with a button. */
function createPlayer(): HTMLElement {
  const list = document.createElement('mx-list');
  const item = document.createElement('mx-list-item');
  const artist = document.createElement('span');
  artist.slot = 'support';
  artist.textContent = 'Artist';
  const button = document.createElement('mx-icon-button');
  button.slot = 'actions';
  button.setAttribute('color', 'standard');
  button.setAttribute('aria-label', 'Add to favorites');
  button.append(createIcon('favorite'));
  item.append('Song title', artist, button);
  list.append(item);

  return list;
}

/** Ends the animations of the sheet and its slotted elements. */
async function settle({ host }: Sheet): Promise<void> {
  await nextFrame();
  await settleAnimations(host);
  await whenFontsReady();
  await nextFrame();
}

/**
 * Opens a modal sheet of a long list over the page, ends its motion, and takes
 * focus from the dialog, which draws a ring only with keyboard input before it.
 */
async function openModal(
  [width, height]: readonly [number, number] = PHONE,
  expanded = false,
): Promise<Sheet> {
  createPage();
  const sheet = await createSheet({ content: [createActions()] });
  await page.viewport(width, height);
  sheet.host.expanded = expanded;
  sheet.host.showModal();
  (deepActiveElement() as HTMLElement | null)?.blur();
  await settle(sheet);

  return sheet;
}

/** Compares the window with the baseline `name`. */
async function expectWindow(name: string): Promise<void> {
  await expect
    .element(page.getByTestId('frame'))
    .toMatchScreenshot(`${name}.png`);
}

describe('mx-bottom-sheet visual regression', () => {
  beforeAll(async () => {
    document.fonts.add(
      await new FontFace(ICON_FAMILY, `url(${navigationIconsFontUrl})`).load(),
    );
  });

  afterEach(async () => {
    await commands.emulateForcedColors(false);
    await page.viewport(1280, 720);
  });

  it('should match a collapsed modal sheet over a page (V1)', async () => {
    await openModal();
    await expectWindow('bottom-sheet-modal');
  });

  it('should match an expanded modal sheet (V2)', async () => {
    await openModal(PHONE, true);
    await expectWindow('bottom-sheet-modal-expanded');
  });

  it('should match a modal sheet in a wide window (V3)', async () => {
    await openModal(DESKTOP);
    await expectWindow('bottom-sheet-modal-wide');
  });

  it('should match a standard sheet over a page (V4)', async () => {
    createPage();
    const sheet = await createSheet({
      handle: false,
      content: [createPlayer()],
    });
    await page.viewport(...PHONE);
    sheet.host.show();
    (deepActiveElement() as HTMLElement | null)?.blur();
    await settle(sheet);
    await expectWindow('bottom-sheet-standard');
  });

  it('should match the handle under keyboard focus (V5)', async () => {
    const sheet = await openModal();
    await nextPaint();
    await userEvent.tab();
    expect(deepActiveElement()).toBe(sheet.handle);
    await settle(sheet);
    await expectWindow('bottom-sheet-handle-focused');
  });

  it('should match a modal sheet in forced colors (V6)', async () => {
    await commands.emulateForcedColors(true);
    await openModal();
    await expectWindow('bottom-sheet-modal-forced-colors');
  });
});
