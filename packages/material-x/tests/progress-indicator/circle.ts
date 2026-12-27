/**
 * Reads a circular progress indicator's drawing from a screenshot, along rays
 * from its centre. The indicator is drawn in `ACTIVE` with its track in
 * `TRACK`, on white, at `SIZE`, so each pixel is classified by its color.
 * Angles are in degrees, clockwise from 12 o'clock.
 */
import type CircularProgressIndicator from '../../src/progress-indicator/circular-progress-indicator.ts';
import '../../src/progress-indicator/circular-progress-indicator.ts';
import { capture } from '../browser.ts';

export const ACTIVE = 'rgb(255, 0, 0)';
export const TRACK = 'rgb(0, 0, 255)';

/** The box's size in the rows that read the drawing: ten times the wavy box. */
export const SIZE = 480;

/** The white frame's margin around the indicator. */
const MARGIN = 8;

export type Circle = Readonly<{
  /** The share of the pixel at an angle and a radius that a color covers. */
  cover: (color: 'active' | 'track', angle: number, radius: number) => number;
  /**
   * The color's centre along the ray at `angle`: the mean radius that it
   * covers, weighted by its share, or `null` where it covers none.
   */
  centre: (color: 'active' | 'track', angle: number) => number | null;
}>;

/**
 * The HTML of an indicator in its white frame, drawn as `createIndicator`
 * draws it, for a row whose indicator the parser creates.
 */
export function indicatorMarkup(
  attributes: string,
  size: number = SIZE,
): string {
  return `<div style="display: inline-block; padding: ${MARGIN}px; background: white; line-height: 0"><mx-circular-progress-indicator ${attributes} style="inline-size: ${size}px; block-size: ${size}px; --md-progress-indicator-color: ${ACTIVE}; --md-progress-indicator-track-color: ${TRACK}"></mx-circular-progress-indicator></div>`;
}

export function createIndicator(
  attributes: Readonly<Record<string, string>> = {},
  size: number = SIZE,
): CircularProgressIndicator {
  const indicator = document.createElement('mx-circular-progress-indicator');

  for (const [name, value] of Object.entries(attributes)) {
    indicator.setAttribute(name, value);
  }

  indicator.style.inlineSize = `${size}px`;
  indicator.style.blockSize = `${size}px`;
  indicator.style.setProperty('--md-progress-indicator-color', ACTIVE);
  indicator.style.setProperty('--md-progress-indicator-track-color', TRACK);

  const frame = document.createElement('div');
  frame.style.cssText = `display: inline-block; padding: ${MARGIN}px; background: white; line-height: 0`;
  frame.append(indicator);
  document.body.append(frame);

  return indicator;
}

/** The drawing's SVG, whose `<animate>` timeline the rows pause and seek. */
export function svgOf(indicator: CircularProgressIndicator): SVGSVGElement {
  return indicator.shadowRoot!.querySelector('svg')!;
}

/**
 * The `<animate>` toward the wave and the one toward the ring, by their ends:
 * each change of the shape moves its own to the end of the arc.
 */
export function animatesOf(
  indicator: CircularProgressIndicator,
): readonly [grow: SVGAnimateElement, shrink: SVGAnimateElement] {
  const root = indicator.shadowRoot!;
  const ring = root.querySelector('.track')!.getAttribute('d');
  const animates = [...root.querySelectorAll('animate')];
  const towardRing = (animate: SVGAnimateElement) =>
    animate.getAttribute('to') === ring;

  return [
    animates.find((animate) => !towardRing(animate))!,
    animates.find(towardRing)!,
  ];
}

/** Pauses every CSS animation and transition of the drawing at `time` ms. */
export function pauseAt(
  indicator: CircularProgressIndicator,
  time: number,
): void {
  for (const animation of indicator.shadowRoot!.getAnimations()) {
    animation.pause();
    animation.currentTime = time;
  }
}

/**
 * Pauses the `<animate>` timeline `time` ms after `animate` began. Without an
 * `animate`, `time` ms after the timeline's current time.
 */
export function seekShape(
  indicator: CircularProgressIndicator,
  time: number,
  animate?: SVGAnimateElement,
): void {
  const svg = svgOf(indicator);
  svg.pauseAnimations();
  svg.setCurrentTime(
    (animate ? animate.getStartTime() : svg.getCurrentTime()) + time / 1000,
  );
}

/** Whether an `<animate>` is between its begin and its end. */
export function isActive(
  indicator: CircularProgressIndicator,
  animate: SVGAnimateElement,
): boolean {
  try {
    const now = svgOf(indicator).getCurrentTime();
    const start = animate.getStartTime();

    return now >= start && now < start + animate.getSimpleDuration();
  } catch {
    // An `<animate>` that has no current interval throws.
    return false;
  }
}

/** The names of the drawing's CSS animations and transitions that run. */
export function runningAnimations(
  indicator: CircularProgressIndicator,
): readonly string[] {
  return indicator
    .shadowRoot!.getAnimations()
    .filter(({ playState }) => playState === 'running')
    .map((animation) =>
      animation instanceof CSSAnimation
        ? animation.animationName
        : (animation as CSSTransition).transitionProperty,
    );
}

/**
 * A screenshot of the indicator, read along rays from its centre. The frame is
 * its white frame, or an iframe that holds only that frame at its top left.
 */
export async function read(
  indicator: CircularProgressIndicator,
  frame: HTMLElement = indicator.parentElement!,
): Promise<Circle> {
  const image = await capture(frame);
  const scale = image.width / frame.getBoundingClientRect().width;
  const { width } = indicator.getBoundingClientRect();
  const centre = MARGIN + width / 2;

  const cover: Circle['cover'] = (color, angle, radius) => {
    const theta = (angle * Math.PI) / 180;
    const x = Math.floor((centre + radius * Math.sin(theta)) * scale);
    const y = Math.floor((centre - radius * Math.cos(theta)) * scale);
    const at = (y * image.width + x) * 4;
    const [r = 255, g = 255, b = 255] = image.data.slice(at, at + 3);

    return color === 'active' ? (r - g) / 255 : (b - r) / 255;
  };

  return {
    cover,
    centre: (color, angle) => {
      const step = 1 / scale;
      let weight = 0;
      let sum = 0;

      for (let radius = step / 2; radius < width / 2; radius += step) {
        const share = Math.max(cover(color, angle, radius), 0);
        weight += share;
        sum += share * radius;
      }

      return weight > 0.5 ? sum / weight : null;
    },
  };
}

/**
 * How many of 360 points along the circle of `radius`, one a degree, the
 * indicator paints in `color`, an `rgb()` value, each channel within 8. A row
 * reads a color that `read` doesn't classify with it, such as a system color.
 */
export async function countPainted(
  indicator: CircularProgressIndicator,
  radius: number,
  color: string,
): Promise<number> {
  const frame = indicator.parentElement!;
  const image = await capture(frame);
  const scale = image.width / frame.getBoundingClientRect().width;
  const centre = MARGIN + indicator.getBoundingClientRect().width / 2;
  const expected = color.match(/\d+/gu)!.slice(0, 3).map(Number);
  let count = 0;

  for (let angle = 0; angle < 360; angle++) {
    const theta = (angle * Math.PI) / 180;
    const x = Math.floor((centre + radius * Math.sin(theta)) * scale);
    const y = Math.floor((centre - radius * Math.cos(theta)) * scale);
    const at = (y * image.width + x) * 4;
    const painted = image.data.slice(at, at + 3);

    if (
      expected.every(
        (channel, index) => Math.abs(channel - painted[index]!) <= 8,
      )
    ) {
      count += 1;
    }
  }

  return count;
}

/**
 * The angles that `color` covers along the circle of `radius`, in steps of
 * 0.25°, as runs `[from, to]` clockwise from 0. A run that crosses 12 o'clock
 * ends past 360.
 */
export function arcs(
  circle: Circle,
  color: 'active' | 'track',
  radius: number,
): ReadonlyArray<readonly [from: number, to: number]> {
  const step = 0.25;
  const inside = (angle: number) =>
    circle.cover(color, angle % 360, radius) >= 0.5;
  // Starts at an angle outside the color, so no run is split at the start.
  let start = 0;

  while (inside(start) && start < 360) {
    start += step;
  }

  if (start >= 360) {
    return [[0, 360]];
  }

  const found: Array<readonly [number, number]> = [];
  let from: number | null = null;

  for (let angle = start; angle <= start + 360; angle += step) {
    if (inside(angle) && from === null) {
      from = angle;
    } else if (!inside(angle) && from !== null) {
      found.push([from % 360, (from % 360) + angle - step - from]);
      from = null;
    }
  }

  return found.toSorted(([a], [b]) => a - b);
}

/** The angular distance from `a` to `b`, from −180° to 180°. */
export function angleBetween(a: number, b: number): number {
  return ((((b - a) % 360) + 540) % 360) - 180;
}
