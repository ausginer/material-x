/**
 * `mx-time-picker` while a phone's browser enlarges every text (T27,
 * `repo:RD-219` property 17): its own texts grow and stay whole, and the
 * separator keeps its size and its place in the middle of the digits. The numbers are `mx-scroll-field`'s. Chromium alone
 * enlarges the text here.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { page, server } from 'vitest/browser';
import {
  captureEnlarged,
  enlargeText,
  restoreText,
} from '../enlarged-text.fixtures.ts';
import {
  createPicker,
  getHour,
  getMinute,
  getSwitcher,
  part,
  readDrawnMiddles,
} from './time-picker.fixtures.ts';

/** What layout may round of an enlarged line. */
const PIXEL = 0.5;
/** The height of a text's box is that of its font, in whole pixels. */
const FONT_PIXEL = 1;

const boxOf = (element: Element) => element.getBoundingClientRect();

/** The box that the characters of `element` take. */
function textBoxOf(element: Element): DOMRect {
  const range = document.createRange();
  range.selectNodeContents(element);

  return range.getBoundingClientRect();
}

function isInside(inner: DOMRect, outer: DOMRect): boolean {
  return (
    inner.left >= outer.left - PIXEL &&
    inner.right <= outer.right + PIXEL &&
    inner.top >= outer.top - PIXEL &&
    inner.bottom <= outer.bottom + PIXEL
  );
}

describe.runIf(server.browser === 'chromium')(
  'mx-time-picker with every text enlarged (T27)',
  () => {
    afterEach(async () => {
      await restoreText();
      await page.viewport(1280, 720);
    });

    it.each(['en-US', 'lt'])(
      'should draw its texts twice as large, each whole in its place, in %s',
      async (lang) => {
        await page.viewport(412, 915);
        const picker = await createPicker({
          lang,
          hourcycle: 'h12',
          value: '07:30',
        });
        picker.innerHTML = '<span slot="support">Every weekday</span>';
        const choices = [...picker.shadowRoot!.querySelectorAll('.choice')];
        const texts = choices.map((choice) => choice.querySelector('.text')!);
        const support = picker.querySelector('span')!;
        const separator = part(picker, '.separator');
        const read = () => ({
          texts: [...texts, support].map((text) => textBoxOf(text).height),
          separator: textBoxOf(separator).height,
        });
        await enlargeText(100);
        const before = read();

        await enlargeText(200);
        const after = read();
        const [am, pm] = choices.map(boxOf);
        const host = boxOf(picker);

        for (const [index, height] of before.texts.entries()) {
          expect(
            Math.abs(after.texts[index]! - 2 * height),
          ).toBeLessThanOrEqual(FONT_PIXEL);
        }

        expect(after.separator).toBe(before.separator);
        expect(
          texts.map((text, index) =>
            isInside(textBoxOf(text), boxOf(choices[index]!)),
          ),
        ).toEqual([true, true]);
        expect(am!.width).toBe(pm!.width);
        expect(pm!.top).toBeGreaterThanOrEqual(am!.bottom);
        expect(boxOf(getSwitcher(picker)).top).toBeGreaterThanOrEqual(
          pm!.bottom,
        );
        expect(boxOf(getHour(picker)).width).toBeCloseTo(
          boxOf(getMinute(picker)).width,
          1,
        );
        expect(
          [am!, pm!, boxOf(getSwitcher(picker)), textBoxOf(support)].map(
            (box) => isInside(box, host),
          ),
        ).toEqual([true, true, true, true]);
      },
    );

    it('should keep the dots of the separator in the middle of the digits', async () => {
      await page.viewport(412, 915);
      // A typed field shows one number, so none beside it is in the reading.
      const picker = await createPicker({
        lang: 'en-US',
        value: '11:11',
        mode: 'input',
      });
      await enlargeText(200);

      const { hour, separator, minute } = await readDrawnMiddles(
        picker,
        60,
        captureEnlarged,
      );

      expect(Math.abs(separator - hour)).toBeLessThanOrEqual(FONT_PIXEL);
      expect(Math.abs(separator - minute)).toBeLessThanOrEqual(FONT_PIXEL);
    });
  },
);
