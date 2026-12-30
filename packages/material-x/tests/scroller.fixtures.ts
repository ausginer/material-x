import { userEvent } from 'vitest/browser';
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
