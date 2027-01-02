/**
 * The date pickers' dialogs while a phone's browser enlarges every text:
 * `repo:RD-218` property 22, DP-78 of
 * `.plan/date-pickers-2/date-pickers-2-plan.md` (#1383). Chromium alone
 * enlarges the text here.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { commands, page, server } from 'vitest/browser';
import { nextPaint } from '../browser.ts';
import { enlargeText, restoreText } from '../enlarged-text.fixtures.ts';
import {
  LOW,
  openPicker,
  part,
  PHONE,
  selectedDays,
  shownDays,
  type Picker,
  type PickerOptions,
} from './modal-date-picker.fixtures.ts';
import {
  drawnDays,
  ends,
  isInView,
  openRange,
  RANGE,
  type Range,
} from './modal-date-range-picker.fixtures.ts';

/** August 2025 has six weeks in `en-US`. */
const VALUE = { value: '2025-08-17' };

/** What `openOne` opens, with every text at `percent` of its size. */
async function openEnlarged<T>(
  percent: number,
  { window = PHONE, ...options }: PickerOptions,
  openOne: (options: PickerOptions) => Promise<T>,
): Promise<T> {
  // A new size of the window would end the emulation that enlarges the text.
  await page.viewport(...window);
  await enlargeText(percent);
  const picker = await openOne({ ...options, window });
  await nextPaint();

  return picker;
}

/** The box of the text of `element`, with its whole lines. */
function textBoxOf(element: Element): DOMRect {
  const range = document.createRange();
  range.selectNodeContents(element);

  return range.getBoundingClientRect();
}

/** Expects the header's texts inside the dialog, one under the other. */
function expectHeaderApart(picker: Picker | Range): void {
  const { top } = picker.dialog.getBoundingClientRect();
  const [label, headline] = headerLines(picker);
  const end = part(picker, '.headline').getBoundingClientRect().bottom;

  expect(label!.top).toBeGreaterThanOrEqual(top);
  expect(headline!.top).toBeGreaterThanOrEqual(label!.bottom);
  expect(end).toBeGreaterThanOrEqual(headline!.bottom);
}

const middleOf = ({ top, bottom }: DOMRect) => (top + bottom) / 2;

/** How far the text of `element` is from the middle of its box, in px. */
const offsetOfText = (element: Element) =>
  Math.abs(
    middleOf(textBoxOf(element)) - middleOf(element.getBoundingClientRect()),
  );

/** Presses the middle of the text of `element`. */
async function pressText(element: Element): Promise<void> {
  const box = textBoxOf(element);
  await commands.pointerPress((box.left + box.right) / 2, middleOf(box));
  await commands.pointerRelease();
}

/** The lines of the header's texts, from the top. */
const headerLines = (picker: Picker | Range) =>
  [picker.host.querySelector('[slot=label]')!, part(picker, '.date')].map(
    textBoxOf,
  );

describe.runIf(server.browser === 'chromium')(
  'mx-modal-date-picker with enlarged text (DP-78)',
  () => {
    afterEach(async () => {
      await restoreText();
    });

    describe.each([130, 200])('at %d%%', (percent) => {
      it.each([
        ['an upright phone', PHONE],
        ['a phone on its side', LOW],
      ])('should center each number in its cell on %s', async (_name, size) => {
        const picker = await openEnlarged(
          percent,
          {
            attributes: VALUE,
            window: size,
          },
          openPicker,
        );

        expect(Math.max(...shownDays(picker).map(offsetOfText))).toBeLessThan(
          2,
        );
      });

      it('should select the day whose number is pressed', async () => {
        const picker = await openEnlarged(
          percent,
          { attributes: VALUE },
          openPicker,
        );
        const pressed: unknown[] = [];

        for (const day of shownDays(picker)) {
          // oxlint-disable-next-line no-await-in-loop -- one press at a time
          await pressText(day);
          pressed.push(...selectedDays(picker));
        }

        expect(pressed).toEqual(
          shownDays(picker).map(({ ariaLabel }) => ariaLabel),
        );
      });

      it.each(['calendar', 'input'])(
        'should keep the header’s texts inside the dialog and apart, with mode %s',
        async (mode) => {
          const picker = await openEnlarged(
            percent,
            {
              attributes: { ...VALUE, mode },
            },
            openPicker,
          );
          expectHeaderApart(picker);
        },
      );

      it.each([520, 460, 400])(
        'should keep the header’s texts apart and the actions below the days in a window of 412 by %d (#1415)',
        async (height) => {
          const picker = await openEnlarged(
            percent,
            { attributes: VALUE, window: [412, height] },
            openPicker,
          );
          const days = shownDays(picker).at(-1)!.getBoundingClientRect();
          const actions = part(picker, '.actions').getBoundingClientRect();

          expectHeaderApart(picker);
          expect(actions.top).toBeGreaterThanOrEqual(days.bottom);
        },
      );

      it('should center each year in its pill', async () => {
        const picker = await openEnlarged(
          percent,
          { attributes: VALUE },
          openPicker,
        );
        part(picker, '.year-button').click();
        await nextPaint();
        const years = [
          ...picker.host.shadowRoot!.querySelectorAll('.year:not([hidden])'),
        ];

        expect(Math.max(...years.map(offsetOfText))).toBeLessThan(2);
      });
    });
  },
);

describe.runIf(server.browser === 'chromium')(
  'mx-modal-date-range-picker with enlarged text (DP-78)',
  () => {
    afterEach(async () => {
      await restoreText();
    });

    describe.each([130, 200])('at %d%%', (percent) => {
      it('should center each number in its cell, and select the day whose number is pressed', async () => {
        const picker = await openEnlarged(percent, {}, openRange);
        const days = drawnDays(picker).filter((day) => isInView(picker, day));
        const pressed: unknown[] = [];

        // A few days of each column. Each is earlier than the one before, so that
        // its press starts a selection.
        const some = days.toReversed().filter((_day, index) => index % 4 === 0);

        for (const day of some) {
          // oxlint-disable-next-line no-await-in-loop -- one press at a time
          await pressText(day);
          pressed.push(...ends(picker));
        }

        expect(days.length).toBeGreaterThan(31);
        expect(Math.max(...days.map(offsetOfText))).toBeLessThan(2);
        expect(pressed).toEqual(some.map(({ ariaLabel }) => ariaLabel));
      });

      it.each([
        ['full-screen', 'calendar'],
        ['full-screen', 'input'],
        ['basic', 'calendar'],
        ['basic', 'input'],
      ])(
        'should keep the header’s texts inside the dialog and apart, with layout %s and mode %s',
        async (layout, mode) => {
          const picker = await openEnlarged(
            percent,
            { attributes: { ...RANGE, layout, mode } },
            openRange,
          );
          expectHeaderApart(picker);
        },
      );

      it.each([
        ['full-screen', 300],
        ['full-screen', 260],
        ['basic', 300],
        ['basic', 260],
      ])(
        'should keep the header’s texts inside the dialog and apart, with layout %s in a window of 412 by %d',
        async (layout, height) => {
          const picker = await openEnlarged(
            percent,
            { attributes: { ...RANGE, layout }, window: [412, height] },
            openRange,
          );

          expectHeaderApart(picker);
        },
      );
    });
  },
);
