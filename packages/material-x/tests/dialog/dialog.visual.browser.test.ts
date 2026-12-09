/**
 * `repo:RD-151`: `mx-dialog`'s visual rows, V1 to V8 of
 * `.plan/dialog-1/dialog-plan.md`.
 */
import '../../src/top-app-bar/top-app-bar.ts';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { commands, page, userEvent } from 'vitest/browser';
import { nextFrame, settleAnimations, whenFontsReady } from '../browser.ts';
import menuIconsFontUrl from '../support/fonts/menu-icons.ttf?url';
import switchIconsFontUrl from '../support/fonts/switch-icons.ttf?url';
import {
  createDialog,
  deepActiveElement,
  part,
  type Dialog,
  type DialogOptions,
} from './dialog.fixtures.ts';

/** The families of the vendored fonts that hold `delete` and `close`. */
const DELETE_FAMILY = 'Menu Icons';
const CLOSE_FAMILY = 'Switch Icons';

/** The page under the dialog: a top app bar and two paragraphs. */
function createPage(): HTMLElement {
  const frame = document.createElement('div');
  frame.dataset['testid'] = 'frame';
  frame.style.blockSize = '100vh';
  const bar = document.createElement('mx-top-app-bar');
  const headline = document.createElement('h1');
  headline.textContent = 'Drafts';
  bar.append(headline);
  frame.append(bar);

  for (const text of [
    'A draft of the quarterly report, last edited this morning.',
    'A draft of the release notes, last edited yesterday.',
  ]) {
    const paragraph = document.createElement('p');
    paragraph.style.margin = '16px';
    paragraph.textContent = text;
    frame.append(paragraph);
  }

  document.body.append(frame);
  return frame;
}

/** A form of text fields, as a full-screen dialog's content. */
function createForm(count: number): HTMLFormElement {
  const form = document.createElement('form');
  form.style.cssText =
    'display: flex; flex-direction: column; gap: 16px; padding-block: 16px;';

  for (const label of Array.from(
    { length: count },
    (_, index) =>
      ['Title', 'Location', 'Starts', 'Ends', 'Guests', 'Notes'][index % 6]!,
  )) {
    const field = document.createElement('mx-text-field');
    const text = document.createElement('span');
    text.slot = 'label';
    text.textContent = label;
    field.append(text);
    form.append(field);
  }

  return form;
}

/**
 * Opens the dialog, ends its entry, and takes focus from it: the slotted
 * element that took focus draws a ring only with keyboard input before it.
 */
async function openSettled(dialog: Dialog): Promise<void> {
  dialog.host.showModal();
  (deepActiveElement() as HTMLElement | null)?.blur();
  await settle(dialog);
}

/** Ends the animations of the dialog and its slotted elements. */
async function settle(dialog: Dialog): Promise<void> {
  await nextFrame();
  await Promise.all(
    [dialog.host, ...dialog.host.querySelectorAll('*')].map(
      async (element) => await settleAnimations(element as HTMLElement),
    ),
  );
  await whenFontsReady();
  await nextFrame();
}

/** V1: a basic dialog over the page. */
async function openBasic(options: DialogOptions = {}): Promise<Dialog> {
  await page.viewport(1200, 800);
  createPage();
  const dialog = await createDialog({
    content:
      'Your changes to this draft will be lost. The draft stays in the list until you delete it.',
    actions: ['Cancel', 'OK'],
    ...options,
  });

  if (dialog.icon) {
    dialog.icon.style.setProperty('--md-icon-font', `'${DELETE_FAMILY}'`);
  }

  await openSettled(dialog);
  return dialog;
}

/** V4: a full-screen dialog with a form, in a compact window. */
async function openFullScreen(fields = 4): Promise<Dialog> {
  await page.viewport(412, 915);
  createPage();
  const dialog = await createDialog({
    layout: 'full-screen',
    close: true,
    headline: 'New event',
    content: createForm(fields),
    actions: ['Save'],
  });
  dialog.close!.style.setProperty('--md-icon-font', `'${CLOSE_FAMILY}'`);
  await openSettled(dialog);
  return dialog;
}

/**
 * V5: V4 with its content scrolled under the header, and the fields at rest.
 * The wheel leaves the pointer at the content's centre, over a field, so the
 * pointer then moves to the headline.
 */
async function openScrolled(): Promise<Dialog> {
  const dialog = await openFullScreen(14);
  const content = part(dialog.host, '.content');
  await userEvent.wheel(content, { delta: { y: 100 } });
  await expect.poll(() => content.scrollTop).toBe(100);
  await userEvent.hover(dialog.headline!);
  await settle(dialog);
  return dialog;
}

describe('mx-dialog visual regression', () => {
  beforeAll(async () => {
    for (const [family, url] of [
      [DELETE_FAMILY, menuIconsFontUrl],
      [CLOSE_FAMILY, switchIconsFontUrl],
    ] as const) {
      // oxlint-disable-next-line no-await-in-loop -- two fonts, in order
      document.fonts.add(await new FontFace(family, `url(${url})`).load());
    }
  });

  afterEach(async () => {
    await commands.emulateForcedColors(false);
    await page.viewport(1280, 720);
  });

  it('should match a basic dialog over a page (V1)', async () => {
    await openBasic();

    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot('dialog-basic.png');
  });

  it('should match a basic dialog with an icon (V2)', async () => {
    await openBasic({ icon: true });

    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot('dialog-basic-icon.png');
  });

  it('should match a basic dialog right to left (V3)', async () => {
    await openBasic({ dir: 'rtl' });

    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot('dialog-basic-rtl.png');
  });

  it('should match a full-screen dialog with a form (V4)', async () => {
    const dialog = await openFullScreen();

    // The full-screen dialog fills the window, past the frame's margins.
    await expect
      .element(page.elementLocator(dialog.dialog))
      .toMatchScreenshot('dialog-full-screen.png');
  });

  it('should match a full-screen dialog scrolled under its header (V5)', async () => {
    const dialog = await openScrolled();

    // The full-screen dialog fills the window, past the frame's margins.
    await expect
      .element(page.elementLocator(dialog.dialog))
      .toMatchScreenshot('dialog-full-screen-scrolled.png');
  });

  it('should match a basic dialog over a full-screen one (V6)', async () => {
    const dialog = await openFullScreen();
    const basic = await createDialog({ actions: ['Keep editing', 'Discard'] });
    await openSettled(basic);

    // The full-screen dialog fills the window, past the frame's margins.
    await expect
      .element(page.elementLocator(dialog.dialog))
      .toMatchScreenshot('dialog-basic-over-full-screen.png');
  });

  it('should match a basic dialog in forced colors (V7)', async () => {
    await commands.emulateForcedColors(true);
    await openBasic();

    await expect
      .element(page.getByTestId('frame'))
      .toMatchScreenshot('dialog-basic-forced-colors.png');
  });

  it('should match a scrolled full-screen dialog in forced colors (V8)', async () => {
    await commands.emulateForcedColors(true);
    const dialog = await openScrolled();

    // The full-screen dialog fills the window, past the frame's margins.
    await expect
      .element(page.elementLocator(dialog.dialog))
      .toMatchScreenshot('dialog-full-screen-scrolled-forced-colors.png');
  });
});
