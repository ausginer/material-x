/**
 * The browser's focus ring of each dialog that can fill the window, and of its
 * scrollers, is drawn whole inside the window, over the slotted content (#1195).
 * The rows read pixels, because the computed outline is the same when the
 * window cuts the ring or the content covers it.
 */
import { describe, expect, it, type TestContext } from 'vitest';
import { commands, page, server, userEvent } from 'vitest/browser';
import { capture, nextFrame, settleAnimations, srgb } from './browser.ts';
import {
  frames,
  openPicker,
  part as pickerPart,
} from './date-picker/modal-date-picker.fixtures.ts';
import {
  createDialog,
  deepActiveElement,
  part,
} from './dialog/dialog.fixtures.ts';
import { TAB } from './focus-indicator.ts';
import { stopsAtScroller } from './scroller.fixtures.ts';
import { createView } from './search/search.fixtures.ts';
import { createSheet } from './side-sheet/side-sheet.fixtures.ts';

type Side = 'top' | 'right' | 'bottom' | 'left';

/** The colors of the ring's pixels across an edge, from the outside inwards. */
type Ring = ReadonlyArray<readonly number[]>;

type RingCase = Readonly<{
  name: string;
  /** The edges that are in the window and that no header covers. */
  sides: readonly Side[];
  /** The ones in forced colors, when they differ. */
  forcedSides?: readonly Side[];
  /** Whether the element is a scroller, at which not every browser stops. */
  isScroller?: boolean;
  /** Opens the element in a window that it fills, and focuses its part. */
  focus: () => Promise<HTMLElement>;
}>;

const PHONE = [360, 640] as const;
const ALL: readonly Side[] = ['top', 'right', 'bottom', 'left'];

/** How far a ring reaches on either side of its box's edge. */
const REACH = 8;

/** An opaque block that covers all that is under it in a dialog's content. */
function createCover(margin = 0): HTMLElement {
  const cover = document.createElement('div');
  cover.className = 'cover';
  cover.style.cssText = `position: relative; z-index: 9; margin-inline: ${margin}px; block-size: 2000px;`;

  return cover;
}

/** Presses Tab until `element` has the focus. */
async function tabTo(element: HTMLElement): Promise<void> {
  for (
    let index = 0;
    index < 12 && deepActiveElement() !== element;
    index += 1
  ) {
    // oxlint-disable-next-line no-await-in-loop -- one key press at a time
    await userEvent.keyboard(TAB);
  }

  expect(deepActiveElement()).toBe(element);
}

/** The pixels of the whole window, those of the top layer included. */
async function captureWindow(): Promise<ImageData> {
  const frame = document.createElement('div');
  frame.style.cssText = 'position: fixed; inset: 0;';
  document.body.append(frame);
  const image = await capture(frame);
  frame.remove();

  return image;
}

/**
 * The focus ring of `element`, which has the focus, at the middle of each side:
 * the pixels that change when it loses the focus, and that don't have the color
 * of `fill`, which is under the ring. In forced colors, a dialog without its
 * ring has an edge, and the pixels of the edge change too.
 */
async function readRing(
  element: HTMLElement,
  sides: readonly Side[],
  fill: string,
): Promise<readonly Ring[]> {
  const focused = await captureWindow();
  element.blur();
  const blurred = await captureWindow();
  const scale = focused.width / window.innerWidth;
  const box = element.getBoundingClientRect();
  const under = String(srgb(fill).slice(0, 3).map(Math.round));

  return sides.map((side) => {
    const isInline = side === 'left' || side === 'right';
    const inwards = side === 'left' || side === 'top' ? 1 : -1;
    const middle = isInline
      ? (box.top + box.bottom) / 2
      : (box.left + box.right) / 2;
    const colorAt = (image: ImageData, distance: number) => {
      const across = box[side] + inwards * (distance + 0.5);
      const [x, y] = isInline ? [across, middle] : [middle, across];
      const index =
        (Math.floor(y * scale) * image.width + Math.floor(x * scale)) * 4;

      return x < 0 || y < 0 || x >= window.innerWidth || y >= window.innerHeight
        ? null
        : [...image.data.subarray(index, index + 3)];
    };

    return Array.from({ length: 2 * REACH }, (_, index) => index - REACH)
      .filter(
        (distance) =>
          String(colorAt(focused, distance)) !==
            String(colorAt(blurred, distance)) &&
          String(colorAt(focused, distance)) !== under,
      )
      .map((distance) => colorAt(focused, distance)!);
  });
}

/**
 * The ring that the browser draws around an element with room around it, over
 * `fill`, because a browser's ring can be translucent.
 */
async function readRingWithRoom(fill: string): Promise<Ring> {
  const surround = document.createElement('div');
  surround.style.cssText = `position: fixed; inset: 0; background: ${fill};`;
  const before = document.createElement('button');
  const element = document.createElement('div');
  element.tabIndex = 0;
  element.style.cssText = 'position: absolute; inset: 40px;';
  surround.append(before, element);
  document.body.append(surround);
  before.focus();
  await userEvent.keyboard(TAB);
  const [ring] = await readRing(element, ['left'], fill);

  return ring!;
}

const CASES: readonly RingCase[] = [
  {
    name: 'a full-screen mx-dialog',
    sides: ['right', 'bottom', 'left'],
    focus: async () => {
      const { host, dialog, opener } = await createDialog({
        layout: 'full-screen',
        content: createCover(-24),
        actions: [],
      });
      opener.addEventListener('click', () => {
        host.showModal();
      });
      await userEvent.keyboard('{Enter}');
      await settleAnimations(host);

      return dialog;
    },
  },
  {
    name: 'the content of a full-screen mx-dialog',
    sides: ALL,
    isScroller: true,
    focus: async () => {
      const { host } = await createDialog({
        layout: 'full-screen',
        content: createCover(-24),
        actions: [],
      });
      host.showModal();
      await settleAnimations(host);
      const content = part(host, '.content');
      await tabTo(content);

      return content;
    },
  },
  {
    name: 'a full-screen mx-search-view',
    sides: ALL,
    focus: async () => {
      const { view, dialog, opener } = await createView();
      view.append(createCover());
      opener.focus();
      await userEvent.keyboard('{Enter}');
      await settleAnimations(view);
      dialog.focus();

      return dialog;
    },
  },
  {
    name: 'a modal mx-side-sheet as wide as the window',
    sides: ALL,
    // Its box goes beyond the window's edge beside it.
    forcedSides: ['top', 'bottom', 'left'],
    focus: async () => {
      const { host, dialog, opener } = await createSheet({
        close: false,
        content: [createCover(-24)],
        width: 400,
      });
      await page.viewport(...PHONE);
      opener.addEventListener('click', () => {
        host.showModal();
      });
      await userEvent.keyboard('{Enter}');
      await settleAnimations(host);

      return dialog;
    },
  },
  {
    name: 'the content of an mx-side-sheet without a header',
    sides: ALL,
    isScroller: true,
    focus: async () => {
      const { host, content } = await createSheet({
        headline: false,
        close: false,
        content: [createCover(-24)],
        width: 400,
      });
      await page.viewport(...PHONE);
      host.showModal();
      await settleAnimations(host);
      await tabTo(content);

      return content;
    },
  },
  {
    name: 'an mx-modal-date-picker',
    sides: ALL,
    focus: async () => {
      // The dialog scrolls in this window, so Tab stops at it.
      const { dialog } = await openPicker({ window: [320, 180] });
      await tabTo(dialog);

      return dialog;
    },
  },
];

/** What only a browser that stops at every scroller can show. */
const SCROLLER_CASES: readonly RingCase[] = [
  {
    name: 'the months of an mx-modal-date-picker',
    sides: ALL,
    focus: async () => {
      const picker = await openPicker({ window: [320, 400] });
      const months = pickerPart(picker, '.months');
      await tabTo(months);

      return months;
    },
  },
  {
    name: 'the years of an mx-modal-date-picker',
    sides: ALL,
    focus: async () => {
      // The selected year is in the middle column.
      const picker = await openPicker({
        attributes: { value: '2024-08-17' },
        window: [320, 400],
      });
      pickerPart(picker, '.year-button').click();
      await nextFrame();
      const years = pickerPart(picker, '.years');
      await tabTo(years);

      // In forced colors, the selected year has the color of the ring, so the
      // ring's pixels over it wouldn't change.
      if (!matchMedia('(forced-colors: active)').matches) {
        const selected = pickerPart(picker, '.year[aria-selected="true"]');
        const { top, height } = selected.getBoundingClientRect();
        years.scrollTop +=
          top + height / 2 - years.getBoundingClientRect().bottom;
        await frames(2);
      }

      return years;
    },
  },
];

async function expectRing(
  { skip }: TestContext,
  { sides, isScroller, focus }: RingCase,
): Promise<void> {
  skip(
    !!isScroller && !(await stopsAtScroller()),
    'the browser stops at no scroller',
  );
  await page.viewport(...PHONE);
  const element = await focus();
  const fill = getComputedStyle(element.closest('dialog')!).backgroundColor;

  for (const cover of document.querySelectorAll<HTMLElement>('.cover')) {
    cover.style.backgroundColor = fill;
  }

  const isFocusVisible = element.matches(':focus-visible');
  const rings = await readRing(element, sides, fill);
  document.body.replaceChildren();
  const ring = await readRingWithRoom(fill);

  expect([isFocusVisible, ring.length > 1, rings]).toEqual([
    true,
    true,
    sides.map(() => ring),
  ]);
}

describe('focus ring of a dialog that fills the window (#1195)', () => {
  it.for(CASES)(
    'should be whole inside the window, over the content, for $name',
    async (ringCase, context) => {
      await expectRing(context, ringCase);
    },
  );

  // Chromium and WebKit don't stop at a scroller with an element in it that
  // takes the focus.
  it.runIf(server.browser === 'firefox').for(SCROLLER_CASES)(
    'should be whole inside the window for $name',
    async (ringCase, context) => {
      await expectRing(context, ringCase);
    },
  );
});

// Playwright doesn't emulate forced colors in WebKit.
describe.skipIf(server.browser === 'webkit')(
  'focus ring of a dialog that fills the window in forced colors (#1195)',
  { tags: ['playwright'] },
  () => {
    it.for(CASES)(
      'should be whole inside the window, over the content, for $name',
      async (ringCase, context) => {
        await commands.emulateForcedColors(true);
        await expectRing(context, {
          ...ringCase,
          sides: ringCase.forcedSides ?? ringCase.sides,
        });
      },
    );

    it.runIf(server.browser === 'firefox').for(SCROLLER_CASES)(
      'should be whole inside the window for $name',
      async (ringCase, context) => {
        await commands.emulateForcedColors(true);
        await expectRing(context, ringCase);
      },
    );
  },
);
