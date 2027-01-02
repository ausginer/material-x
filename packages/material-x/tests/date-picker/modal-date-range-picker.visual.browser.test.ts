/**
 * `repo:RD-218`: `mx-modal-date-range-picker`'s visual rows, over a white page.
 */
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { commands, page, userEvent } from 'vitest/browser';
import {
  nextFrame,
  nextPaint,
  settleAnimations,
  whenFontsReady,
} from '../browser.ts';
import iconsFontUrl from '../support/fonts/date-picker-icons.ttf?url';
import closeFontUrl from '../support/fonts/search-icons.ttf?url';
import {
  deepActiveElement,
  open,
  part,
  type PickerOptions,
} from './modal-date-picker.fixtures.ts';
import {
  createRange,
  typeRange,
  type Range,
} from './modal-date-range-picker.fixtures.ts';

/** The family of `date-picker-icons.ttf`. */
const ICON_FAMILY = 'Date Picker Icons';
/** The family of `search-icons.ttf`, which has the `close` icon. */
const CLOSE_FAMILY = 'Search Icons';

/** From a day in the middle of a week to one in the next month. */
const TWO_MONTHS = { start: '2025-08-07', end: '2025-09-09' };

/** Ends the animations of the picker and its elements, and takes the focus. */
async function settle({ host }: Range): Promise<void> {
  await settleAnimations(host);
  await whenFontsReady();
  await nextFrame();
}

/**
 * An open picker over a white page as large as the window, with no focus, so
 * that a row shows the states that it gives itself.
 */
async function openOver(options: PickerOptions): Promise<Range> {
  const frame = document.createElement('div');
  frame.dataset['testid'] = 'frame';
  frame.style.cssText = 'position: fixed; inset: 0; background: white;';
  document.body.append(frame);
  const picker = await createRange(options);
  picker.host.style.setProperty('--md-icon-font', `'${ICON_FAMILY}'`);
  part(picker, '.close').style.setProperty(
    '--md-icon-font',
    `'${CLOSE_FAMILY}'`,
  );
  // A caret blinks.
  picker.host.style.caretColor = 'transparent';
  await open(picker);
  (deepActiveElement() as HTMLElement | null)?.blur();
  await settle(picker);

  return picker;
}

/** Compares the window with the baseline `name`. */
async function expectWindow(name: string): Promise<void> {
  await expect
    .element(page.getByTestId('frame'))
    .toMatchScreenshot(`modal-date-range-picker-${name}.png`);
}

describe('mx-modal-date-range-picker visual regression', () => {
  beforeAll(async () => {
    for (const font of await Promise.all([
      new FontFace(ICON_FAMILY, `url(${iconsFontUrl})`).load(),
      new FontFace(CLOSE_FAMILY, `url(${closeFontUrl})`).load(),
    ])) {
      document.fonts.add(font);
    }
  });

  afterEach(async () => {
    await commands.emulateForcedColors(false);
    await page.viewport(1280, 720);
  });

  describe.each(['full-screen', 'basic'])('%s', (layout) => {
    it.each(['ltr', 'rtl'])(
      'should match a range over two months, %s',
      async (dir) => {
        const picker = await openOver({
          attributes: { ...TWO_MONTHS, layout, dir },
        });
        // Half a month, which shows both ends in each layout.
        part(picker, '.months').scrollTop += layout === 'basic' ? 168 : 48;
        await nextPaint();
        await expectWindow(`${layout}-${dir}`);
      },
    );

    it('should match the input view', async () => {
      await openOver({ attributes: { ...TWO_MONTHS, layout, mode: 'input' } });
      await expectWindow(`${layout}-input`);
    });
  });

  it('should match a range of one day, which is today, with disabled days', async () => {
    await openOver({
      attributes: {
        start: '2025-08-20',
        end: '2025-08-20',
        min: '2025-08-05',
      },
    });
    await expectWindow('one-day');
  });

  it('should match the input view with an error', async () => {
    const picker = await openOver({
      attributes: { mode: 'input', layout: 'basic' },
    });
    await typeRange(picker, '08/17/2025', '08/16/2025');
    await userEvent.keyboard('{Enter}');
    await settle(picker);
    await expectWindow('input-error');
  });

  it('should match the years', async () => {
    const picker = await openOver({ attributes: TWO_MONTHS });
    part(picker, '.day[tabindex="0"]').focus();
    await userEvent.keyboard('{Shift>}y{/Shift}');
    (deepActiveElement() as HTMLElement).blur();
    await settle(picker);
    await expectWindow('years');
  });

  it('should match the ends, the days between and today in forced colors', async () => {
    await commands.emulateForcedColors(true);
    await openOver({
      attributes: {
        start: '2025-08-07',
        end: '2025-08-19',
        min: '2025-08-03',
        layout: 'basic',
      },
    });
    await expectWindow('forced-colors');
  });
});
