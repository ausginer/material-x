/**
 * Reads a linear progress indicator's drawing from a screenshot. The indicator
 * is drawn in `ACTIVE` with its track in `TRACK`, on white, so each pixel is
 * classified by its color.
 */
import type LinearProgressIndicator from '../../src/progress-indicator/linear-progress-indicator.ts';
import '../../src/progress-indicator/linear-progress-indicator.ts';
import { capture } from '../browser.ts';

export const ACTIVE = 'rgb(255, 0, 0)';
export const TRACK = 'rgb(0, 0, 255)';

/** The box's width in the rows that read the drawing. */
export const WIDTH = 240;

/**
 * The white frame's margin above and below the indicator, which is a whole
 * number of pixels at each `zoom` that a row uses.
 */
const MARGIN = 20;

/** A run of pixels along a row, from `start` to `end` in CSS px. */
export type Run = Readonly<{ start: number; end: number }>;

export type Drawing = Readonly<{
  /** The share of a pixel that the active color covers, by row and column. */
  active: (x: number, y: number) => number;
  /** The share of a pixel that the track color covers. */
  track: (x: number, y: number) => number;
  /** The indicator's size in CSS px, and the pixels per CSS px. */
  width: number;
  height: number;
  scale: number;
}>;

export function createIndicator(
  attributes: Readonly<Record<string, string>> = {},
): LinearProgressIndicator {
  const indicator = document.createElement('mx-linear-progress-indicator');

  for (const [name, value] of Object.entries(attributes)) {
    indicator.setAttribute(name, value);
  }

  indicator.style.inlineSize = `${WIDTH}px`;
  indicator.style.setProperty('--md-progress-indicator-color', ACTIVE);
  indicator.style.setProperty('--md-progress-indicator-track-color', TRACK);

  const frame = document.createElement('div');
  frame.style.cssText = `display: inline-block; padding: ${MARGIN}px 0; background: white; line-height: 0`;
  frame.append(indicator);
  document.body.append(frame);

  return indicator;
}

/** Pauses every animation and transition of the drawing at `time` ms. */
export function pauseAt(
  indicator: LinearProgressIndicator,
  time: number,
): void {
  for (const animation of indicator.shadowRoot!.getAnimations()) {
    animation.pause();
    animation.currentTime = time;
  }
}

/** The names of the drawing's animations that are running. */
export function runningAnimations(
  indicator: LinearProgressIndicator,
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
 * A screenshot of the indicator, which the frame that holds it surrounds. The
 * lengths are the ones at `zoom: 1`, whatever `zoom` the frame has.
 */
export async function read(
  indicator: LinearProgressIndicator,
): Promise<Drawing> {
  const frame = indicator.parentElement!;
  const image = await capture(frame);
  const zoom = Number(frame.style.zoom || 1);
  const scale = (image.width / frame.getBoundingClientRect().width) * zoom;
  const { width, height } = indicator.getBoundingClientRect();

  return {
    active: (x, y) => {
      const at =
        (Math.floor((y + MARGIN) * scale) * image.width +
          Math.floor(x * scale)) *
        4;
      const [r = 255, g = 255] = image.data.slice(at, at + 2);

      return (r - g) / 255;
    },
    track: (x, y) => {
      const at =
        (Math.floor((y + MARGIN) * scale) * image.width +
          Math.floor(x * scale)) *
        4;
      const [r = 255, , b = 255] = image.data.slice(at, at + 3);

      return (b - r) / 255;
    },
    width: width / zoom,
    height: height / zoom,
    scale,
  };
}

/**
 * The runs of `color` along the row at `y`, sampled at each device pixel's
 * centre, where the color covers at least half of the pixel.
 */
export function runs(
  drawing: Drawing,
  color: 'active' | 'track',
  y: number = drawing.height / 2,
): readonly Run[] {
  const found: Run[] = [];
  const step = 1 / drawing.scale;
  let start: number | null = null;

  for (let x = step / 2; x < drawing.width; x += step) {
    const inside = drawing[color](x, y) >= 0.5;

    if (inside && start === null) {
      start = x - step / 2;
    } else if (!inside && start !== null) {
      found.push({ start, end: x - step / 2 });
      start = null;
    }
  }

  if (start !== null) {
    found.push({ start, end: drawing.width });
  }

  return found;
}

/**
 * The active color's vertical centre in each column from `from` to `to`, as
 * an offset from the box's centre line, down being positive.
 */
export function centreLine(
  drawing: Drawing,
  from: number,
  to: number,
): ReadonlyArray<readonly [x: number, offset: number]> {
  const step = 1 / drawing.scale;
  const line: Array<readonly [number, number]> = [];

  for (let x = from + step / 2; x < to; x += step) {
    let weight = 0;
    let sum = 0;

    for (let y = step / 2; y < drawing.height; y += step) {
      const share = Math.max(drawing.active(x, y), 0);
      weight += share;
      sum += share * y;
    }

    if (weight > 0) {
      line.push([x, sum / weight - drawing.height / 2]);
    }
  }

  return line;
}

/** A CSS `cubic-bezier()` as a function of the input progress. */
export function cubicBezier(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): (x: number) => number {
  const curve = (a: number, b: number, t: number) =>
    3 * a * t * (1 - t) ** 2 + 3 * b * t ** 2 * (1 - t) + t ** 3;

  return (x) => {
    if (x <= 0) {
      return 0;
    }

    if (x >= 1) {
      return 1;
    }

    let low = 0;
    let high = 1;

    for (let i = 0; i < 60; i++) {
      const t = (low + high) / 2;

      if (curve(x1, x2, t) < x) {
        low = t;
      } else {
        high = t;
      }
    }

    return curve(y1, y2, (low + high) / 2);
  };
}
