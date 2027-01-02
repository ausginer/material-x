/**
 * `repo:RD-218`: `mx-modal-date-picker`'s visual rows, over a white page.
 */
import theme from '@ydinjs/tproc/theme.js';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { commands, page, userEvent } from 'vitest/browser';
import {
  clickCentre,
  nextFrame,
  nextPaint,
  settleAnimations,
  whenFontsReady,
} from '../browser.ts';
import iconsFontUrl from '../support/fonts/date-picker-icons.ttf?url';
import {
  createPicker,
  dayOf,
  deepActiveElement,
  LOW,
  nativeInput,
  open,
  part,
  shownMonth,
  type Picker,
  type PickerOptions,
} from './modal-date-picker.fixtures.ts';

/** The family of `date-picker-icons.ttf`. */
const ICON_FAMILY = 'Date Picker Icons';

const VALUE = { value: '2025-08-13' };
/** The days that can be chosen begin and end inside the month. */
const BOUNDS = { ...VALUE, min: '2025-08-05', max: '2025-08-27' };

/** Ends the animations of the picker and its elements, and takes the focus. */
async function settle({ host }: Picker): Promise<void> {
  await settleAnimations(host);
  await whenFontsReady();
  await nextFrame();
}

/**
 * An open picker over a white page as large as the window, with no focus, so
 * that a row shows the states that it gives itself.
 */
async function openOver(options: PickerOptions = {}): Promise<Picker> {
  const frame = document.createElement('div');
  frame.dataset['testid'] = 'frame';
  frame.style.cssText = 'position: fixed; inset: 0; background: white;';
  document.body.append(frame);
  const picker = await createPicker(options);
  picker.host.style.setProperty('--md-icon-font', `'${ICON_FAMILY}'`);
  // A caret blinks.
  picker.host.style.caretColor = 'transparent';
  await open(picker);
  (deepActiveElement() as HTMLElement | null)?.blur();
  await settle(picker);

  return picker;
}

/**
 * Draws `element` in a layer of its own, which the browser rasterizes whole.
 * Chromium rasterizes a focus ring's curved edge by the area that it draws
 * again, and which area that is when the focus adds the ring depends on time.
 */
async function drawWhole(element: HTMLElement): Promise<void> {
  element.style.willChange = 'transform';
  await nextPaint();
}

/** Compares the window with the baseline `name`. */
async function expectWindow(name: string): Promise<void> {
  await expect
    .element(page.getByTestId('frame'))
    .toMatchScreenshot(`modal-date-picker-${name}.png`);
}

describe('mx-modal-date-picker visual regression', () => {
  beforeAll(async () => {
    document.fonts.add(
      await new FontFace(ICON_FAMILY, `url(${iconsFontUrl})`).load(),
    );
  });

  afterEach(async () => {
    await commands.pointerRelease().catch(() => {});
    await commands.emulateForcedColors(false);
    await page.viewport(1280, 720);
  });

  it('should match the calendar with a selected day, today and disabled days', async () => {
    await openOver({ attributes: BOUNDS });
    await expectWindow('calendar');
  });

  it('should match the calendar in the page’s dark colors', async () => {
    const picker = await openOver({ attributes: BOUNDS });

    for (const [name, color] of Object.entries(theme.schemes.dark)) {
      picker.host.style.setProperty(
        `--md-sys-color-${name.replaceAll(/[A-Z]/gu, (letter) => `-${letter.toLowerCase()}`)}`,
        color,
      );
    }

    await settle(picker);
    await expectWindow('calendar-dark');
  });

  it('should match the calendar with no date', async () => {
    await openOver();
    await expectWindow('empty');
  });

  it.each([
    ['four', '2026-02-11'],
    ['six', '2026-08-12'],
  ])('should match a month of %s weeks', async (weeks, value) => {
    await openOver({ attributes: { value } });
    await expectWindow(`${weeks}-weeks`);
  });

  it('should match the calendar right to left', async () => {
    await openOver({ attributes: { ...BOUNDS, dir: 'rtl' } });
    await expectWindow('calendar-rtl');
  });

  it.each([
    ['ordinary', 6],
    ['today', 20],
    ['selected', 13],
  ])('should match a hovered day, %s', async (kind, day) => {
    const picker = await openOver({ attributes: BOUNDS });
    await userEvent.hover(dayOf(picker, day));
    await expectWindow(`day-${kind}-hovered`);
  });

  it.each([
    ['ordinary', 6],
    ['today', 20],
    ['selected', 13],
    ['disabled', 4],
  ])('should match a focused day, %s', async (kind, day) => {
    const picker = await openOver({ attributes: BOUNDS });
    dayOf(picker, day).focus();
    // A key makes the focus visible, and leaves it where it is.
    await userEvent.keyboard('{Shift}');
    await drawWhole(shownMonth(picker));
    expect(deepActiveElement()).toBe(dayOf(picker, day));
    await expectWindow(`day-${kind}-focused`);
  });

  it('should match a pressed day', async () => {
    const picker = await openOver({ attributes: BOUNDS });
    const { left, top } = dayOf(picker, 6).getBoundingClientRect();
    await commands.pointerPress(left + 24, top + 24);
    await expectWindow('day-pressed');
  });

  it('should match the years, one focused and one hovered', async () => {
    const picker = await openOver({ attributes: VALUE });
    await clickCentre(part(picker, '.year-button'));
    await userEvent.keyboard('{ArrowRight}{ArrowLeft}');
    await userEvent.hover(deepActiveElement()!.nextElementSibling!);
    await settle(picker);
    await drawWhole(part(picker, '.years'));
    await expectWindow('years');
  });

  it('should match the input view', async () => {
    await openOver({ attributes: { ...BOUNDS, mode: 'input' } });
    await expectWindow('input');
  });

  it('should match the input view with an error', async () => {
    const picker = await openOver({
      attributes: { ...BOUNDS, mode: 'input' },
    });
    await userEvent.fill(nativeInput(picker), '08/31/2025');
    // A press on the button would still fade in the image.
    await userEvent.keyboard('{Enter}');
    await settle(picker);
    await expectWindow('input-error');
  });

  it.each(['ltr', 'rtl'])(
    'should match the header beside the calendar, %s',
    async (dir) => {
      await openOver({
        attributes: { value: '2026-08-12', dir },
        window: LOW,
      });
      await expectWindow(`low-${dir}`);
    },
  );

  it('should match the input view and the stacked actions in a low window', async () => {
    await openOver({
      attributes: { ...BOUNDS, mode: 'input' },
      texts: { cancel: 'Leave without a date', confirm: 'Take the date' },
      window: LOW,
    });
    await expectWindow('low-input-stacked');
  });

  it('should match the calendar in forced colors', async () => {
    await commands.emulateForcedColors(true);
    await openOver({ attributes: BOUNDS });
    await expectWindow('calendar-forced-colors');
  });

  it('should match the marked year in forced colors', async () => {
    await commands.emulateForcedColors(true);
    const picker = await openOver({ attributes: VALUE });
    await clickCentre(part(picker, '.year-button'));
    await settle(picker);
    await expectWindow('years-forced-colors');
  });
});
