/** `repo:RD-219`: the visual rows of `mx-time-picker`. */
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { commands, page, userEvent } from 'vitest/browser';
import type TimePicker from '../../src/time-picker/time-picker.ts';
import {
  nextFrame,
  nextPaint,
  settleAnimations,
  whenFontsReady,
} from '../browser.ts';
import iconsFontUrl from '../support/fonts/time-picker-icons.ttf?url';
import {
  createPicker,
  readFocus,
  type Attributes,
} from './time-picker.fixtures.ts';

/** The family of `time-picker-icons.ttf`. */
const ICON_FAMILY = 'Time Picker Icons';

const H12: Attributes = { lang: 'en-US', value: '07:30' };
const H24: Attributes = { lang: 'de', value: '19:30' };
const TYPED: Attributes = { mode: 'input' };
const SUPPORT = '<span slot="support">Choose a later time</span>';

/** Adds a captured box with a picker for each of `cases`. */
async function createPickers(
  name: string,
  cases: ReadonlyArray<readonly [attributes: Attributes, support?: string]>,
): Promise<readonly TimePicker[]> {
  const box = document.createElement('div');
  box.className = 'mx-test-fixture';
  box.dataset['testid'] = name;
  // The fields and a period are white, and stand on a page that isn't.
  box.style.cssText =
    'display: grid; gap: 16px; inline-size: 340px; background: rgb(230 230 230);';
  box.style.setProperty('--md-icon-font', `'${ICON_FAMILY}'`);
  document.body.append(box);
  const pickers: TimePicker[] = [];

  for (const [attributes, support = ''] of cases) {
    // oxlint-disable-next-line no-await-in-loop -- in the order of the cases
    const picker = await createPicker(attributes, box);
    picker.innerHTML = support;
    pickers.push(picker);
  }

  await whenFontsReady();
  await nextPaint();

  return pickers;
}

async function capture(
  name: string,
  pickers: readonly TimePicker[],
): Promise<void> {
  for (const picker of pickers) {
    // oxlint-disable-next-line no-await-in-loop -- one picker at a time
    await settleAnimations(picker);
  }

  await nextFrame();
  await expect.element(page.getByTestId(name)).toMatchScreenshot(`${name}.png`);
}

describe('time picker visual regression', () => {
  beforeAll(async () => {
    document.fonts.add(
      await new FontFace(ICON_FAMILY, `url(${iconsFontUrl})`).load(),
    );
  });

  afterEach(async () => {
    await commands.emulateForcedColors(false);
  });

  it.each([
    ['scrolled', 'time-picker-scroll', {}],
    ['typed', 'time-picker-input', TYPED],
  ])(
    'should match the %s picker in 12 and in 24 hours',
    async (_, name, attributes) => {
      const pickers = await createPickers(name, [
        [{ ...H12, ...attributes }],
        [{ ...H24, ...attributes }],
      ]);

      await capture(name, pickers);
    },
  );

  it('should match an error with its message', async () => {
    const name = 'time-picker-error';
    const pickers = await createPickers(name, [
      [{ ...H12, ...TYPED, error: '' }, SUPPORT],
    ]);

    await capture(name, pickers);
  });

  it('should match the disabled picker', async () => {
    const name = 'time-picker-disabled';
    const pickers = await createPickers(name, [
      [{ ...H12, disabled: '' }, SUPPORT],
    ]);

    await capture(name, pickers);
  });

  it('should match the keyboard focus on the hour', async () => {
    const name = 'time-picker-focused-hour';
    const pickers = await createPickers(name, [[H12]]);
    await userEvent.tab();
    expect(readFocus(pickers[0]!)).toBe('hour');

    await capture(name, pickers);
  });

  it('should match the picker in forced colors, also typed with an error and disabled', async () => {
    const name = 'time-picker-forced-colors';
    const pickers = await createPickers(name, [
      [H12],
      [{ ...H12, ...TYPED, error: '' }, SUPPORT],
      [{ ...H12, disabled: '' }, SUPPORT],
    ]);
    await commands.emulateForcedColors(true);

    await capture(name, pickers);
  });
});
