/**
 * `repo:RD-152`: `mx-snackbar`'s visual rows, V1 to V8 of
 * `.plan/snackbar-1/snackbar-plan.md`. Each row captures the container, so
 * the layouts' placement doesn't change it.
 */
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { commands, page, userEvent } from 'vitest/browser';
import { nextFrame, settleAnimations, whenFontsReady } from '../browser.ts';
import { TAB } from '../focus-indicator.ts';
import switchIconsFontUrl from '../support/fonts/switch-icons.ttf?url';
import {
  createSnackbar,
  type Snackbar,
  type SnackbarOptions,
} from './snackbar.fixtures.ts';

/** The family of the vendored font that holds `close`. */
const CLOSE_FAMILY = 'Switch Icons';

/** Ends the animations of the snackbar and its slotted elements. */
async function settle(snackbar: Snackbar): Promise<void> {
  await nextFrame();
  await Promise.all(
    [snackbar.host, ...snackbar.host.querySelectorAll('*')].map(
      async (element) => await settleAnimations(element as HTMLElement),
    ),
  );
  await whenFontsReady();
  await nextFrame();
}

/** Opens a snackbar in a 1200×800 window, and ends its entry. */
async function openSnackbar(options: SnackbarOptions = {}): Promise<Snackbar> {
  await page.viewport(1200, 800);
  const snackbar = await createSnackbar(options);
  snackbar.close?.style.setProperty('--md-icon-font', `'${CLOSE_FAMILY}'`);
  snackbar.host.show();
  await settle(snackbar);
  return snackbar;
}

/** Two lines in Material's compact snackbar, in a 412px window. */
async function openCompact(action?: string): Promise<Snackbar> {
  await page.viewport(412, 915);
  const snackbar = await createSnackbar({
    layout: 'stretch',
    text: 'Your photo has been archived to the album that your team shares',
    ...(action && { action }),
  });
  snackbar.host.show();
  await settle(snackbar);
  return snackbar;
}

async function capture(snackbar: Snackbar, name: string): Promise<void> {
  await expect
    .element(page.elementLocator(snackbar.container))
    .toMatchScreenshot(name);
}

describe('mx-snackbar visual regression', () => {
  beforeAll(async () => {
    document.fonts.add(
      await new FontFace(CLOSE_FAMILY, `url(${switchIconsFontUrl})`).load(),
    );
  });

  afterEach(async () => {
    await commands.emulateForcedColors(false);
    await page.viewport(1280, 720);
  });

  it('should match a single line (V1)', async () => {
    await capture(await openSnackbar({ action: null }), 'snackbar-single.png');
  });

  it('should match a single line with an action (V2)', async () => {
    await capture(await openSnackbar(), 'snackbar-action.png');
  });

  it('should match two lines with an action in a 412px window (V3)', async () => {
    await capture(await openCompact(), 'snackbar-two-lines.png');
  });

  it('should match two lines with a long action below the text (V4)', async () => {
    await capture(
      await openCompact('Open the album of archived photos'),
      'snackbar-long-action.png',
    );
  });

  it('should match a single line with an action and a close button (V5)', async () => {
    await capture(await openSnackbar({ close: true }), 'snackbar-close.png');
  });

  it('should match V5 right to left (V6)', async () => {
    await capture(
      await openSnackbar({ close: true, dir: 'rtl' }),
      'snackbar-close-rtl.png',
    );
  });

  it('should match V5 with the action focused by a real Tab (V7)', async () => {
    const snackbar = await openSnackbar({ close: true });
    await userEvent.keyboard(TAB);
    await settle(snackbar);

    await capture(snackbar, 'snackbar-action-focused.png');
  });

  it('should match V5 in forced colors (V8)', async () => {
    await commands.emulateForcedColors(true);

    await capture(
      await openSnackbar({ close: true }),
      'snackbar-close-forced-colors.png',
    );
  });
});
