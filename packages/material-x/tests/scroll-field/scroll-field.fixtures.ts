import { onTestFinished } from 'vitest';
import { commands } from 'vitest/browser';
import type ScrollField from '../../src/scroll-field/scroll-field.ts';
import '../../src/scroll-field/scroll-field.ts';
import { centreOf, nextFrame } from '../browser.ts';

export type Attributes = Readonly<Record<string, string>>;

/** The distance between the middles of two numbers. */
export const ROW = 52;

/** How long a field stands still before its movement has ended. */
export const REST_MS = 200;

/** Adds a field, for the current test, and waits until it has its place. */
export async function createField(
  attributes: Attributes = {},
  container: Element | ShadowRoot = document.body,
): Promise<ScrollField> {
  const field = document.createElement('mx-scroll-field');

  for (const [name, value] of Object.entries(attributes)) {
    field.setAttribute(name, value);
  }

  container.append(field);
  onTestFinished(() => field.remove());
  await nextFrame();
  await nextFrame();

  return field;
}

/**
 * Waits until a field that was just drawn or written follows a script's scroll,
 * which it takes for an older one before that.
 */
export async function whenFree(): Promise<void> {
  await new Promise((resolve) => {
    setTimeout(resolve, 1.5 * REST_MS);
  });
}

/**
 * Scrolls on by `way` pixels on each of `frames` frames, as the glide of a
 * wheel goes on in Chromium after a scroll of the field's own.
 */
export async function glide(
  scroller: HTMLElement,
  way: number,
  frames: number,
): Promise<void> {
  for (let frame = 0; frame < frames; frame += 1) {
    scroller.scrollBy({ top: way, behavior: 'instant' });
    // oxlint-disable-next-line no-await-in-loop -- each frame follows the last
    await nextFrame();
  }
}

/** Adds an element with a style, for the current test. */
export function createBox(
  css: string,
  container: Element = document.body,
): HTMLElement {
  const box = document.createElement('div');
  box.style.cssText = css;
  container.append(box);
  onTestFinished(() => box.remove());

  return box;
}

/** A scroll container of the field's height without its code. */
export async function createPlainScroller(
  container?: Element,
): Promise<HTMLElement> {
  const plain = createBox(
    'inline-size: 80px; block-size: 120px; overflow: hidden scroll; overscroll-behavior: contain; font-size: 16px;',
    container,
  );
  createBox(`block-size: ${2000 * ROW}px;`, plain);
  plain.scrollTo({ top: 40 * ROW, behavior: 'instant' });
  await nextFrame();

  return plain;
}

export function getScroller(field: ScrollField): HTMLElement {
  return field.shadowRoot!.querySelector<HTMLElement>('.scroller')!;
}

export function getRange(field: ScrollField): HTMLInputElement {
  return field.shadowRoot!.querySelector<HTMLInputElement>('.range')!;
}

export function getText(field: ScrollField): HTMLInputElement {
  return field.shadowRoot!.querySelector<HTMLInputElement>('.text')!;
}

/** What the scroll container shows, from the top, with the middle of each. */
function readNumbers(
  field: ScrollField,
): ReadonlyArray<Readonly<{ cell: HTMLElement; offset: number }>> {
  const box = getScroller(field).getBoundingClientRect();

  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  return ([...getScroller(field).children] as HTMLElement[])
    .map((cell) => ({ cell, rect: cell.getBoundingClientRect() }))
    .filter(
      ({ rect }) =>
        rect.height > 0 && rect.bottom > box.top && rect.top < box.bottom,
    )
    .map(({ cell, rect }) => ({
      cell,
      offset: rect.top + rect.height / 2 - (box.top + box.height / 2),
    }))
    .toSorted((first, second) => first.offset - second.offset);
}

/** The text that a number draws. */
function readText(cell: HTMLElement): string {
  return getComputedStyle(cell, '::before').content.slice(1, -1);
}

/** The numbers that can be seen, from the top. */
export function readShown(field: ScrollField): readonly string[] {
  return readNumbers(field).map(({ cell }) => readText(cell));
}

export type Middle = Readonly<{
  text: string;
  /** How far the number's middle is from the field's. */
  offset: number;
  fontSize: number;
}>;

/** The number that is nearest to the field's middle. */
export function readMiddle(field: ScrollField): Middle {
  const { cell, offset } = readNumbers(field).reduce((first, second) =>
    Math.abs(second.offset) < Math.abs(first.offset) ? second : first,
  );

  return {
    text: readText(cell),
    offset: Math.round(offset),
    fontSize: Number.parseFloat(getComputedStyle(cell).fontSize),
  };
}

/** The events that the field fires, as `type value`. */
export function recordEvents(field: ScrollField): string[] {
  const log: string[] = [];

  for (const type of ['input', 'change']) {
    field.addEventListener(type, () => {
      log.push(`${type} ${field.value}`);
    });
  }

  return log;
}

export function countChanges(log: readonly string[]): number {
  return log.filter((entry) => entry.startsWith('change')).length;
}

/** Waits until a scroll container has stood still for longer than a rest. */
export async function whenStill(scroller: HTMLElement): Promise<void> {
  let top = scroller.scrollTop;
  let since = performance.now();

  while (performance.now() - since < 2.5 * REST_MS) {
    // oxlint-disable-next-line no-await-in-loop -- each frame follows the last
    await nextFrame();

    if (scroller.scrollTop !== top) {
      top = scroller.scrollTop;
      since = performance.now();
    }
  }
}

/** Waits until the field's movement and its way to a number are over. */
export async function whenRested(field: ScrollField): Promise<void> {
  await whenStill(getScroller(field));
}

/** Turns the wheel over the field, and waits until the field rests. */
export async function turnWheel(
  field: ScrollField,
  deltaY: number,
  count?: number,
  gap?: number,
): Promise<void> {
  await commands.wheel(...centreOf(field), deltaY, count, gap);
  await whenRested(field);
}
