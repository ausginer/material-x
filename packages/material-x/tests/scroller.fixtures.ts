import '../src/button/button.ts';
import { onTestFinished } from 'vitest';
import { userEvent } from 'vitest/browser';
import { nextFrame } from './browser.ts';
import { TAB } from './focus-indicator.ts';

/** A text taller than every window of a row, in which nothing takes focus. */
export function createLongText(): HTMLElement {
  const text = document.createElement('div');
  text.textContent = 'Terms';
  text.style.blockSize = '2000px';

  return text;
}

/** Whether `scroller` is scrolled to its end. */
export function isAtEnd({
  scrollTop,
  scrollHeight,
  clientHeight,
}: Element): boolean {
  return scrollTop > 0 && Math.abs(scrollHeight - clientHeight - scrollTop) < 1;
}

/** Resolves once the page has kept its scroll position: WebKit scrolls late. */
export async function scrollSettled(): Promise<void> {
  let x = window.scrollX;
  let y = window.scrollY;

  for (let still = 0; still < 10; still += 1) {
    // oxlint-disable-next-line no-await-in-loop -- each frame follows the last
    await nextFrame();

    if (window.scrollX !== x || window.scrollY !== y) {
      x = window.scrollX;
      y = window.scrollY;
      still = 0;
    }
  }
}

/** Makes the page longer and wider than every window of a row, at its start. */
export function enlargePage(): void {
  const block = document.createElement('div');
  block.style.cssText = 'inline-size: 3000px; block-size: 3000px;';
  document.body.append(block);
  window.scrollTo(0, 0);
  onTestFinished(() => {
    block.remove();
    window.scrollTo(0, 0);
  });
}

/** A field in which the page has selected a part of the text. */
export function createSelectedInput(): HTMLInputElement {
  const input = document.createElement('input');
  input.value = 'abcdef';
  input.setSelectionRange(1, 3);

  return input;
}

/** `element` between two long texts, far from both ends of a scroller. */
export function surroundWithText(element: HTMLElement): readonly HTMLElement[] {
  return [createLongText(), element, createLongText()];
}

/** An `mx-button`, whose host has no box. */
export function createHostWithoutBox(): HTMLElement {
  const button = document.createElement('mx-button');
  button.textContent = 'Accept';

  return button;
}

/** Whether `element` is wholly in the view of `scroller`, but for rounding. */
export function isInView(element: Element, scroller: Element): boolean {
  const { top, bottom } = element.getBoundingClientRect();
  const view = scroller.getBoundingClientRect();

  return top >= view.top - 1 && bottom <= view.bottom + 1;
}

/**
 * Whether the lower edge of `element` is at the lower edge of the view of
 * `scroller`, but for rounding: where the shortest scroll puts an element from
 * below the view.
 */
export function isAtLowerEdge(element: Element, scroller: Element): boolean {
  return (
    Math.abs(
      element.getBoundingClientRect().bottom -
        scroller.getBoundingClientRect().bottom,
    ) <= 1
  );
}

/** Whether `element` is in the middle of the view of `scroller`, but for rounding. */
export function isInMiddle(element: Element, scroller: Element): boolean {
  const { top, bottom } = element.getBoundingClientRect();
  const view = scroller.getBoundingClientRect();

  return Math.abs((top + bottom - view.top - view.bottom) / 2) <= 1;
}

/** Whether the browser makes a plain scroller of the page a Tab stop. */
export async function stopsAtScroller(): Promise<boolean> {
  const before = document.createElement('button');
  const scroller = document.createElement('div');
  scroller.style.cssText = 'overflow: auto; block-size: 100px;';
  scroller.append(createLongText());
  document.body.append(before, scroller);
  before.focus();
  await userEvent.keyboard(TAB);
  const stops = document.activeElement === scroller;
  before.remove();
  scroller.remove();

  return stops;
}
