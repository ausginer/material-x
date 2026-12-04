/**
 * A damped spring of mass 1, as Material's spring tokens and Compose's
 * `spring()` give one.
 *
 * Both parameters are finite and greater than 0.
 */
export type SpringParameters = Readonly<{
  /** The stiffness k. The spring's angular frequency is √k per second. */
  stiffness: number;
  /**
   * The damping ratio ζ. Below 1 the spring overshoots its target, and from 1
   * it doesn't.
   */
  damping: number;
}>;

/** A spring's change of a whole range from rest, as a CSS transition. */
export type SpringTransition = Readonly<{
  /** A CSS `linear()` easing that draws the spring. */
  easing: string;
  /** The time, in whole milliseconds, at which the spring settles. */
  duration: number;
}>;

/** A spring's displacement from its target and its velocity at a time. */
type SpringState = readonly [displacement: number, velocity: number];

type SpringMotion = Readonly<{
  /** The state at a time in seconds. */
  at: (seconds: number) => SpringState;
  /** The settle time, in whole milliseconds. */
  duration: number;
  /** √(x0² + (v0/ω)²), which the threshold and the tolerance are shares of. */
  amplitude: number;
}>;

const DEFAULT_THRESHOLD = 0.002;

/** The largest gap between a sampled line and the spring, of its amplitude. */
const TOLERANCE = 0.001;

/**
 * Solves the damped harmonic oscillator from displacement `x0` and velocity
 * `v0`, in closed form.
 *
 * The settle time is the first whole millisecond after which the displacement
 * stays within `threshold` of the amplitude √(x0² + (v0/ω)²). The displacement
 * is monotonic between two of its extrema, so the search steps from extremum
 * to extremum until one is within the bound, and bisects the step that
 * crosses it. An overdamped or critically damped spring has at most one
 * extremum, after which the displacement only shrinks.
 */
function solve(
  { stiffness, damping }: SpringParameters,
  x0: number,
  v0: number,
  threshold: number,
): SpringMotion {
  const omega = Math.sqrt(stiffness);
  const decay = damping * omega;
  let at: SpringMotion['at'];
  // The first extremum after the start. Where it isn't a positive finite
  // time, the displacement is monotonic from the start.
  let extremum: number;
  // The search's step: from one extremum to the next, or a time constant of
  // the decay where there is no next one.
  let step: number;

  if (damping < 1) {
    const frequency = omega * Math.sqrt(1 - damping * damping);
    const b = (v0 + decay * x0) / frequency;
    const d = x0 * frequency + decay * b;

    at = (t) => {
      const e = Math.exp(-decay * t);
      const cos = Math.cos(frequency * t);
      const sin = Math.sin(frequency * t);

      return [e * (x0 * cos + b * sin), e * (v0 * cos - d * sin)] as const;
    };

    // The velocity is 0 where tan(ω_d·t) = v0 / d.
    const phase = Math.atan(v0 / d);
    extremum = (phase > 0 ? phase : phase + Math.PI) / frequency;
    step = Math.PI / frequency;
  } else if (damping === 1) {
    const b = v0 + omega * x0;

    at = (t) => {
      const e = Math.exp(-omega * t);
      const x = x0 + b * t;

      return [e * x, e * (b - omega * x)] as const;
    };

    extremum = v0 / (omega * b);
    step = 1 / omega;
  } else {
    const root = omega * Math.sqrt(damping * damping - 1);
    const slow = root - decay;
    const fast = -root - decay;
    const c2 = (v0 - slow * x0) / (fast - slow);
    const c1 = x0 - c2;

    at = (t) => {
      const e1 = c1 * Math.exp(slow * t);
      const e2 = c2 * Math.exp(fast * t);

      return [e1 + e2, slow * e1 + fast * e2] as const;
    };

    extremum = Math.log(-(c2 * fast) / (c1 * slow)) / (slow - fast);
    step = -1 / slow;
  }

  const amplitude = Math.hypot(x0, v0 / omega);
  const bound = threshold * amplitude;
  const exceeds = (t: number) => Math.abs(at(t)[0]) > bound;

  let from = 0;
  let to = extremum > 0 && extremum < Infinity ? extremum : step;

  while (exceeds(to)) {
    from = to;
    to += step;
  }

  if (!exceeds(from)) {
    return { at, duration: 0, amplitude };
  }

  while (to - from > 1e-7) {
    const middle = (from + to) / 2;

    if (exceeds(middle)) {
      from = middle;
    } else {
      to = middle;
    }
  }

  return { at, duration: Math.ceil(to * 1000), amplitude };
}

/**
 * The offsets in [0, 1] of the stops that draw `value` with lines. A segment
 * is split until its line is within `tolerance` of `value` at its quarter
 * points. The first offset is 0 and the last is 1.
 *
 * The caller draws the last stop at the target, a step within the settle
 * threshold of where the spring is then.
 */
function sample(value: (offset: number) => number, tolerance: number) {
  const offsets = [0];

  const split = (from: number, to: number): void => {
    const off = [0.25, 0.5, 0.75].some((share) => {
      const line = value(from) + (value(to) - value(from)) * share;

      return Math.abs(value(from + (to - from) * share) - line) > tolerance;
    });

    if (off) {
      split(from, (from + to) / 2);
      split((from + to) / 2, to);
    } else {
      offsets.push(to);
    }
  };

  split(0, 1);

  return offsets;
}

/**
 * A spring's change from 0 to 1, starting at rest, as a CSS `linear()` easing
 * and the duration it takes to settle. It needs no DOM, so it runs at build
 * time.
 *
 * @param spring - The spring.
 * @param threshold - The share of the change within which the spring settles.
 *   The default, 0.002, suits a value that CSS maps to lengths. A
 *   specification that names a threshold, such as Compose's progress spec,
 *   passes its own.
 */
export function springTransition(
  spring: SpringParameters,
  threshold: number = DEFAULT_THRESHOLD,
): SpringTransition {
  const { at, duration } = solve(spring, -1, 0, threshold);
  const seconds = duration / 1000;
  const displacement = (offset: number) => at(offset * seconds)[0];
  const offsets = sample(displacement, TOLERANCE);

  const stops = offsets.map((offset, i) =>
    i === 0
      ? '0'
      : i === offsets.length - 1
        ? '1'
        : `${Number((1 + displacement(offset)).toFixed(4))} ${Number((offset * 100).toFixed(3))}%`,
  );

  return { easing: `linear(${stops.join(',')})`, duration };
}

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

/**
 * Moves a numeric CSS property of an element as a spring, with Web
 * Animations. A new target starts a spring from the value's current position
 * and velocity, so a gesture that changes its target mid-flight, such as a
 * press released early or a drag released into a fling, moves on without a
 * jump in position or speed.
 *
 * The value has one `Animation` at most, which holds it at rest. Its
 * `currentTime` is the state: pausing or seeking it moves where the next spring
 * starts. The class writes no attribute and no inline style.
 *
 * The property is named as in CSS, and holds a `<number>`: a custom property
 * registered with `syntax: '<number>'`, or a property such as `opacity` or
 * `flex-grow`. A custom property that isn't registered doesn't interpolate.
 * The spring's stiffness and damping are read from two custom properties of the
 * element, at each {@link Spring.to}, so the element is connected then. Under
 * `prefers-reduced-motion: reduce` the value moves to its target at once.
 */
export class Spring {
  readonly #element: Element;
  readonly #property: string;
  // The name that a keyframe object takes: a custom property's as it is, and
  // a standard property's in camelCase, as `flexGrow` for `flex-grow`.
  readonly #keyframeProperty: string;
  readonly #stiffness: string;
  readonly #damping: string;
  #animation: Animation | undefined;
  #target = 0;
  // The running spring's motion, absent while the value is held.
  #motion: SpringMotion | undefined;

  /**
   * @param element - The element whose property moves.
   * @param property - The property's CSS name, such as `--press`, `opacity`
   *   or `flex-grow`.
   * @param stiffness - The name of the custom property that holds the
   *   spring's stiffness, a finite number greater than 0.
   * @param damping - The name of the custom property that holds the spring's
   *   damping ratio, a finite number greater than 0.
   */
  constructor(
    element: Element,
    property: string,
    stiffness: string,
    damping: string,
  ) {
    this.#element = element;
    this.#property = property;
    this.#keyframeProperty = property.startsWith('--')
      ? property
      : property.replace(/-([a-z])/gu, (_, letter: string) =>
          letter.toUpperCase(),
        );
    this.#stiffness = stiffness;
    this.#damping = damping;
  }

  /**
   * Starts a spring towards `target` from the value's current position.
   *
   * @param target - The value to settle at.
   * @param velocity - The velocity to start with, in the value's units per
   *   second, such as a fling's. By default, the velocity the value has.
   */
  to(target: number, velocity?: number): void {
    if (matchMedia(REDUCED_MOTION).matches) {
      this.set(target);
      return;
    }

    const [position, current] = this.#state();
    const style = getComputedStyle(this.#element);

    this.#play(
      target,
      solve(
        {
          stiffness: parseFloat(style.getPropertyValue(this.#stiffness)),
          damping: parseFloat(style.getPropertyValue(this.#damping)),
        },
        position - target,
        velocity ?? current,
        DEFAULT_THRESHOLD,
      ),
    );
  }

  /**
   * Holds `value` at once, with no velocity.
   *
   * @param value - The value to hold.
   */
  set(value: number): void {
    this.#play(value, undefined);
  }

  /** The value's position and velocity now. */
  #state(): SpringState {
    if (!this.#animation) {
      return [
        parseFloat(
          getComputedStyle(this.#element).getPropertyValue(this.#property),
        ),
        0,
      ];
    }

    const time = this.#animation.currentTime as number;

    if (!this.#motion || time >= this.#motion.duration) {
      return [this.#target, 0];
    }

    const [displacement, velocity] = this.#motion.at(time / 1000);

    return [this.#target + displacement, velocity];
  }

  #play(target: number, motion: SpringMotion | undefined): void {
    const property = this.#keyframeProperty;
    const duration = motion?.duration ?? 0;
    let keyframes: Keyframe[] = [{ [property]: target }];

    if (motion && duration) {
      const seconds = duration / 1000;
      const displacement = (offset: number) => motion.at(offset * seconds)[0];

      keyframes = sample(displacement, TOLERANCE * motion.amplitude).map(
        (offset) => ({
          offset,
          [property]: offset === 1 ? target : target + displacement(offset),
        }),
      );
    }

    this.#animation?.cancel();
    this.#animation = this.#element.animate(keyframes, {
      duration,
      fill: 'forwards',
    });
    this.#target = target;
    this.#motion = motion;
  }
}
