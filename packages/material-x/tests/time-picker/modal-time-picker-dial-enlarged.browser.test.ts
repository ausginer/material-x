/**
 * The dial's numbers while the user has enlarged the text (T27, `repo:RD-219`
 * property 17). Chromium alone emulates the user's text size, which a page reads
 * in `env(preferred-text-scale)` once its `text-scale` meta element asks for it.
 */
import { afterEach, describe, expect, it, onTestFinished } from 'vitest';
import { cdp, page, server } from 'vitest/browser';
import { nextFrame, nextPaint } from '../browser.ts';
import { enlargeText, restoreText } from '../enlarged-text.fixtures.ts';
import {
  finish,
  openModalPicker,
  type Picker,
} from './modal-time-picker.fixtures.ts';
import { part } from './time-picker.fixtures.ts';

const WINDOW = [412, 915] as const;

/** Makes `scale` the user's text size. */
async function setUserScale(scale: number): Promise<void> {
  await cdp().send('Emulation.setEmulatedOSTextScale', { scale });
  await nextPaint();
}

/** Lets the page read the user's text size. */
function tellScale(): void {
  const meta = document.createElement('meta');
  meta.name = 'text-scale';
  meta.content = 'scale';
  document.head.append(meta);
  onTestFinished(() => meta.remove());
}

/** The height of a digit, as a part of the height of its font. */
function readDigitHeight(text: Element): number {
  const context = document.createElement('canvas').getContext('2d')!;
  const { fontFamily, fontSize } = getComputedStyle(text);
  context.font = `${fontSize} ${fontFamily}`;
  const {
    actualBoundingBoxAscent,
    fontBoundingBoxAscent,
    fontBoundingBoxDescent,
  } = context.measureText('0');

  return (
    actualBoundingBoxAscent / (fontBoundingBoxAscent + fontBoundingBoxDescent)
  );
}

/** The box that the digits of each drawn number take, without what follows them. */
function readTexts(ring: Element): readonly DOMRect[] {
  const digitHeight = readDigitHeight(ring);
  const spacing = Number.parseFloat(getComputedStyle(ring).letterSpacing);

  return [...ring.children]
    .filter((number) => number.checkVisibility())
    .map((number) => {
      const range = document.createRange();
      range.selectNodeContents(number);
      const { x, y, width, height } = range.getBoundingClientRect();

      return new DOMRect(
        x,
        y + (height * (1 - digitHeight)) / 2,
        width - spacing,
        height * digitHeight,
      );
    });
}

const getRings = ({ host }: Picker) => [
  ...host.shadowRoot!.querySelectorAll('.ring'),
];
/** The width of the widest number, on the face and in the handle's copy. */
const readWidths = (picker: Picker) =>
  getRings(picker).map((ring) =>
    Math.max(...readTexts(ring).map(({ width }) => width)),
  );

/** The farthest that a number of the face is above or below its place. */
const readOffset = (picker: Picker) => {
  const ring = getRings(picker)[0]!;
  const places = [...ring.children]
    .filter((number) => number.checkVisibility())
    .map((number) => number.getBoundingClientRect());

  return Math.max(
    ...readTexts(ring).map(({ top, height }, index) =>
      Math.abs(
        top + height / 2 - places[index]!.top - places[index]!.height / 2,
      ),
    ),
  );
};

/** Whether two numbers run into each other. */
function overlaps(texts: readonly DOMRect[]): boolean {
  return texts.some((one, index) =>
    texts
      .slice(index + 1)
      .some(
        (other) =>
          one.left < other.right &&
          other.left < one.right &&
          one.top < other.bottom &&
          other.top < one.bottom,
      ),
  );
}

describe.runIf(server.browser === 'chromium')(
  'The dial with the text enlarged (T27)',
  () => {
    afterEach(async () => {
      await setUserScale(1);
      await restoreText();
      await page.viewport(1280, 720);
    });

    /** A dial of the minutes, of 12 or of 24 hours. */
    async function openDial(numbers: string): Promise<Picker> {
      const picker = await openModalPicker({
        attributes: { lang: numbers === '24 hours' ? 'de' : 'en-US' },
        window: WINDOW,
      });

      if (numbers === 'minutes') {
        part(picker.host, '.minute-toggle').click();
        await finish(picker);
      }

      return picker;
    }

    it.each([
      ['minutes', 200, 2],
      ['minutes', 100, 2],
      ['12 hours', 200, 2],
      ['12 hours', 100, 2],
      ['24 hours', 200, 1.3],
      ['24 hours', 100, 1.3],
    ] as const)(
      'should draw the %s, on a page with text-size-adjust %i%, %f times as large by the user’s size of 200, none over another',
      async (numbers, percent, factor) => {
        tellScale();
        const picker = await openDial(numbers);
        const toggles = ['.hour-toggle', '.minute-toggle', '.separator'].map(
          (selector) => part(picker.host, selector),
        );
        const readFixed = () =>
          toggles.map((element) => {
            const range = document.createRange();
            range.selectNodeContents(element);

            return range.getBoundingClientRect().width;
          });
        await enlargeText(100);
        const [before] = readWidths(picker);
        const fixed = readFixed();
        await enlargeText(percent);
        await setUserScale(2);
        await nextFrame();
        const [face, copy] = readWidths(picker);

        // The letter spacing isn't enlarged, and is a part of the width.
        expect(Math.abs(face! / before! - factor)).toBeLessThan(0.06);
        expect(copy).toBeCloseTo(face!, 1);
        expect(readFixed()).toEqual(fixed);
        expect(overlaps(readTexts(getRings(picker)[0]!))).toBe(false);
        // Layout rounds the line of an enlarged text.
        expect(readOffset(picker)).toBeLessThanOrEqual(1);
      },
    );

    it('should leave the numbers at their size by a text size under 100%', async () => {
      tellScale();
      const picker = await openDial('minutes');
      await enlargeText(100);
      const before = readWidths(picker);
      await setUserScale(0.85);

      expect(readWidths(picker)).toEqual(before);
    });
  },
);
