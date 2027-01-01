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

/** August 2025 has six weeks in `en-US`. */
const VALUE = { value: '2025-08-17' };

/** An open picker with every text at `percent` of its size. */
async function openEnlarged(
  percent: number,
  { window = PHONE, ...options }: PickerOptions,
): Promise<Picker> {
  // A new size of the window would end the emulation that enlarges the text.
  await page.viewport(...window);
  await enlargeText(percent);
  const picker = await openPicker({ ...options, window });
  await nextPaint();

  return picker;
}

/** The box of the text of `element`, with its whole lines. */
function textBoxOf(element: Element): DOMRect {
  const range = document.createRange();
  range.selectNodeContents(element);

  return range.getBoundingClientRect();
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
const headerLines = (picker: Picker) =>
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
        const picker = await openEnlarged(percent, {
          attributes: VALUE,
          window: size,
        });

        expect(Math.max(...shownDays(picker).map(offsetOfText))).toBeLessThan(
          2,
        );
      });

      it('should select the day whose number is pressed', async () => {
        const picker = await openEnlarged(percent, { attributes: VALUE });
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
          const picker = await openEnlarged(percent, {
            attributes: { ...VALUE, mode },
          });
          const { top } = picker.dialog.getBoundingClientRect();
          const [label, headline] = headerLines(picker);
          const end = part(picker, '.headline').getBoundingClientRect().bottom;

          expect(label!.top).toBeGreaterThanOrEqual(top);
          expect(headline!.top).toBeGreaterThanOrEqual(label!.bottom);
          expect(end).toBeGreaterThanOrEqual(headline!.bottom);
        },
      );

      it('should center each year in its pill', async () => {
        const picker = await openEnlarged(percent, { attributes: VALUE });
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
