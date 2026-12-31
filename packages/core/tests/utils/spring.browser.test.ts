import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cdp, server } from 'vitest/browser';
import {
  Spring,
  type SpringParameters,
  springTransition,
  startTogether,
} from '../../src/utils/spring.ts';

/*
 * The oracle is the closed-form solution of the damped harmonic oscillator of
 * mass 1, written here apart from the implementation. The settle times are the
 * readings in `.plan/spring-motion-1/checks/spring-readings.txt`.
 */

type State = readonly [displacement: number, velocity: number];

/** Displacement from the target and velocity at `t` seconds, from (x0, v0). */
function oracle(
  { stiffness, damping }: SpringParameters,
  x0: number,
  v0: number,
  t: number,
): State {
  const w = Math.sqrt(stiffness);

  if (damping < 1) {
    const wd = w * Math.sqrt(1 - damping * damping);
    const b = (v0 + damping * w * x0) / wd;
    const e = Math.exp(-damping * w * t);
    const c = Math.cos(wd * t);
    const s = Math.sin(wd * t);

    return [
      e * (x0 * c + b * s),
      e * ((b * wd - damping * w * x0) * c - (x0 * wd + damping * w * b) * s),
    ];
  }

  if (damping === 1) {
    const e = Math.exp(-w * t);
    const b = v0 + w * x0;

    return [e * (x0 + b * t), e * (b - w * (x0 + b * t))];
  }

  const r = w * Math.sqrt(damping * damping - 1);
  const r1 = -damping * w + r;
  const r2 = -damping * w - r;
  const c2 = (v0 - r1 * x0) / (r2 - r1);
  const c1 = x0 - c2;

  return [
    c1 * Math.exp(r1 * t) + c2 * Math.exp(r2 * t),
    c1 * r1 * Math.exp(r1 * t) + c2 * r2 * Math.exp(r2 * t),
  ];
}

const FAST_SPATIAL: SpringParameters = { stiffness: 800, damping: 0.6 };
const DEFAULT_SPATIAL: SpringParameters = { stiffness: 380, damping: 0.8 };
const FAST_EFFECTS: SpringParameters = { stiffness: 3800, damping: 1 };
const OVERDAMPED: SpringParameters = { stiffness: 400, damping: 1.5 };

/** The expressive scheme's springs and their settle times at 0.2%. */
const EXPRESSIVE: ReadonlyArray<readonly [string, SpringParameters, number]> = [
  ['fast spatial', FAST_SPATIAL, 348],
  ['default spatial', DEFAULT_SPATIAL, 412],
  ['slow spatial', { stiffness: 200, damping: 0.8 }, 568],
  ['fast effects', FAST_EFFECTS, 138],
  ['default effects', { stiffness: 1600, damping: 1 }, 212],
  ['slow effects', { stiffness: 800, damping: 1 }, 300],
];

/**
 * The standard scheme's spatial springs. Its effects springs are the expressive
 * ones. The readings' scan gives fast spatial 155 ms: it stepped by 0.1 ms with
 * an accumulating error and missed the bound's last crossing, at 155.03 ms.
 */
const STANDARD: ReadonlyArray<readonly [string, SpringParameters, number]> = [
  ['fast spatial', { stiffness: 1400, damping: 0.9 }, 156],
  ['default spatial', { stiffness: 700, damping: 0.9 }, 220],
  ['slow spatial', { stiffness: 300, damping: 0.9 }, 335],
];

/** The largest gap between the drawn lines and the spring, of its amplitude. */
const TOLERANCE = 0.001;

/** What a serialized computed value can lose. */
const PRECISION = 1e-5;

const PROPERTY = '--spring-test-value';

beforeAll(() => {
  CSS.registerProperty({
    name: PROPERTY,
    syntax: '<number>',
    inherits: false,
    initialValue: '0',
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

/** An element whose `--k` and `--z` are the spring's parameters. */
function createElement(spring?: SpringParameters): HTMLElement {
  const element = document.createElement('div');

  if (spring) {
    element.style.setProperty('--k', String(spring.stiffness));
    element.style.setProperty('--z', String(spring.damping));
  }

  document.body.append(element);

  return element;
}

function createSpring(element: Element): Spring {
  return new Spring(element, PROPERTY, '--k', '--z');
}

function animationOf(element: Element): Animation {
  const animations = element.getAnimations();

  expect(animations).toHaveLength(1);

  return animations[0]!;
}

/** The value of `property` with the running animation paused at `ms`. */
function valueAt(element: Element, ms: number, property = PROPERTY): number {
  const animation = animationOf(element);

  animation.pause();
  animation.currentTime = ms;

  return parseFloat(getComputedStyle(element).getPropertyValue(property));
}

/** The computed value of the spring's property. */
function computedValue(element: Element): number {
  return parseFloat(getComputedStyle(element).getPropertyValue(PROPERTY));
}

/**
 * Moves the start of the element's animation to 1000 ms after its timeline's
 * current time, so its current time is below 0.
 */
async function startLater(element: Element): Promise<void> {
  const animation = animationOf(element);

  await animation.ready;
  animation.startTime = (animation.timeline!.currentTime as number) + 1000;

  expect(animation.currentTime).toBeLessThan(0);
}

/** Resolves at the next animation frame. */
async function frame(): Promise<void> {
  await new Promise((resolve) => {
    requestAnimationFrame(resolve);
  });
}

/**
 * How `animation` ends when `replace` replaces it: the name of the error that
 * its `finished` rejects with, or `resolved`, and the `cancel` and `finish`
 * events that it fires, in their order, within two frames.
 */
async function endingOf(
  animation: Animation,
  replace: () => void,
): Promise<readonly [string, readonly string[]]> {
  const events: string[] = [];

  for (const type of ['cancel', 'finish']) {
    animation.addEventListener(type, () => {
      events.push(type);
    });
  }

  const ending = animation.finished.then(
    () => 'resolved',
    (error: unknown) => (error instanceof DOMException ? error.name : 'other'),
  );

  replace();
  const result = await ending;
  await frame();
  await frame();

  return [result, events];
}

function endOf(element: Element): number {
  return animationOf(element).effect!.getComputedTiming().endTime as number;
}

describe('Spring', () => {
  it.each([
    ['an underdamped', FAST_SPATIAL],
    ['a critically damped', FAST_EFFECTS],
  ] as const)('should start %s spring at rest', (_, parameters) => {
    const element = createElement(parameters);
    createSpring(element).to(1);

    for (const ms of [2, 4, 8]) {
      const [x] = oracle(parameters, -1, 0, ms / 1000);

      expect(Math.abs(valueAt(element, ms) - (1 + x))).toBeLessThanOrEqual(
        TOLERANCE + PRECISION,
      );
    }
  });

  it('should peak at its overshoot at π/ω_d', () => {
    const element = createElement(FAST_SPATIAL);
    createSpring(element).to(1);

    const peak = valueAt(element, 139);

    expect(Math.abs(peak - 1.0948)).toBeLessThanOrEqual(TOLERANCE + PRECISION);
    // 15 ms either side, the spring is about 0.008 lower.
    expect(valueAt(element, 124)).toBeLessThan(peak);
    expect(valueAt(element, 154)).toBeLessThan(peak);
  });

  it('should not overshoot with an effects spring', () => {
    const element = createElement(FAST_EFFECTS);
    createSpring(element).to(1);

    for (let ms = 0; ms <= endOf(element); ms += 2) {
      expect(valueAt(element, ms)).toBeLessThanOrEqual(1);
    }
  });

  it.each(EXPRESSIVE)(
    'should settle the %s spring at its reading on its target',
    (_, spring, reading) => {
      const element = createElement(spring);
      createSpring(element).to(1);

      expect(endOf(element)).toBe(reading);
      expect(valueAt(element, reading)).toBe(1);
    },
  );

  it('should keep its position and velocity at a retarget', () => {
    const element = createElement(FAST_SPATIAL);
    const spring = createSpring(element);

    spring.to(1);
    valueAt(element, 100);
    spring.to(0);

    const [x, v] = oracle(FAST_SPATIAL, -1, 0, 0.1);
    const amplitude = Math.hypot(1 + x, v / Math.sqrt(800));

    expect(1 + x).toBeCloseTo(1.0111, 4);
    expect(v).toBeCloseTo(4.988, 3);

    for (const ms of [0, 5, 10, 20]) {
      const [y] = oracle(FAST_SPATIAL, 1 + x, v, ms / 1000);

      expect(Math.abs(valueAt(element, ms) - y)).toBeLessThanOrEqual(
        TOLERANCE * amplitude + PRECISION,
      );
    }
  });

  it('should start a retarget where its seeked animation is', () => {
    const element = createElement(FAST_SPATIAL);
    const spring = createSpring(element);

    spring.to(1);
    valueAt(element, 50);
    spring.to(0);

    const [x] = oracle(FAST_SPATIAL, -1, 0, 0.05);

    expect(valueAt(element, 0)).toBeCloseTo(1 + x, 4);
  });

  it('should start with the velocity it is given', () => {
    const element = createElement(FAST_SPATIAL);
    createSpring(element).to(1, 10);

    const amplitude = Math.hypot(1, 10 / Math.sqrt(800));

    for (const ms of [5, 10, 20]) {
      const [x] = oracle(FAST_SPATIAL, -1, 10, ms / 1000);

      expect(Math.abs(valueAt(element, ms) - (1 + x))).toBeLessThanOrEqual(
        TOLERANCE * amplitude + PRECISION,
      );
    }
  });

  it('should read its parameters from the element at each target', () => {
    const element = createElement();
    const spring = createSpring(element);

    element.style.setProperty('--k', '800');
    element.style.setProperty('--z', '0.6');
    spring.to(1);

    expect(endOf(element)).toBe(348);

    spring.set(0);
    element.style.setProperty('--k', '380');
    element.style.setProperty('--z', '0.8');
    spring.to(1);

    expect(endOf(element)).toBe(412);
  });

  it('should move to its target at once under reduced motion', () => {
    const element = createElement(FAST_SPATIAL);

    // Only the reduced-motion query matches, compared as the engine
    // serializes it. The stub runs in every engine, where emulating the media
    // feature doesn't.
    const matchMedia = window.matchMedia.bind(window);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').media;

    vi.spyOn(window, 'matchMedia').mockImplementation((query) => {
      const list = matchMedia(query);

      return list.media === reduce
        ? Object.create(list, { matches: { value: true } })
        : list;
    });
    createSpring(element).to(1);

    expect(
      parseFloat(getComputedStyle(element).getPropertyValue(PROPERTY)),
    ).toBe(1);
  });

  it('should move a standard property by its CSS name', () => {
    const element = createElement(FAST_SPATIAL);
    new Spring(element, 'flex-grow', '--k', '--z').to(1);

    for (const ms of [50, 139, 250]) {
      const [x] = oracle(FAST_SPATIAL, -1, 0, ms / 1000);

      expect(
        Math.abs(valueAt(element, ms, 'flex-grow') - (1 + x)),
      ).toBeLessThanOrEqual(TOLERANCE + PRECISION);
    }

    expect(valueAt(element, 348, 'flex-grow')).toBe(1);
  });

  it('should keep one animation and write no attribute', async () => {
    const element = createElement(FAST_SPATIAL);
    const spring = createSpring(element);
    const records: MutationRecord[] = [];
    const observer = new MutationObserver((list) => {
      records.push(...list);
    });

    observer.observe(element, { attributes: true });
    spring.to(1);
    spring.to(0);
    spring.set(0.5);
    spring.to(1, 3);
    await Promise.resolve();
    observer.disconnect();

    expect(element.getAnimations()).toHaveLength(1);
    expect(records).toHaveLength(0);
  });

  it('should leave one animation of two springs on one property', async () => {
    const element = createElement(FAST_SPATIAL);

    createSpring(element).set(0.2);
    createSpring(element).set(0.4);
    await frame();
    await frame();

    expect(element.getAnimations()).toHaveLength(1);
  });

  it('should show and move its value after a later animation of the property', async () => {
    const element = createElement(FAST_SPATIAL);
    const spring = createSpring(element);

    spring.set(0.2);
    await frame();
    element.animate({ [PROPERTY]: 0.5 }, { duration: 0, fill: 'forwards' });
    await frame();
    await frame();
    spring.set(0.9);

    expect(
      parseFloat(getComputedStyle(element).getPropertyValue(PROPERTY)),
    ).toBe(0.9);

    spring.to(0.2);
    const animation = element.getAnimations().at(-1)!;

    animation.pause();
    animation.currentTime = 50;
    const [x] = oracle(FAST_SPATIAL, 0.7, 0, 0.05);

    expect(
      Math.abs(
        parseFloat(getComputedStyle(element).getPropertyValue(PROPERTY)) -
          (0.2 + x),
      ),
    ).toBeLessThanOrEqual(TOLERANCE * 0.7 + PRECISION);
  });

  it('should show its target and value above an animation of the property made after it', () => {
    const element = createElement(FAST_SPATIAL);
    const spring = createSpring(element);
    const other = element.animate(
      { [PROPERTY]: 0.5 },
      { duration: 10_000, fill: 'forwards' },
    );

    spring.to(1);
    const animation = element.getAnimations().find((a) => a !== other)!;

    animation.pause();
    animation.currentTime = 348;

    expect(other.playState).toBe('running');
    expect(computedValue(element)).toBe(1);

    other.finish();
    spring.set(0.3);

    expect(computedValue(element)).toBe(0.3);
  });

  it('should show and move its value above an infinite animation of the property', () => {
    const element = createElement(FAST_SPATIAL);
    const spring = createSpring(element);
    const other = element.animate([{ [PROPERTY]: 0.5 }, { [PROPERTY]: 0.6 }], {
      duration: 1000,
      iterations: Infinity,
    });

    spring.set(0.7);

    expect(computedValue(element)).toBe(0.7);

    spring.to(0.1);
    const animation = element.getAnimations().find((a) => a !== other)!;

    animation.pause();
    animation.currentTime = 348;

    expect(computedValue(element)).toBe(0.1);
  });

  it('should show the spring of one property that was called last', () => {
    const element = createElement(FAST_SPATIAL);
    const first = createSpring(element);
    const second = createSpring(element);

    second.set(0.4);
    first.set(0.2);

    expect(computedValue(element)).toBe(0.2);

    second.set(0.6);

    expect(computedValue(element)).toBe(0.6);
  });

  it('should leave one animation of 200 springs on one property', async () => {
    const element = createElement(FAST_SPATIAL);

    for (let i = 0; i < 200; i += 1) {
      createSpring(element).set(i / 200);
    }

    await frame();
    await frame();

    expect(element.getAnimations()).toHaveLength(1);
  });

  it.each([
    ['to', (spring: Spring) => spring.to(0)],
    ['set', (spring: Spring) => spring.set(0.5)],
  ] as const)(
    'should leave the animation that %s replaces idle with no effect',
    (_, call) => {
      const element = createElement(FAST_SPATIAL);
      const spring = createSpring(element);

      spring.to(1);
      const replaced = animationOf(element);

      call(spring);

      expect(replaced.playState).toBe('idle');
      expect(replaced.effect).toBeNull();
    },
  );

  it('should cancel the animation that a set replaces in the next frame', async () => {
    const element = createElement(FAST_SPATIAL);
    const spring = createSpring(element);

    spring.to(1);
    await frame();

    expect(
      await endingOf(animationOf(element), () => {
        spring.set(0.5);
      }),
    ).toEqual(['AbortError', ['cancel']]);
  });

  it('should cancel the animation that a shorter spring replaces after its end', async () => {
    const element = createElement(FAST_SPATIAL);
    const spring = createSpring(element);

    spring.to(1);
    const replaced = animationOf(element);
    // Past the 138 ms that the fast effects spring takes, and before the
    // fast spatial spring's 348 ms.
    replaced.currentTime = 300;
    element.style.setProperty('--k', String(FAST_EFFECTS.stiffness));
    element.style.setProperty('--z', String(FAST_EFFECTS.damping));

    expect(
      await endingOf(replaced, () => {
        spring.to(0);
        expect(endOf(element)).toBeLessThan(300);
      }),
    ).toEqual(['AbortError', ['cancel']]);
  });

  it('should hold a set value at rest', () => {
    const element = createElement(FAST_SPATIAL);
    const spring = createSpring(element);

    spring.set(0.5);

    expect(valueAt(element, 0)).toBe(0.5);

    spring.to(1);

    for (const ms of [0, 5, 10]) {
      const [x] = oracle(FAST_SPATIAL, -0.5, 0, ms / 1000);

      expect(Math.abs(valueAt(element, ms) - (1 + x))).toBeLessThanOrEqual(
        TOLERANCE * 0.5 + PRECISION,
      );
    }
  });

  it('should show the value that it starts from before its animation starts', async () => {
    const element = createElement(FAST_SPATIAL);
    const spring = createSpring(element);

    element.style.setProperty(PROPERTY, '0');
    spring.set(1);
    spring.to(0);
    await startLater(element);

    expect(computedValue(element)).toBe(1);
  });

  it('should show a set value before its animation starts', async () => {
    const element = createElement(FAST_SPATIAL);

    element.style.setProperty(PROPERTY, '0');
    createSpring(element).set(1);
    await startLater(element);

    expect(computedValue(element)).toBe(1);
  });

  it('should start a retarget from the value shown before its animation starts', async () => {
    const element = createElement(FAST_SPATIAL);
    const spring = createSpring(element);

    element.style.setProperty(PROPERTY, '0');
    spring.set(1);
    spring.to(0);
    await startLater(element);
    spring.to(1);

    for (let i = 0; i < 4; i += 1) {
      // oxlint-disable-next-line no-await-in-loop -- the frames follow each other
      await frame();

      expect(computedValue(element)).toBe(1);
    }
  });

  it('should start a retarget with the replaced velocity before its animation starts', async () => {
    const element = createElement(FAST_SPATIAL);
    const spring = createSpring(element);

    spring.set(1);
    spring.to(0, 10);
    await startLater(element);
    spring.to(0.5);

    const amplitude = Math.hypot(0.5, 10 / Math.sqrt(800));

    for (const ms of [0, 5, 10, 20]) {
      const [x] = oracle(FAST_SPATIAL, 0.5, 10, ms / 1000);

      expect(Math.abs(valueAt(element, ms) - (0.5 + x))).toBeLessThanOrEqual(
        TOLERANCE * amplitude + PRECISION,
      );
    }
  });

  it('should interpolate a registered number', () => {
    const element = createElement(FAST_EFFECTS);
    createSpring(element).to(1);

    const value = valueAt(element, endOf(element) / 2);

    expect(value).toBeGreaterThan(0);
    expect(value).toBeLessThan(1);
  });

  it('should settle an overdamped spring without passing its target', () => {
    const element = createElement(OVERDAMPED);
    createSpring(element).to(1);

    expect(endOf(element)).toBe(835);

    for (let ms = 0; ms <= 835; ms += 5) {
      expect(valueAt(element, ms)).toBeLessThanOrEqual(1);
    }
  });
});

/** The stops of a `linear()` easing, as [offset, value] pairs. */
function stopsOf(easing: string): ReadonlyArray<readonly [number, number]> {
  const list = /^linear\((.*)\)$/u.exec(easing)![1]!.split(',');

  return list.map((stop, i) => {
    const [value, percent] = stop.split(' ');

    return [
      percent ? parseFloat(percent) / 100 : i === 0 ? 0 : 1,
      parseFloat(value!),
    ] as const;
  });
}

describe('#1030: Spring.animation', () => {
  it('should be undefined before the first call', () => {
    expect(createSpring(createElement(FAST_SPATIAL)).animation).toBeUndefined();
  });

  it.each([
    ['to', (spring: Spring) => spring.to(1)],
    ['set', (spring: Spring) => spring.set(0.5)],
  ] as const)('should be the animation that %s made', (_, call) => {
    const element = createElement(FAST_SPATIAL);
    const spring = createSpring(element);

    spring.to(0.2);
    call(spring);

    expect(spring.animation).toBe(animationOf(element));
  });
});

describe('#1030: startTogether', () => {
  type Run = (callback: () => void) => void;

  const oneAfterAnother: Run = (callback) => {
    callback();
  };

  // Each case prepares a spring and then moves it in the callback.
  it.each<
    readonly [
      string,
      prepare: (spring: Spring, element: Element) => void,
      move: (spring: Spring) => void,
    ]
  >([
    ['from rest', () => {}, (spring) => spring.to(1)],
    [
      'from a spring interrupted at 60 ms',
      (spring, element) => {
        spring.to(1);
        valueAt(element, 60);
      },
      (spring) => spring.to(0),
    ],
    [
      'for set and then to',
      () => {},
      (spring) => {
        spring.set(1);
        spring.to(0);
      },
    ],
    [
      'for two calls of to, the first with a velocity',
      () => {},
      (spring) => {
        spring.to(0.5, 10);
        spring.to(1);
      },
    ],
    [
      'for two calls of to on a spring interrupted at 60 ms',
      (spring, element) => {
        spring.to(1);
        valueAt(element, 60);
      },
      (spring) => {
        spring.to(0);
        spring.to(1);
      },
    ],
  ])(
    'should give the values of calls one after another %s',
    (_, prepare, move) => {
      const valuesOf = (run: Run) => {
        const element = createElement(FAST_SPATIAL);
        const spring = createSpring(element);

        prepare(spring, element);
        run(() => {
          move(spring);
        });

        return [0, 20, 60].map((ms) => valueAt(element, ms));
      };

      expect(valuesOf(startTogether)).toEqual(valuesOf(oneAfterAnother));
    },
  );

  it('should start a spring that is set and then moved at the set value', () => {
    const element = createElement(FAST_SPATIAL);
    const spring = createSpring(element);

    startTogether(() => {
      spring.set(1);
      spring.to(0);
    });

    expect(valueAt(element, 0)).toBe(1);
  });

  it('should show the spring of one property that was called last', () => {
    const element = createElement(FAST_SPATIAL);
    const first = createSpring(element);
    const second = createSpring(element);

    startTogether(() => {
      first.set(0.2);
      second.set(0.4);
      first.set(0.6);
    });

    expect(computedValue(element)).toBe(0.6);
  });

  it('should make one animation for all the calls of a spring', () => {
    const spring = createSpring(createElement(FAST_SPATIAL));
    const constructor = vi.spyOn(window, 'Animation');

    startTogether(() => {
      spring.set(1);
      spring.to(0);
      spring.to(1);
    });

    expect(constructor).toHaveBeenCalledTimes(1);
  });

  it('should keep the value and the animation of a spring until the callback returns', () => {
    const element = createElement(FAST_SPATIAL);
    const spring = createSpring(element);

    spring.set(0.3);
    const replaced = spring.animation;
    let inside: readonly unknown[] = [];

    startTogether(() => {
      spring.set(0.7);
      inside = [computedValue(element), spring.animation === replaced];
    });

    expect(inside).toEqual([0.3, true]);
    expect([computedValue(element), spring.animation === replaced]).toEqual([
      0.7,
      false,
    ]);
  });

  it('should start the springs of an inner startTogether with the outer one', () => {
    const element = createElement(FAST_SPATIAL);
    const spring = createSpring(element);
    let inside: Animation | undefined;

    startTogether(() => {
      startTogether(() => {
        spring.set(0.7);
      });
      inside = spring.animation;
    });

    expect(inside).toBeUndefined();
    expect(computedValue(element)).toBe(0.7);
  });

  it('should start the springs that moved before the callback throws, and throw its error', () => {
    const element = createElement(FAST_SPATIAL);
    const spring = createSpring(element);
    const error = new Error('from the callback');
    let thrown: unknown;

    try {
      startTogether(() => {
        spring.set(0.7);
        throw error;
      });
    } catch (e: unknown) {
      thrown = e;
    }

    expect(thrown).toBe(error);
    expect(computedValue(element)).toBe(0.7);
  });

  it('should leave a call after it to start at once', () => {
    const element = createElement(FAST_SPATIAL);
    const spring = createSpring(element);

    startTogether(() => {
      spring.set(0.7);
    });
    spring.set(0.4);

    expect(computedValue(element)).toBe(0.4);
  });

  // Only Chromium gives a count of the style updates. One after another, the
  // 40 springs update the style 40 times. The first call can find the style up
  // to date, and a frame between the two reads updates it too.
  it.runIf(server.browser === 'chromium')(
    'should update the style at most 5 times for 40 springs on 40 elements',
    async () => {
      const session = cdp();
      const countUpdates = async () => {
        const { metrics } = await session.send('Performance.getMetrics');

        return metrics.find(({ name }) => name === 'RecalcStyleCount')!.value;
      };
      const elements = Array.from({ length: 40 }, () =>
        createElement(FAST_SPATIAL),
      );
      const springs = elements.map(createSpring);

      await session.send('Performance.enable');
      await frame();
      await frame();
      const before = await countUpdates();

      startTogether(() => {
        for (const spring of springs) {
          spring.to(1);
        }
      });

      // The animations' frames update the style too, so none runs until the
      // second read.
      for (const element of elements) {
        element.style.display = 'none';
      }

      expect((await countUpdates()) - before).toBeLessThanOrEqual(5);
    },
  );
});

describe('springTransition', () => {
  it.each([...EXPRESSIVE, ...STANDARD])(
    'should settle the %s spring at its reading',
    (_, spring, reading) => {
      expect(springTransition(spring).duration).toBe(reading);
    },
  );

  it('should settle at a threshold it is given', () => {
    expect(
      springTransition({ stiffness: 50, damping: 1 }, 1 / 1000).duration,
    ).toBe(1306);
  });

  it.each([...EXPRESSIVE, ...STANDARD])(
    'should draw the %s spring within the tolerance',
    (_, spring) => {
      const { easing, duration } = springTransition(spring);
      const stops = stopsOf(easing);
      const progress = (offset: number) =>
        1 + oracle(spring, -1, 0, (offset * duration) / 1000)[0];
      // A stop's value has four decimals, and its offset five, over a slope
      // of no more than 10 per unit offset.
      const rounding = 5e-5 + 5e-5;
      // The last stop is the target, a step from where the spring is then.
      const step = Math.abs(1 - progress(1));

      expect(stops[0]).toEqual([0, 0]);
      expect(stops.at(-1)).toEqual([1, 1]);

      for (const [i, [offset, value]] of stops.entries()) {
        if (i > 0 && i < stops.length - 1) {
          expect(Math.abs(value - progress(offset))).toBeLessThanOrEqual(
            rounding,
          );
        }

        const next = stops[i + 1];

        if (next) {
          const last = i === stops.length - 2;

          for (const share of [0.25, 0.5, 0.75]) {
            const line = value + (next[1] - value) * share;
            const at = offset + (next[0] - offset) * share;

            expect(Math.abs(line - progress(at))).toBeLessThanOrEqual(
              TOLERANCE + rounding + (last ? share * step : 0),
            );
          }
        }
      }
    },
  );
});
