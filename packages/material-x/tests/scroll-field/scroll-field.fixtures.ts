import { onTestFinished, vi } from 'vitest';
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
  // The field waits with two timers, and a busy page makes each of them late. A
  // single timer is late once, and could end before the field does.
  for (let timer = 0; timer < 2; timer += 1) {
    // oxlint-disable-next-line no-await-in-loop -- each timer follows the last
    await new Promise((resolve) => {
      setTimeout(resolve, REST_MS);
    });
  }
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

/**
 * Blocks the page for longer than a rest, and then makes a move that waited for
 * it. `move` stands in for the browser's own, which a test can't time.
 */
export async function pausePage(
  scroller: HTMLElement,
  move: () => void,
): Promise<void> {
  // The frames below can take longer than a rest on a busy machine, and the
  // movement goes on until the pause.
  const movement = setInterval(() => {
    scroller.dispatchEvent(new Event('scroll'));
  }, REST_MS / 4);
  // The browser's events of the last move come before the pause. One that came
  // after it would start the rest again, also in a field that takes the pause for
  // a rest.
  await nextFrame();
  await nextFrame();
  clearInterval(movement);
  // The rest starts here, and not some late frames ago.
  scroller.dispatchEvent(new Event('scroll'));
  const end = performance.now() + 1.3 * REST_MS;

  while (performance.now() < end) {
    // The page does nothing else.
  }

  // The field's timer that is due runs first.
  await new Promise((resolve) => {
    setTimeout(resolve, 20);
  });
  move();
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

/**
 * Waits until the number in the middle has grown to its size, which on a busy
 * machine is later than the end of the scrolling.
 */
async function whenGrown(scroller: HTMLElement): Promise<void> {
  await Promise.allSettled(
    scroller
      .getAnimations({ subtree: true })
      .map(async ({ finished }) => await finished),
  );
}

/** Waits until the field's movement and its way to a number are over. */
export async function whenRested(field: ScrollField): Promise<void> {
  const scroller = getScroller(field);
  await whenStill(scroller);
  await whenGrown(scroller);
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

export type HeldField = Readonly<{
  /** Scrolls on by `way` pixels in each of `steps` steps. */
  scroll(way: number, steps: number): Promise<void>;
  /** Turns the wheel over the field, and waits until the browser stands still. */
  turnWheel(deltaY: number, count: number, gap: number): Promise<void>;
  /** Lets the time go on until the field rests. */
  rest(): Promise<void>;
}>;

/**
 * Keeps the `scrollend` of each step of a test from a field, until the returned
 * function is called. A scroll by a script is over after each step, and the field
 * would begin its own way between two of them.
 */
export function holdScrollEnd(field: ScrollField): () => void {
  const controller = new AbortController();
  field.shadowRoot!.addEventListener(
    'scrollend',
    (event) => event.stopPropagation(),
    { capture: true, signal: controller.signal },
  );

  return () => controller.abort();
}

/**
 * Stops the clock of a field at rest, for the current test. A movement then goes
 * on until `rest`, however long the browser pauses between two steps of the
 * test. The field doesn't get the browser's `scrollend` before `rest` either.
 *
 * Call it after `whenFree`. A timer that the field started before the call still
 * runs.
 *
 * @param hasScrollEnd - Whether the field gets each `scrollend` all the same, for
 *   a row that fails when one of them ends the movement.
 */
export function holdMovement(
  field: ScrollField,
  hasScrollEnd = false,
): HeldField {
  const scroller = getScroller(field);
  const releaseScrollEnd = hasScrollEnd ? undefined : holdScrollEnd(field);
  const whenScrolled = async () => {
    await new Promise((resolve) => {
      scroller.addEventListener('scroll', resolve, { once: true });
    });
  };

  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  onTestFinished(() => {
    vi.useRealTimers();
  });

  return {
    async scroll(way, steps) {
      for (let step = 0; step < steps; step += 1) {
        const { scrollTop } = scroller;
        const scrolled = whenScrolled();
        scroller.scrollBy({ top: way, behavior: 'instant' });

        // A step past the end of the list moves nothing and has no event.
        if (scroller.scrollTop !== scrollTop) {
          // oxlint-disable-next-line no-await-in-loop -- each step follows the last
          await scrolled;
        }
      }
    },
    async turnWheel(deltaY, count, gap) {
      const scrolled = whenScrolled();
      await commands.wheel(...centreOf(field), deltaY, count, gap);
      // The browser can begin later than the test sees it stand still.
      await scrolled;
      await whenStill(scroller);
    },
    async rest() {
      releaseScrollEnd?.();
      vi.advanceTimersByTime(REST_MS);

      // The field's way to a number starts the time again.
      while (vi.getTimerCount() > 0) {
        // oxlint-disable-next-line no-await-in-loop -- each rest follows the last
        await whenStill(scroller);
        vi.advanceTimersByTime(REST_MS);
      }

      await nextFrame();
      await nextFrame();
      await whenGrown(scroller);
      vi.useRealTimers();
    },
  };
}
