import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { commands } from 'vitest/browser';
import { contextResolved, nextFrame, settleAnimations } from '../browser.ts';

/**
 * A disabled element inside a wrapper `<div>`, after a `<button>` that has the
 * focus. `parts` are the hosts whose `.host` the element draws: the element
 * itself, or a split button's two parts. `pressed` is the part whose `.host` a
 * row presses at its centre.
 */
export type DisabledPressFixture = Readonly<{
  outside: HTMLButtonElement;
  wrapper: HTMLDivElement;
  element: HTMLElement;
  parts: readonly HTMLElement[];
  pressed: HTMLElement;
}>;

export type DisabledPressCase = Readonly<{
  name: string;
  create: () => Promise<DisabledPressFixture>;
}>;

export const DISABLED_PRESS_HREF = '#disabled-press';

/** A button group that disables the element, or `null` for its own `disabled`. */
export type DisabledSource =
  | 'mx-button-group'
  | 'mx-connected-button-group'
  | null;

/**
 * Connects `html` and disables the element that `selector` matches: by its own
 * `disabled`, or by a group with `disabled` around `html`. `selectParts` picks
 * the hosts that draw a `.host` and the one that is pressed.
 */
export async function createDisabledFixture(
  html: string,
  selector: string,
  source: DisabledSource,
  selectParts: (
    element: HTMLElement,
  ) => readonly [parts: readonly HTMLElement[], pressed: HTMLElement] = (
    element,
  ) => [[element], element],
): Promise<DisabledPressFixture> {
  const outside = document.createElement('button');
  outside.textContent = 'Outside';
  const wrapper = document.createElement('div');
  wrapper.innerHTML =
    source == null ? html : `<${source} disabled>${html}</${source}>`;
  document.body.append(outside, wrapper);
  const element = wrapper.querySelector<HTMLElement>(selector)!;

  if (source == null) {
    element.toggleAttribute('disabled', true);
  }

  await contextResolved();
  await nextFrame();
  outside.focus();
  const [parts, pressed] = selectParts(element);

  return { outside, wrapper, element, parts, pressed };
}

function getControl(part: HTMLElement): HTMLElement {
  return part.shadowRoot!.querySelector<HTMLElement>('.host')!;
}

function centerOf(element: HTMLElement): readonly [number, number] {
  const { left, top, width, height } = element.getBoundingClientRect();
  return [left + width / 2, top + height / 2];
}

/** The point at the centre of the pressed part's `.host`. */
function pressPoint({ pressed }: DisabledPressFixture) {
  return centerOf(getControl(pressed));
}

async function press(fixture: DisabledPressFixture): Promise<void> {
  await commands.pointerPress(...pressPoint(fixture));
  await commands.pointerRelease();
  await nextFrame();
}

const CORNERS = [
  'border-top-left-radius',
  'border-top-right-radius',
  'border-bottom-right-radius',
  'border-bottom-left-radius',
] as const;

/** Each part's `.host` corner radii, once its transitions end. */
async function readRadii(
  fixture: DisabledPressFixture,
): Promise<readonly string[]> {
  await Promise.all(fixture.parts.map(settleAnimations));

  return fixture.parts.map((part) => {
    const style = getComputedStyle(getControl(part));
    return CORNERS.map((corner) => style.getPropertyValue(corner)).join(' ');
  });
}

/** Each part's ripple: `hidden`, or the opacity of its state layer. */
function readLayers({ parts }: DisabledPressFixture): readonly string[] {
  return parts.map((part) => {
    const ripple = part.shadowRoot!.querySelector<HTMLElement>('.ripple')!;

    return getComputedStyle(ripple).display === 'none'
      ? 'hidden'
      : getComputedStyle(ripple, '::before').opacity;
  });
}

/** The `::after` animations in each part's shadow tree. */
function readRippleAnimations({ parts }: DisabledPressFixture): number {
  return parts
    .flatMap((part) => part.shadowRoot!.getAnimations())
    .filter(
      (animation) =>
        (animation.effect as KeyframeEffect | null)?.pseudoElement ===
        '::after',
    ).length;
}

function expectClearLayers(layers: readonly string[]): void {
  expect(layers).toEqual(
    layers.map(() => expect.stringMatching(/^(hidden|0)$/u)),
  );
}

function useDisabledPressLifecycle(): void {
  beforeEach(async () => {
    await commands.pointerMove(0, 0, 1);
  });

  afterEach(async () => {
    // A row that fails mid-press leaves the button down.
    await commands.pointerRelease().catch(() => {});
  });
}

/**
 * #167's rows: a press on a disabled element reaches only the element,
 * dispatches no click, and changes nothing that it shows.
 */
export function describeDisabledPress(
  cases: readonly DisabledPressCase[],
): void {
  describe.each(cases)('disabled $name pressed', ({ create }) => {
    useDisabledPressLifecycle();

    it('should target the element with the press', async () => {
      const fixture = await create();
      const targets: EventTarget[] = [];
      fixture.wrapper.addEventListener('pointerdown', (event) => {
        targets.push(event.target!);
      });

      await press(fixture);

      expect(targets).toEqual([fixture.element]);
    });

    it('should dispatch no click to the wrapper', async () => {
      const fixture = await create();
      const clicks: EventTarget[] = [];
      fixture.wrapper.addEventListener('click', (event) => {
        clicks.push(event.target!);
      });

      await press(fixture);

      expect(clicks).toEqual([]);
    });

    it('should keep the radius of each .host while hovered', async () => {
      const fixture = await create();
      const rest = await readRadii(fixture);

      await commands.pointerMove(...pressPoint(fixture), 1);
      await nextFrame();

      expect(await readRadii(fixture)).toEqual(rest);
    });

    it('should keep the radius of each .host while pressed', async () => {
      const fixture = await create();
      const rest = await readRadii(fixture);

      await commands.pointerPress(...pressPoint(fixture));
      await nextFrame();

      expect(await readRadii(fixture)).toEqual(rest);
    });

    it('should show no state layer while hovered', async () => {
      const fixture = await create();

      await commands.pointerMove(...pressPoint(fixture), 1);
      await nextFrame();

      expectClearLayers(readLayers(fixture));
    });

    it('should show no state layer while pressed', async () => {
      const fixture = await create();

      await commands.pointerPress(...pressPoint(fixture));
      await nextFrame();

      expectClearLayers(readLayers(fixture));
    });

    it('should start no ripple when pressed', async () => {
      const fixture = await create();

      await commands.pointerPress(...pressPoint(fixture));
      await nextFrame();

      expect(readRippleAnimations(fixture)).toBe(0);
    });
  });
}

/** Records each `focus` and `focusin` that targets the element. */
function recordFocus({ wrapper, element }: DisabledPressFixture): string[] {
  const events: string[] = [];
  const record = (event: Event) => {
    if (event.target === element) {
      events.push(event.type);
    }
  };
  element.addEventListener('focus', record);
  wrapper.addEventListener('focusin', record);
  return events;
}

/**
 * #166's rows: neither a press nor `focus()` focuses a disabled link element.
 */
export function describeDisabledLinkFocus(
  cases: readonly DisabledPressCase[],
): void {
  describe.each(cases)('disabled $name focus', ({ create }) => {
    useDisabledPressLifecycle();

    it('should not be focused by a press', async () => {
      const fixture = await create();
      await press(fixture);

      expect(document.activeElement).not.toBe(fixture.element);
    });

    it('should fire no focus event at it from a press', async () => {
      const fixture = await create();
      const events = recordFocus(fixture);

      await press(fixture);

      expect(events).toEqual([]);
    });

    it('should leave focus where it was on focus()', async () => {
      const fixture = await create();

      fixture.element.focus();

      expect(document.activeElement).toBe(fixture.outside);
    });

    it('should fire no focus event at it on focus()', async () => {
      const fixture = await create();
      const events = recordFocus(fixture);

      fixture.element.focus();

      expect(events).toEqual([]);
    });
  });
}
