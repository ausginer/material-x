/** `repo:RD-219`: the visual rows of `mx-modal-time-picker` with the dial. */
import { beforeAll, describe, expect, it } from 'vitest';
import { commands, page, userEvent } from 'vitest/browser';
import { clickCentre, nextPaint, whenFontsReady } from '../browser.ts';
import { TAB } from '../focus-indicator.ts';
import iconsFontUrl from '../support/fonts/time-picker-icons.ttf?url';
import {
  createModalPicker,
  finish,
  open,
  type Picker,
} from './modal-time-picker.fixtures.ts';
import { part, readFocus, type Attributes } from './time-picker.fixtures.ts';

/** The family of `time-picker-icons.ttf`. */
const ICON_FAMILY = 'Time Picker Icons';

const WINDOWS = {
  vertical: [412, 560],
  horizontal: [680, 460],
} as const;

async function openDial(
  orientation: keyof typeof WINDOWS,
  attributes: Attributes,
): Promise<Picker> {
  const picker = await createModalPicker({
    attributes,
    window: WINDOWS[orientation],
  });
  picker.host.style.setProperty('--md-icon-font', `'${ICON_FAMILY}'`);
  await open(picker);

  return picker;
}

async function capture(name: string, picker: Picker): Promise<void> {
  await commands.pointerMove(0, 0, 1);
  await finish(picker);
  await whenFontsReady();
  await nextPaint();
  await expect
    .element(page.elementLocator(picker.dialog))
    .toMatchScreenshot(`${name}.png`);
}

describe('modal time picker visual regression', () => {
  beforeAll(async () => {
    document.fonts.add(
      await new FontFace(ICON_FAMILY, `url(${iconsFontUrl})`).load(),
    );
  });

  it.each([
    ['vertical', '12', { lang: 'en-US', value: '07:30' }],
    ['vertical', '24', { lang: 'de', value: '19:30' }],
    ['horizontal', '12', { lang: 'en-US', value: '07:30' }],
    ['horizontal', '24', { lang: 'de', value: '19:30' }],
  ] as const)(
    'should match the %s dial in %s hours',
    async (orientation, hours, attributes) => {
      const picker = await openDial(orientation, attributes);

      await capture(`modal-time-picker-dial-${orientation}-${hours}`, picker);
    },
  );

  it('should match the minutes, with the hand between two numbers', async () => {
    const picker = await openDial('vertical', { lang: 'de', value: '19:07' });
    await clickCentre(part(picker.host, '.minute-toggle'));

    await capture('modal-time-picker-dial-minutes', picker);
  });

  it('should match the keyboard focus on the dial', async () => {
    const picker = await openDial('vertical', {
      lang: 'en-US',
      value: '07:30',
    });

    for (let stop = 0; stop < 3; stop += 1) {
      // oxlint-disable-next-line no-await-in-loop -- one key after another
      await userEvent.keyboard(TAB);
    }

    expect(readFocus(picker.host)).toBe('range');
    await capture('modal-time-picker-dial-focused', picker);
  });
});
