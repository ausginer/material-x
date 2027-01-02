/**
 * `mx-modal-time-picker` while a phone's browser enlarges every text (T27,
 * `repo:RD-219` property 17): its texts grow and stay whole in a window of a
 * phone, and the separator keeps its size. Chromium alone enlarges the text
 * here.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { page, server } from 'vitest/browser';
import { nextFrame } from '../browser.ts';
import { enlargeText, restoreText } from '../enlarged-text.fixtures.ts';
import { nativeButton, openModalPicker } from './modal-time-picker.fixtures.ts';
import { getHour, getMinute, part } from './time-picker.fixtures.ts';

/** What layout may round of an enlarged line. */
const PIXEL = 0.5;
/** The height of a text's box is that of its font, in whole pixels. */
const FONT_PIXEL = 1;

const WINDOW = [412, 915] as const;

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
  'mx-modal-time-picker with every text enlarged (T27)',
  () => {
    afterEach(async () => {
      await restoreText();
      await page.viewport(1280, 720);
    });

    it.each([
      ['en-US', 'scroll', {}],
      ['en-US', 'input', {}],
      ['lt', 'scroll', { cancel: 'Atšaukti', confirm: 'Gerai' }],
      ['lt', 'input', { cancel: 'Atšaukti', confirm: 'Gerai' }],
    ])(
      'should draw its texts twice as large, each whole in its place, in %s and %s',
      async (lang, mode, texts) => {
        const picker = await openModalPicker({
          attributes: { lang, hourcycle: 'h12', mode },
          texts,
          window: WINDOW,
        });
        const { host, dialog } = picker;
        const choices = [...host.shadowRoot!.querySelectorAll('.choice')];
        const buttons = ['.cancel', '.confirm'].map((button) =>
          nativeButton(picker, button),
        );
        const drawn = [
          ...choices.map((choice) => choice.querySelector('.text')!),
          ...host.querySelectorAll('span'),
        ];
        const separator = part(host, '.separator');
        const read = () => ({
          texts: drawn.map((text) => textBoxOf(text).height),
          separator: textBoxOf(separator).height,
        });
        await enlargeText(100);
        const before = read();

        await enlargeText(200);
        await nextFrame();
        const after = read();
        const [am, pm] = choices.map(boxOf);
        const frame = boxOf(dialog);

        for (const [index, height] of before.texts.entries()) {
          expect(
            Math.abs(after.texts[index]! - 2 * height),
          ).toBeLessThanOrEqual(FONT_PIXEL);
        }

        expect(after.separator).toBe(before.separator);
        expect(
          [...choices, ...buttons].map((button, index) =>
            isInside(textBoxOf(drawn[index]!), boxOf(button)),
          ),
        ).toEqual([true, true, true, true]);
        expect(am!.width).toBe(pm!.width);
        expect(pm!.top).toBeGreaterThanOrEqual(am!.bottom);
        expect(boxOf(getHour(host)).width).toBeCloseTo(
          boxOf(getMinute(host)).width,
          1,
        );
        expect(
          [
            getHour(host),
            getMinute(host),
            ...choices,
            nativeButton(picker, '.switch'),
            ...buttons,
          ].map((element) => isInside(boxOf(element), frame)),
        ).toEqual(Array(7).fill(true));
        expect(isInside(frame, new DOMRect(0, 0, ...WINDOW))).toBe(true);
        expect([dialog.scrollWidth, dialog.scrollHeight]).toEqual([
          dialog.clientWidth,
          dialog.clientHeight,
        ]);
      },
    );
  },
);
