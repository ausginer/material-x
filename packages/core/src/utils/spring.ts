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
  stiffness: number,
  damping: number,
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

type Sample = readonly [offsets: readonly number[], values: readonly number[]];

/**
 * The offsets in [0, 1] of the stops that draw `value` with lines. A segment
 * is split until its line is within `tolerance` of `value` at its quarter
 * points. The first offset is 0 and the last is 1.
 *
 * The caller draws the last stop at the target, a step within the settle
 * threshold of where the spring is then.
 */
function sample(value: (offset: number) => number, tolerance: number): Sample {
  const offsets = [0];
  const values = [value(0)];

  // A segment's ends and middle are known. Its quarter points are its
  // halves' middles, so each point is evaluated once.
  const split = (
    from: number,
    to: number,
    start: number,
    middle: number,
    end: number,
  ): void => {
    const first = value(from + (to - from) * 0.25);
    const third = value(from + (to - from) * 0.75);
    const off = (x: number, share: number) =>
      Math.abs(x - (start + (end - start) * share)) > tolerance;

    if (off(first, 0.25) || off(middle, 0.5) || off(third, 0.75)) {
      const half = from + (to - from) * 0.5;

      split(from, half, start, first, middle);
      split(half, to, middle, third, end);
    } else {
      offsets.push(to);
      values.push(end);
    }
  };

  split(0, 1, values[0]!, value(0.5), value(1));

  return [offsets, values];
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
  const { at, duration } = solve(
    spring.stiffness,
    spring.damping,
    -1,
    0,
    threshold,
  );
  const seconds = duration / 1000;
  const displacement = (offset: number) => at(offset * seconds)[0];
  const [offsets] = sample(displacement, TOLERANCE);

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
 * The springs that the running {@link startTogether} starts at its end, and how
 * each starts, in the order of their latest calls. It is absent outside one.
 */
let waiting: Map<Spring, () => void> | undefined;

/**
 * Moves a numeric CSS property of an element as a spring, with Web Animations.
 * Use it for a motion that can get a new target before it ends, such as a press
 * released early or a drag released into a fling. The spring to the new target
 * starts from the value's current position and velocity, so the motion doesn't
 * jump. A CSS transition keeps the position there, but not the velocity.
 *
 * In this example, the button's CSS sets `--stiffness: 800` and
 * `--damping: 0.6`, and draws the value with
 * `scale: calc(1 - 0.1 * var(--press))`:
 *
 * ```ts
 * CSS.registerProperty({
 *   name: '--press',
 *   syntax: '<number>',
 *   inherits: false,
 *   initialValue: '0',
 * });
 *
 * const spring = new Spring(button, '--press', '--stiffness', '--damping');
 *
 * spring.to(1);
 * ```
 *
 * A later `spring.to(0)` moves the value back from wherever it is then.
 *
 * The caller makes sure that:
 *
 * - The property's computed value is a `<number>`. It is a custom property
 *   registered with `syntax: '<number>'`, or a property such as `opacity`. A
 *   custom property that isn't registered doesn't interpolate.
 * - The property accepts every value that the spring passes through, overshoot
 *   included. For a property with a limited range, move a registered custom
 *   property and clamp it where it is used, as
 *   `flex-grow: max(0, var(--grow))`.
 * - The element is connected when {@link Spring.to} is called, because `to`
 *   reads the stiffness and the damping from it.
 * - The element has a box, when its descendants inherit the value and draw it.
 *   A `display: contents` element has none. Firefox doesn't update such an
 *   animation at each frame: the descendants see the value only when something
 *   else updates the page's style, and when the animation finishes.
 *
 * Under `prefers-reduced-motion: reduce`, the value moves to its target at
 * once.
 */
export class Spring {
  readonly #element: Element;
  readonly #property: string;
  // The name that a keyframe object takes: a custom property's as it is, and
  // a standard property's in camelCase, as `fillOpacity` for `fill-opacity`.
  readonly #keyframeProperty: string;
  readonly #stiffness: string;
  readonly #damping: string;

  readonly #effect: KeyframeEffect;

  #animation: Animation | undefined;
  #target = 0;
  // The running spring's motion, absent while the value is held.
  #motion: SpringMotion | undefined;

  /**
   * Makes a spring that moves `property` of `element`. Nothing moves until the
   * first call of {@link Spring.to} or {@link Spring.set}. {@link Spring} has an
   * example, and the conditions for the element and the property.
   *
   * @param element - The element whose property moves.
   * @param property - The property's CSS name, such as `--press` or
   *   `opacity`.
   * @param stiffness - The name of the element's custom property that holds the
   *   spring's stiffness, a finite number greater than 0.
   * @param damping - The name of the element's custom property that holds the
   *   spring's damping ratio, a finite number greater than 0.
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

    this.#effect = new KeyframeEffect(element, null, { fill: 'both' });
  }

  /**
   * The `Animation` that the latest call of {@link Spring.to} or
   * {@link Spring.set} made, or `undefined` before the first call. Use it to
   * wait for the end of the motion, or to pause or seek it, and change nothing
   * else of it. Unlike `getAnimations()`, it doesn't make the browser compute
   * the style.
   *
   * - Each call replaces it, so read it after the call. In
   *   {@link startTogether}, it is replaced only when the callback has returned.
   * - The next call cancels it, which rejects its `finished` unless that has
   *   already resolved. `finished` never resolves during the call that made the
   *   `Animation`, so it can reject after {@link Spring.set} too, which has no
   *   motion. While the `Animation` is paused, `finished` doesn't resolve, even
   *   at the end of the motion.
   * - The next spring starts from the value and the velocity at its
   *   `currentTime`, so pausing or seeking it moves that start.
   */
  get animation(): Animation | undefined {
    return this.#animation;
  }

  /**
   * Starts a spring towards `target` from the value's current position, and
   * holds the value at `target` after the motion. {@link Spring} has the
   * conditions for the element and the property.
   *
   * - The element's own style of the property doesn't show, during the motion or
   *   after it, unless it is `!important`.
   * - The value is above every animation of the property made before the call. An
   *   animation of the property made after the call covers the value until the
   *   next call of `to` or {@link Spring.set}.
   * - The stiffness and the damping are read from the element at each call, so a
   *   change of them takes effect at the next call.
   * - That read makes the browser compute the style again when something changed
   *   it, as the start of another spring does. To move several springs, call
   *   `to` in {@link startTogether}, which avoids that.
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

    const style = getComputedStyle(this.#element);
    // Read once, so that the checks and the motion have one time. A spring that
    // waits for the end of `startTogether` is at its own start, and its
    // animation is still the replaced one.
    const time = waiting?.has(this)
      ? 0
      : (this.#animation?.currentTime as number | undefined);
    // Where the value is now, which a motion in progress moves off its target.
    let position = this.#target;
    let current = 0;

    if (time === undefined) {
      position = parseFloat(style.getPropertyValue(this.#property));
    } else if (this.#motion && time < this.#motion.duration) {
      const [displacement, speed] = this.#motion.at(
        // Before the animation's start, the value is where the spring starts.
        Math.max(time, 0) / 1000,
      );

      position += displacement;
      current = speed;
    }

    this.#play(
      target,
      solve(
        parseFloat(style.getPropertyValue(this.#stiffness)),
        parseFloat(style.getPropertyValue(this.#damping)),
        position - target,
        velocity ?? current,
        DEFAULT_THRESHOLD,
      ),
    );
  }

  /**
   * Moves the value to `value` at once and holds it there, with no velocity. Use
   * it to place the value without a motion.
   *
   * - The element's own style of the property doesn't show while the value is
   *   held, unless it is `!important`.
   * - The value is above every animation of the property made before the call. An
   *   animation of the property made after the call covers the value until the
   *   next call of {@link Spring.to} or `set`.
   *
   * @param value - The value to hold.
   */
  set(value: number): void {
    this.#play(value, undefined);
  }

  #play(target: number, motion: SpringMotion | undefined): void {
    this.#target = target;
    this.#motion = motion;

    if (waiting) {
      // A spring that waits already moves to the end, because the latest call
      // of a property is on top.
      waiting.delete(this);
      waiting.set(this, () => {
        this.#start();
      });
    } else {
      this.#start();
    }
  }

  /** Replaces the animation with one of the latest call's target and motion. */
  #start(): void {
    const duration = this.#motion?.duration ?? 0;
    // The held value is both ends: a lone keyframe is the end, and the element's
    // own value is then the start, which shows before the animation starts.
    let keyframes: Keyframe[] | PropertyIndexedKeyframes = {
      [this.#keyframeProperty]: [this.#target, this.#target],
    };

    if (this.#motion && duration) {
      const seconds = duration / 1000;
      const displacement = (offset: number) =>
        this.#motion!.at(offset * seconds)[0];

      const [offsets, values] = sample(
        displacement,
        TOLERANCE * this.#motion.amplitude,
      );

      keyframes = offsets.map((offset, i) => ({
        offset,
        [this.#keyframeProperty]:
          offset === 1 ? this.#target : this.#target + values[i]!,
      }));
    }

    // The replaced animation is canceled before the shared effect changes:
    // WebKit finishes an animation whose effect's end moves to or before its
    // current time. A new animation is above every animation of the property
    // made before it, and taking the effect leaves the replaced one with none.
    this.#animation?.cancel();
    this.#effect.setKeyframes(keyframes);
    this.#effect.updateTiming({ duration });
    this.#animation = new Animation(
      this.#effect,
      this.#element.ownerDocument.timeline,
    );
    this.#animation.play();
  }
}

/**
 * Starts several springs with one computation of the style. Use it when one
 * event moves more than one {@link Spring}. Each {@link Spring.to} reads the
 * computed style and then starts an animation, which makes the style out of
 * date, so springs that start one after another make the browser compute it
 * again for each. `startTogether` puts all the reads first and all the starts
 * after them, so the browser computes the style at most once for all the springs
 * that move in `callback`.
 *
 * In this example, a press moves the button's own spring, and `onPress` moves
 * the springs of the buttons beside it:
 *
 * ```ts
 * function press(spring: Spring, onPress: () => void): void {
 *   startTogether(() => {
 *     spring.to(1);
 *     onPress();
 *   });
 * }
 * ```
 *
 * It calls `callback` once, at once, and covers every `to` and `set` of every
 * `Spring` until `callback` returns, also in the functions that `callback`
 * calls. The springs start before `startTogether` returns, with the values, the
 * velocities and the order that the calls have one after another.
 *
 * The caller makes sure that:
 *
 * - `callback` moves the springs synchronously. A call of `to` or `set` after
 *   an `await` isn't covered, and its spring starts by itself.
 * - `callback` doesn't change the style between two calls of `to`. A change
 *   makes the browser compute the style again.
 *
 * What differs from calls one after another:
 *
 * - Until `callback` returns, each property keeps the value that it had before,
 *   and {@link Spring.animation} is still the replaced one. So the first call
 *   of a `Spring` doesn't see a value that another `Spring` gets in the same
 *   `callback`. To start from that value, give it to the `Spring` with
 *   {@link Spring.set} before `to`.
 * - An animation that `callback` itself makes of a spring's property, such as
 *   with `element.animate()`, is below the spring's, even when `callback` makes
 *   it after the call. To have it above, make it after `startTogether`.
 * - A `startTogether` in `callback` joins this one, which starts all the
 *   springs. When the inner one returns, none has started.
 * - When `callback` throws, the springs that it moved still start, and
 *   `startTogether` throws the error.
 *
 * @param callback - Moves the springs.
 */
export function startTogether(callback: () => void): void {
  if (waiting) {
    callback();
    return;
  }

  const springs = new Map<Spring, () => void>();
  waiting = springs;

  try {
    callback();
  } finally {
    waiting = undefined;

    for (const start of springs.values()) {
      start();
    }
  }
}
