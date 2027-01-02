/**
 * Shared browser-side helpers for Material X component tests.
 *
 * This is the single home for cross-test browser utilities (the material-x
 * analogue of `packages/@ydinjs/core/tests/browser.ts`): frame/font/upgrade
 * synchronization, and the normalization the visual-contract layer relies on —
 * turning a tproc-emitted CSS string (which may contain `var()`, a colour, a
 * font list, or a length) into the exact serialization the browser produces for
 * the rendered element, so an expected token value can be compared against an
 * independent browser observation without reimplementing per-component
 * conversion.
 */

import { commands, page } from 'vitest/browser';
import preflightRestore from '../preflight-restore.css?raw';

/** Resolves after the next animation frame, so slot/layout updates settle. */
export async function nextFrame(): Promise<void> {
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

/**
 * Awaited in an animation frame's callback, as after `nextFrame()`, resolves
 * before that frame is drawn. By then, each resize observer that was observing
 * an element before the call, and hasn't stopped since, has reported the sizes
 * that changed before the frame's observers run. So a row reads what those
 * reports make the frame draw.
 *
 * Two reports can come later in the same frame:
 * - That of an observer that starts observing after the call. One created
 *   after the call comes later in every browser. Of those created before it,
 *   one that disconnects and observes again comes later in Firefox alone, and
 *   one that observes for the first time in Firefox and WebKit. A row whose
 *   change makes a component observe again awaits `nextFrame()` before the
 *   call.
 * - In every browser, that of a size that another observer's callback changes.
 */
export async function resizeObserved(): Promise<void> {
  await new Promise<void>((resolve) => {
    // This observer is created in the call, so in every browser its first
    // report comes in the frame that it starts observing in, after the reports
    // of the observers that were observing already.
    const observer = new ResizeObserver(() => {
      observer.disconnect();
      resolve();
    });
    observer.observe(document.documentElement);
  });
}

/**
 * Emulates `prefers-reduced-motion` and resolves once the page has delivered
 * the change: the `change` event of a query created in the call has run, so
 * every listener of a query created earlier has run before it. With the
 * setting already in force, it resolves at once.
 */
export async function setReducedMotion(reduced: boolean): Promise<void> {
  const query = matchMedia('(prefers-reduced-motion: reduce)');
  const changed =
    query.matches !== reduced &&
    new Promise<void>((resolve) => {
      query.addEventListener('change', () => resolve(), { once: true });
    });

  await commands.emulateReducedMotion(reduced);
  await changed;
}

/**
 * Resolves once the page has painted a frame since the call: the second
 * frame's callback runs after the first frame's paint. A visual row awaits it
 * before the input that gives its fixture a state, because Chromium rasterizes
 * a focus ring's curved edge differently when the ring is in an element's
 * first paint and when input adds it to an element already painted. Without
 * the wait, the order depends on how long the input's round trip takes.
 */
export async function nextPaint(): Promise<void> {
  await nextFrame();
  await nextFrame();
}

/**
 * Resolves when the `scrollLeft` of `scroller` has been the same for twenty
 * frames. It doesn't wait for a vertical scroll.
 */
export async function scrollRested(scroller: Element): Promise<void> {
  let position = scroller.scrollLeft;

  for (let still = 0; still < 20; still++) {
    // oxlint-disable-next-line no-await-in-loop -- one frame after another
    await nextFrame();

    if (scroller.scrollLeft !== position) {
      position = scroller.scrollLeft;
      still = 0;
    }
  }
}

/** Parses a CSS pixel string (`"40px"`) into its numeric value. */
export function pixels(value: string | number): number {
  if (typeof value !== 'string' || !value.endsWith('px')) {
    throw new Error(`Expected a CSS pixel value, received ${String(value)}`);
  }

  return Number.parseFloat(value);
}

/** A corner's radius: the sum of a length in pixels and a percentage. */
export type Radius = Readonly<{ length: number; percentage: number }>;

/** Reads a computed radius: `"4px"`, `"50%"` or `"calc(50% - 4px)"`. */
export function radiusOf(value: string): Radius {
  const TERM = /([+-] )?(-?[\d.]+(?:e[+-]?\d+)?)(px|%)/gu;
  const radius = { length: 0, percentage: 0 };

  // Whatever isn't a term, such as a second radius, makes the value unreadable.
  if (!/^(?:calc\( ?\))?$/u.test(value.replaceAll(TERM, ''))) {
    throw new Error(`Expected a radius, received ${value}`);
  }

  for (const [, sign, number, unit] of value.matchAll(TERM)) {
    radius[unit === '%' ? 'percentage' : 'length'] +=
      Number(number) * (sign === '- ' ? -1 : 1);
  }

  return radius;
}

/**
 * Resolves a CSS value the browser way: applies `value` to `property` on a
 * throwaway element mounted in the live document (so it inherits the same theme
 * custom properties and font overrides as the component under test) and returns
 * the computed serialization. This canonicalizes `var()`, colours, font lists,
 * and lengths identically to how the browser resolved the rendered element,
 * which is what makes an expected-token vs. actual-render comparison valid.
 */
export function resolveComputed(property: string, value: string): string {
  const probe = document.createElement('div');
  probe.style.setProperty(property, value);
  document.body.append(probe);

  const computed = getComputedStyle(probe).getPropertyValue(property);
  probe.remove();

  return computed;
}

/**
 * A computed colour as 8-bit sRGB channels and an alpha, whichever of the
 * `rgb()` and `color(srgb …)` serializations the engine gives it.
 */
export function srgb(computed: string): readonly number[] {
  const [red, green, blue, alpha = 1] = computed
    .match(/\d+(?:\.\d+)?(?:e-?\d+)?/gu)!
    .map(Number);
  const scale = computed.startsWith('color(srgb') ? 255 : 1;

  return [
    Math.round(red! * scale),
    Math.round(green! * scale),
    Math.round(blue! * scale),
    alpha,
  ];
}

/** Resolves when the element's custom-element definition has upgraded. */
export async function whenUpgraded(element: HTMLElement): Promise<void> {
  await customElements.whenDefined(element.localName);
}

/** Resolves when web fonts have settled, so geometry/raster is stable. */
export async function whenFontsReady(): Promise<void> {
  await document.fonts.ready;
}

/** The shadow roots in `node`'s subtree, its own and nested ones included. */
function shadowRootsUnder(node: Node): ShadowRoot[] {
  const roots: ShadowRoot[] = [];
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_ELEMENT);

  for (let current: Node | null = node; current; current = walker.nextNode()) {
    const root = (current as Element).shadowRoot;

    if (root) {
      roots.push(root, ...shadowRootsUnder(root));
    }
  }

  return roots;
}

/**
 * Fast-forwards the finite animations of `element`, of its subtree and of
 * every shadow tree under it, nested ones included, to their end state, so a
 * raster captures the settled rendering rather than a frame mid-flight.
 *
 * A raster taken during an animation, such as the checkbox's reveal of its
 * mark, captures a frame mid-flight. Two details make this necessary rather
 * than optional: the
 * shared fixture's `animation: none` rule cannot reach these, because
 * `.mx-test-fixture *` does not match through a shadow boundary; and
 * `Document.getAnimations()` does not report them, so each shadow root has to
 * be asked directly. Infinite animations are skipped: `finish()` throws on
 * them, and they have no end state to settle to. An animation on the timeline
 * of a scroll is skipped too: it has no end in time, and `finish()` would take
 * it off the scroll.
 *
 * In WebKit, an animation that ends by itself between two frames is
 * `finished` at once, while a computed style keeps the last frame's value
 * until the next frame. `finish()` on such an animation gives the style its
 * end value, so the helper calls it on a finished animation too, once: a
 * `forwards` fill keeps a finished animation in the list.
 *
 * It first lets the task that built the fixture end. A component that reads
 * its slot in a microtask, as the connected button group gives its end
 * members their outer corners, changes their style then, and a style read
 * before it would start transitions toward that change.
 *
 * A shadow root lists only the animations whose target is in its own tree, and
 * a host is in the tree that holds it. So the element's own read is what
 * reaches the transitions of its host and of its light subtree, such as the
 * `--_level` transition that a list item's `:host` rule declares.
 *
 * It reads again until a read finds nothing left to finish. No material-x
 * element starts an animation when another finishes. The re-read keeps the
 * result settled when one does, and for that reason no row shows it.
 */
export async function settleAnimations(element: HTMLElement): Promise<void> {
  await new Promise<void>((resolve) => {
    setTimeout(resolve);
  });

  const settled = new Set<Animation>();

  for (;;) {
    const unsettled = [element, ...shadowRootsUnder(element)]
      .flatMap((target) =>
        target instanceof ShadowRoot
          ? target.getAnimations()
          : target.getAnimations({ subtree: true }),
      )
      .filter(
        (animation) =>
          (animation.playState !== 'finished' || !settled.has(animation)) &&
          animation.effect?.getComputedTiming().iterations !== Infinity &&
          !(animation.timeline instanceof ScrollTimeline),
      );

    if (unsettled.length === 0) {
      return;
    }

    for (const animation of unsettled) {
      animation.finish();
      settled.add(animation);
    }

    // oxlint-disable-next-line no-await-in-loop -- each read follows the last
    await Promise.all(
      unsettled.map(async (animation) => await animation.finished),
    );
  }
}

/**
 * Lets a parent read its slot after a change of its children. The slot's
 * `slotchange` runs in a microtask queued by the change.
 */
export async function slotChanged(): Promise<void> {
  await Promise.resolve();
}

/**
 * The pixels that `frame` paints, from a screenshot of it after two frames, so
 * a row can read what the engine painted rather than a box it laid out.
 *
 * It can show a descendant that is positioned against a box outside `frame`,
 * such as a `position: fixed` one, at a place where the page doesn't draw it:
 * the containment makes `frame` that descendant's containing block.
 */
export async function capture(frame: HTMLElement): Promise<ImageData> {
  const { contain } = frame.style;
  const image = new Image();

  // safaridriver's picture of an element is as large as what overflows it.
  frame.style.contain = 'paint';

  try {
    await nextFrame();
    await nextFrame();
    image.src = `data:image/png;base64,${await page.screenshot({ element: frame, save: false })}`;
  } finally {
    frame.style.contain = contain;
  }

  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  // Safari 27.2 can't read back a canvas that is made without it.
  const context = canvas.getContext('2d', { willReadFrequently: true })!;
  context.drawImage(image, 0, 0);
  return context.getImageData(0, 0, image.width, image.height);
}

/** The centre of the element's box, as a viewport point. */
export function centreOf(element: Element): readonly [number, number] {
  const { left, top, width, height } = element.getBoundingClientRect();

  return [left + width / 2, top + height / 2];
}

/**
 * Presses and releases the pointer at the element's centre. It reaches an
 * element that `userEvent.click` doesn't reach in every engine: one that
 * another element covers, or one of several buttons directly in a shadow root.
 */
export async function clickCentre(element: Element): Promise<void> {
  await commands.pointerPress(...centreOf(element));
  await commands.pointerRelease();
  await nextFrame();
}

/**
 * Whether a press gives focus to a native control in this engine, which a row
 * compares an element of the same kind with. `html` has the control,
 * `pressed` selects the element that is pressed, and `control` the one that
 * takes focus, such as a `<label>`'s input.
 */
export async function pressFocuses(
  html: string,
  pressed = '*',
  control: string = pressed,
): Promise<boolean> {
  const box = document.createElement('div');
  box.style.cssText = 'position: fixed; top: 40px; left: 40px;';
  box.innerHTML = html;
  document.body.append(box);
  await clickCentre(box.querySelector(pressed)!);
  const isFocused = document.activeElement === box.querySelector(control);
  box.remove();

  return isFocused;
}

/**
 * A page's `reset`, then the restore file that the package publishes. Layered,
 * both are in `@layer base`, as a Tailwind 4 page imports the file with
 * `layer(base)`. Unlayered, both are outside any layer.
 */
export function restoredReset(reset: string, layered = true): string {
  return layered
    ? `@layer base { ${reset} } @layer base { ${preflightRestore} }`
    : `${reset} ${preflightRestore}`;
}

/** Where a page places its reset and the restore file. */
export const RESTORE_LAYERS = [
  ['in @layer base', true],
  ['unlayered', false],
] as const;

/** The element's parent in the flat tree, through its slot and its host. */
function flatParent(element: Element): Element | null {
  return (
    element.assignedSlot ??
    element.parentElement ??
    (element.parentNode as ShadowRoot | null)?.host ??
    null
  );
}

/** The opacity the element is painted at: its own and its ancestors'. */
function paintedOpacity(element: Element, pseudo?: string): number {
  let opacity = Number(getComputedStyle(element, pseudo).opacity);

  for (let node = flatParent(element); node; node = flatParent(node)) {
    opacity *= Number(getComputedStyle(node).opacity);
  }

  return opacity;
}

function withAlpha(
  channels: readonly number[],
  opacity: number,
): readonly number[] {
  return [
    ...channels.slice(0, 3),
    Math.round(channels[3]! * opacity * 100) / 100,
  ];
}

/**
 * The colour that `property` paints on the element, as sRGB channels, with
 * its alpha multiplied by the opacity of the element and of its flat-tree
 * ancestors.
 */
export function paintedColor(
  element: Element,
  property: string,
  pseudo?: string,
): readonly number[] {
  return withAlpha(
    srgb(getComputedStyle(element, pseudo).getPropertyValue(property)),
    paintedOpacity(element, pseudo),
  );
}

/**
 * A token's colour as {@link paintedColor} reads it, drawn at `opacity`.
 */
export function expectedColor(
  color: string | number,
  opacity: string | number = 1,
): readonly number[] {
  return withAlpha(
    srgb(resolveComputed('color', String(color))),
    Number(opacity),
  );
}
