/**
 * `mx-scroll-field` while a phone's browser enlarges every text: its numbers
 * and its own size stay (`repo:RD-293`). Chromium alone enlarges the text here.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { server } from 'vitest/browser';
import type ScrollField from '../../src/scroll-field/scroll-field.ts';
import { nextPaint, settleAnimations } from '../browser.ts';
import { enlargeText, restoreText } from '../enlarged-text.fixtures.ts';
import {
  createField,
  getScroller,
  getText,
  readMiddle,
  ROW,
} from './scroll-field.fixtures.ts';

/** The font sizes of Material's tokens for a number, in px. */
const CHOSEN_SIZE = 57;
const OTHER_SIZE = 45;

const LISTS = [
  { digits: 2, value: '30', attributes: { max: '59' } },
  { digits: 4, value: '2010', attributes: { min: '1990', max: '2030' } },
] as const;

/** The size of the font that an element's text is drawn in. */
function readFontSize(element: Element, pseudoElement?: string): number {
  return Number.parseFloat(getComputedStyle(element, pseudoElement).fontSize);
}

/** The height of the digits that a number draws. */
function readDigitsHeight(cell: HTMLElement): number {
  const { fontFamily, fontSize, fontWeight } = getComputedStyle(
    cell,
    '::before',
  );
  const context = document.createElement('canvas').getContext('2d')!;
  context.font = `${fontWeight} ${fontSize} ${fontFamily}`;
  const { actualBoundingBoxAscent, actualBoundingBoxDescent } =
    context.measureText(cell.dataset['text']!);

  return actualBoundingBoxAscent + actualBoundingBoxDescent;
}

function readField(field: ScrollField) {
  const { width, height } = field.getBoundingClientRect();

  return { width, height };
}

/** The chosen number, its row and the number below it. */
function readNumbers(field: ScrollField) {
  const scroller = getScroller(field);
  const chosen = scroller.querySelector<HTMLElement>('.chosen')!;
  const { bottom, height } = chosen.getBoundingClientRect();
  const below = [...scroller.querySelectorAll('div')].find(
    (cell) => Math.abs(cell.getBoundingClientRect().top - bottom) < 1,
  )!;

  return {
    middle: readMiddle(field),
    chosenSize: readFontSize(chosen, '::before'),
    belowSize: readFontSize(below, '::before'),
    digitsHeight: readDigitsHeight(chosen),
    lineHeight: Number.parseFloat(getComputedStyle(chosen).lineHeight),
    rowHeight: height,
  };
}

describe.runIf(server.browser === 'chromium')(
  'mx-scroll-field with every text enlarged (#1348)',
  () => {
    afterEach(restoreText);

    describe.each(LISTS)(
      'with numbers of $digits digits',
      ({ value, attributes }) => {
        it('should keep its scrolled numbers whole, in place and at their size at 200%', async () => {
          const field = await createField({ ...attributes, value });
          await enlargeText(100);
          const before = { ...readNumbers(field), ...readField(field) };

          await enlargeText(200);
          await settleAnimations(field);
          const after = { ...readNumbers(field), ...readField(field) };

          expect(after).toStrictEqual(before);
          expect(after).toMatchObject({
            middle: { text: value, offset: 0 },
            chosenSize: CHOSEN_SIZE,
            belowSize: OTHER_SIZE,
            lineHeight: ROW,
            rowHeight: ROW,
          });
          expect(after.digitsHeight).toBeLessThan(ROW);
        });

        it('should keep its typed number at the size of the scrolled one at 200%', async () => {
          const field = await createField({ ...attributes, value });
          await enlargeText(100);
          const before = readField(field);

          field.mode = 'input';
          await enlargeText(200);
          await nextPaint();

          expect(getText(field).value).toBe(value);
          expect(readFontSize(getText(field))).toBe(CHOSEN_SIZE);
          expect(readField(field)).toStrictEqual(before);
        });
      },
    );
  },
);
