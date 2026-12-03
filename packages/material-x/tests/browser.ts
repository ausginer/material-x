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

import { page } from 'vitest/browser';
import preflightRestore from '../preflight-restore.css?raw';

/** Resolves after the next animation frame, so slot/layout updates settle. */
export async function nextFrame(): Promise<void> {
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => resolve());
  });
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

/** Parses a CSS pixel string (`"40px"`) into its numeric value. */
export function pixels(value: string | number): number {
  if (typeof value !== 'string' || !value.endsWith('px')) {
    throw new Error(`Expected a CSS pixel value, received ${String(value)}`);
  }

  return Number.parseFloat(value);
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

/**
 * Fast-forwards the finite animations inside `element`'s shadow root to their
 * end state, so a raster captures the settled rendering rather than a frame
 * mid-flight.
 *
 * Reveal animations (the checkbox `check-reveal`) declare their final frame in
 * `@keyframes` and hold it with `forwards`, so the end state does not exist
 * until the animation completes — screenshotting early captures a partially
 * revealed glyph. Two details make this necessary rather than optional: the
 * shared fixture's `animation: none` rule cannot reach these, because
 * `.mx-test-fixture *` does not match through a shadow boundary; and
 * `Document.getAnimations()` does not report them, so the shadow root has to be
 * asked directly. Infinite animations are skipped — `finish()` throws on them,
 * and they have no end state to settle to.
 */
export async function settleAnimations(element: HTMLElement): Promise<void> {
  const root = element.shadowRoot;

  if (!root) {
    return;
  }

  await Promise.all(
    root.getAnimations().map(async (animation) => {
      if (animation.effect?.getComputedTiming().iterations === Infinity) {
        return;
      }

      animation.finish();
      await animation.finished;
    }),
  );
}

/**
 * Lets a context consumer that connected under an already defined custom
 * element parent resolve its provider. The lookup waits for the parent's
 * definition, so it runs a microtask after the connect.
 */
export async function contextResolved(): Promise<void> {
  await Promise.resolve();
}

/**
 * The pixels that `frame` paints, from a screenshot of it after two frames, so
 * a row can read what the engine painted rather than a box it laid out.
 */
export async function capture(frame: HTMLElement): Promise<ImageData> {
  await nextFrame();
  await nextFrame();
  const image = new Image();
  image.src = `data:image/png;base64,${await page.screenshot({ element: frame, save: false })}`;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const context = canvas.getContext('2d')!;
  context.drawImage(image, 0, 0);
  return context.getImageData(0, 0, image.width, image.height);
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
