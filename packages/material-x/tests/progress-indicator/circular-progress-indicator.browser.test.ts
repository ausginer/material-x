import { describe, expect, it, onTestFinished } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import type CircularProgressIndicator from '../../src/progress-indicator/circular-progress-indicator.ts';
import { nextFrame, resolveComputed } from '../browser.ts';
import {
  angleBetween,
  animatesOf,
  arcs,
  countPainted,
  createIndicator,
  indicatorMarkup,
  isActive,
  pauseAt,
  read,
  runningAnimations,
  seekShape,
  SIZE,
  svgOf,
  type Circle,
} from './circle.ts';
import { cubicBezier } from './drawing.ts';

/** A track override that is neither the arc's red, the track's blue nor white. */
const OVERRIDE = 'rgb(0, 160, 0)';

const TAB = server.browser === 'safari' ? '{Alt>}{Tab}{/Alt}' : '{Tab}';

/** `md.sys.motion.easing.standard` and `.emphasized.accelerate`. */
const STANDARD = cubicBezier(0.2, 0, 0, 1);
const EMPHASIZED_ACCELERATE = cubicBezier(0.3, 0, 0.8, 0.15);

/**
 * The drawing's pixels per dp at `SIZE`, and the stroke centre's radius in
 * pixels, for each shape: 18dp in the 40dp box and 22dp in the 48dp box.
 */
const FLAT = { dp: SIZE / 40, radius: (SIZE / 40) * 18 } as const;
const WAVY = { dp: SIZE / 48, radius: (SIZE / 48) * 22 } as const;

/** The angle that a round cap of the 4dp stroke adds to an arc's end. */
function capAngle({
  dp,
  radius,
}: Readonly<{ dp: number; radius: number }>): number {
  return (2 * Math.asin((2 * dp) / (2 * radius)) * 180) / Math.PI;
}

/**
 * MDC-Android's `retreat` at `time` ms into its 6000 ms cycle: the arc's tail
 * at the 1080° rotation plus the 90° spins of 500 ms at 0, 1500, 3000 and
 * 4500 ms on standard, and its head's share of the circle.
 */
function retreat(
  time: number,
  spins = true,
): Readonly<{ tail: number; head: number }> {
  const spun = [0, 1500, 3000, 4500].reduce(
    (angle, delay) =>
      angle + 90 * STANDARD(Math.min(Math.max((time - delay) / 500, 0), 1)),
    0,
  );
  const share =
    time < 3000
      ? 0.1 + 0.77 * STANDARD(time / 3000)
      : 0.87 - 0.77 * STANDARD((time - 3000) / 3000);

  return { tail: (1080 * time) / 6000 + (spins ? spun : 0), head: share };
}

/** Compose's flat spring, `1 − (1 + ωt)e^(−ωt)` with ω = √50 per second. */
function spring(ms: number): number {
  const x = Math.sqrt(50) * (ms / 1000);

  return 1 - (1 + x) * Math.exp(-x);
}

/** The active arc's run: its tail and head, the caps taken off. */
function activeArc(
  circle: Circle,
  shape: typeof FLAT | typeof WAVY,
): Readonly<{ tail: number; head: number }> | null {
  const runs = arcs(circle, 'active', shape.radius);

  if (runs.length !== 1) {
    return null;
  }

  const [[from, to]] = runs as [readonly [number, number]];
  const cap = capAngle(shape);

  return { tail: from + cap, head: to - cap };
}

/** Whether `angle` is within `tolerance` degrees of `expected`. */
function near(angle: number | undefined, expected: number, tolerance = 2) {
  return (
    angle !== undefined &&
    Math.abs(angleBetween(angle, expected % 360)) <= tolerance
  );
}

/**
 * The angles whose rays meet the active color, clockwise from the arc's tail,
 * in steps of 0.25°. It reads an arc that covers 12 o'clock.
 */
function extent(circle: Circle): readonly [from: number, to: number] {
  const hit = (angle: number) => circle.centre('active', angle) !== null;
  let from = 0;

  while (hit(from - 0.25)) {
    from -= 0.25;
  }

  let to = from;

  while (hit(to + 0.25)) {
    to += 0.25;
  }

  return [from, to];
}

/** The stroke's centre radius in dp along the ray at each angle. */
function radii(circle: Circle, angles: readonly number[]): readonly number[] {
  return angles.map(
    (angle) => (circle.centre('active', angle) ?? Infinity) / WAVY.dp,
  );
}

/** An indicator that has rendered, so a change of its value transitions. */
async function createRendered(
  attributes: Readonly<Record<string, string>>,
): Promise<CircularProgressIndicator> {
  const indicator = createIndicator(attributes);
  await nextFrame();
  await nextFrame();
  return indicator;
}

/**
 * An indicator under `prefers-reduced-motion: reduce`, which is turned on
 * while the indicator is connected.
 */
async function createReducedMotionIndicator(
  attributes: Readonly<Record<string, string>>,
): Promise<CircularProgressIndicator> {
  const indicator = createIndicator(attributes);
  await commands.emulateReducedMotion(true);
  await nextFrame();
  await nextFrame();
  return indicator;
}

/**
 * An indicator connected after #401's sequence: the earlier rows' indicators
 * removed, then one like it drawn and removed without reduced motion, then
 * reduced motion turned on.
 */
async function createAfterReducedMotionChange(
  attributes: Readonly<Record<string, string>>,
): Promise<CircularProgressIndicator> {
  for (const connected of document.querySelectorAll(
    'mx-circular-progress-indicator',
  )) {
    connected.remove();
  }

  const earlier = await createRendered(attributes);
  earlier.remove();
  await commands.emulateReducedMotion(true);
  return await createRendered(attributes);
}

describe('mx-circular-progress-indicator', () => {
  describe('surface', () => {
    it('should match :state(indeterminate) while it has no value', () => {
      const indicator = createIndicator();
      const states = [indicator.matches(':state(indeterminate)')];
      indicator.setAttribute('value', '0.5');
      states.push(indicator.matches(':state(indeterminate)'));
      indicator.removeAttribute('value');
      states.push(indicator.matches(':state(indeterminate)'));

      expect(states).toStrictEqual([true, false, true]);
    });

    it('should match :state(wavy) while the attribute is present', () => {
      const indicator = createIndicator();
      const states = [indicator.matches(':state(wavy)')];
      indicator.wavy = true;
      states.push(indicator.matches(':state(wavy)'));
      indicator.removeAttribute('wavy');
      states.push(indicator.matches(':state(wavy)'));

      expect(states).toStrictEqual([false, true, false]);
    });

    it.each([
      ['0.1', '1', true],
      ['0.5', '1', false],
      ['0.95', '1', true],
      ['1', '2', false],
      ['190', '200', true],
    ])('should match :state(flat-wave) at %s of %s: %s', (value, max, flat) => {
      expect(createIndicator({ value, max }).matches(':state(flat-wave)')).toBe(
        flat,
      );
    });

    it.each([
      ['flat', 40, {}],
      ['wavy', 48, { wavy: '' }],
    ] as ReadonlyArray<
      readonly [string, number, Readonly<Record<string, string>>]
    >)('should be a %s square of %ipx', (_, size, attributes) => {
      const indicator = document.createElement(
        'mx-circular-progress-indicator',
      );

      for (const [name, value] of Object.entries(attributes)) {
        indicator.setAttribute(name, value);
      }

      document.body.append(indicator);
      const { width, height } = indicator.getBoundingClientRect();

      expect({ width, height }).toStrictEqual({ width: size, height: size });
    });

    it('should draw the clamped progress for a max of 2', async () => {
      const arc = activeArc(
        await read(createIndicator({ value: '0.5', max: '2' })),
        FLAT,
      );

      expect(near(arc?.tail, 0) && near(arc?.head, 90)).toBe(true);
    });
  });

  describe('indeterminate timing', () => {
    it.each([0, 250, 500, 1500, 3000, 4500])(
      "should draw retreat's arc at %i ms",
      async (time) => {
        const indicator = createIndicator();
        pauseAt(indicator, time);
        const arc = activeArc(await read(indicator), FLAT);
        const { tail, head } = retreat(time);

        expect(
          near(arc?.tail, tail) && near(arc?.head, tail + 360 * head),
        ).toBe(true);
      },
    );
  });

  describe('wave', () => {
    const CRESTS = [0, 40, 80, 120, 160];
    const TROUGHS = [20, 60, 100, 140];

    it('should draw the crests on the 22dp circle and the troughs 3.2dp inside it at 0.5', async () => {
      const indicator = createIndicator({ value: '0.5', wavy: '' });
      pauseAt(indicator, 0);
      const circle = await read(indicator);

      expect(
        [
          ...radii(circle, CRESTS).map((radius) => radius - 22),
          ...radii(circle, TROUGHS).map((radius) => radius - 18.8),
        ].every((error) => Math.abs(error) <= 0.1),
      ).toBe(true);
    });

    it.each([
      ['0.05', [0, 9, 18]],
      ['0.97', [0, 20, 60, 100, 140, 180, 220, 260, 300, 340]],
    ])('should draw a circle at %s', async (value, angles) => {
      const indicator = createIndicator({ value, wavy: '' });
      pauseAt(indicator, 0);

      expect(
        radii(await read(indicator), angles).every(
          (radius) => Math.abs(radius - 22) <= 0.1,
        ),
      ).toBe(true);
    });

    it('should draw the same wave after 1000 ms', async () => {
      const indicator = createIndicator({ value: '0.5', wavy: '' });
      pauseAt(indicator, 1000);
      const circle = await read(indicator);

      expect(
        [
          ...radii(circle, CRESTS).map((radius) => radius - 22),
          ...radii(circle, TROUGHS).map((radius) => radius - 18.8),
        ].every((error) => Math.abs(error) <= 0.1),
      ).toBe(true);
    });

    it('should have turned the crests 10° counterclockwise after 250 ms', async () => {
      const indicator = createIndicator({ value: '0.5', wavy: '' });
      pauseAt(indicator, 250);
      const circle = await read(indicator);

      expect(
        [
          ...radii(circle, [30, 70, 110, 150]).map((radius) => radius - 22),
          ...radii(circle, [50, 90, 130]).map((radius) => radius - 18.8),
        ].every((error) => Math.abs(error) <= 0.1),
      ).toBe(true);
    });

    // The arc's ends are read along rays, each less the cap at the wave's
    // radius there.
    it('should keep the arc where the progress puts it after 250 ms', async () => {
      const indicator = createIndicator({ value: '0.5', wavy: '' });
      pauseAt(indicator, 250);
      const circle = await read(indicator);
      const [from, to] = extent(circle);
      const cap = (angle: number) => {
        const radius = circle.centre('active', angle)!;

        return capAngle({ dp: WAVY.dp, radius });
      };

      expect(
        near(from + cap(from + 3), 0, 1) && near(to - cap(to - 3), 180, 1),
      ).toBe(true);
    });
  });

  describe("amplitude's change", () => {
    /** The troughs' radius, in dp, with the wave where its phase 0 puts it. */
    async function troughs(
      indicator: CircularProgressIndicator,
    ): Promise<number> {
      const found = radii(await read(indicator), [20, 60]);

      return (found[0]! + found[1]!) / 2;
    }

    it('should grow the wave on standard when the progress passes 0.1', async () => {
      const indicator = await createRendered({ value: '0.05', wavy: '' });
      indicator.setAttribute('value', '0.5');
      const [grow] = animatesOf(indicator);
      pauseAt(indicator, 2000);
      seekShape(indicator, 250, grow);

      expect(
        Math.abs((await troughs(indicator)) - (22 - 3.2 * STANDARD(0.5))),
      ).toBeLessThan(0.1);
    });

    it('should flatten the wave on emphasized accelerate when the progress passes 0.95', async () => {
      const indicator = await createRendered({ value: '0.5', wavy: '' });
      indicator.setAttribute('value', '0.97');
      const [, shrink] = animatesOf(indicator);
      pauseAt(indicator, 2000);
      seekShape(indicator, 250, shrink);

      expect(
        Math.abs(
          (await troughs(indicator)) -
            (18.8 + 3.2 * EMPHASIZED_ACCELERATE(0.5)),
        ),
      ).toBeLessThan(0.1);
    });

    it('should start a change back from the current wave', async () => {
      const indicator = await createRendered({ value: '0.05', wavy: '' });
      indicator.setAttribute('value', '0.5');
      const [grow, shrink] = animatesOf(indicator);
      pauseAt(indicator, 2000);
      seekShape(indicator, 250, grow);
      indicator.setAttribute('value', '0.05');
      // The progress holds 0.5 at the start of its change back.
      pauseAt(indicator, 0);
      seekShape(indicator, 1, shrink);

      expect(
        Math.abs((await troughs(indicator)) - (22 - 3.2 * STANDARD(0.5))),
      ).toBeLessThan(0.1);
    });

    it('should go from the current wave to the ring on emphasized accelerate when a change turns back (#1065)', async () => {
      const indicator = await createRendered({ value: '0.05', wavy: '' });
      const [grow, shrink] = animatesOf(indicator);
      indicator.setAttribute('value', '0.5');
      seekShape(indicator, 100, grow);
      indicator.setAttribute('value', '0.97');
      pauseAt(indicator, 2000);
      seekShape(indicator, 250, shrink);
      const start = 22 - 3.2 * STANDARD(0.2);

      expect(
        Math.abs(
          (await troughs(indicator)) -
            (start + (22 - start) * EMPHASIZED_ACCELERATE(0.5)),
        ),
      ).toBeLessThan(0.1);
    });

    // In the next four rows, the last change goes back to a shape that isn't
    // the connection's.
    it('should start a change back to the wave from the current wave when connected flat (#1065)', async () => {
      const indicator = await createRendered({ value: '0.05', wavy: '' });
      const [grow, shrink] = animatesOf(indicator);
      indicator.setAttribute('value', '0.5');
      seekShape(indicator, 600, grow);
      indicator.setAttribute('value', '0.97');
      seekShape(indicator, 250, shrink);
      indicator.setAttribute('value', '0.5');
      pauseAt(indicator, 2000);
      seekShape(indicator, 1, grow);

      expect(
        Math.abs(
          (await troughs(indicator)) -
            (18.8 + 3.2 * EMPHASIZED_ACCELERATE(0.5)),
        ),
      ).toBeLessThan(0.1);
    });

    it('should start a change back to the ring from the current wave when connected wavy (#1065)', async () => {
      const indicator = await createRendered({ value: '0.5', wavy: '' });
      const [grow, shrink] = animatesOf(indicator);
      indicator.setAttribute('value', '0.97');
      seekShape(indicator, 600, shrink);
      indicator.setAttribute('value', '0.5');
      seekShape(indicator, 100, grow);
      indicator.setAttribute('value', '0.97');
      pauseAt(indicator, 2000);
      seekShape(indicator, 1, shrink);

      expect(
        Math.abs((await troughs(indicator)) - (22 - 3.2 * STANDARD(0.2))),
      ).toBeLessThan(0.1);
    });

    it('should start a third change from the current wave while the second one runs (#1065)', async () => {
      const indicator = await createRendered({ value: '0.05', wavy: '' });
      const [grow, shrink] = animatesOf(indicator);
      indicator.setAttribute('value', '0.5');
      seekShape(indicator, 250, grow);
      indicator.setAttribute('value', '0.97');
      pauseAt(indicator, 2000);
      seekShape(indicator, 100, shrink);
      const before = await troughs(indicator);
      indicator.setAttribute('value', '0.5');
      pauseAt(indicator, 2000);
      seekShape(indicator, 1, grow);

      expect(Math.abs((await troughs(indicator)) - before)).toBeLessThan(0.1);
    });

    it('should start the second of two changes in one task from the whole wave when connected flat (#1065)', async () => {
      const indicator = await createRendered({ value: '0.05', wavy: '' });
      const [grow] = animatesOf(indicator);
      indicator.setAttribute('value', '0.5');
      seekShape(indicator, 600, grow);
      await nextFrame();
      indicator.setAttribute('value', '1');
      indicator.setAttribute('value', '0.2');
      pauseAt(indicator, 2000);
      seekShape(indicator, 1, grow);

      expect(Math.abs((await troughs(indicator)) - 18.8)).toBeLessThan(0.1);
    });

    it('should start a change from the whole wave when wavy was set again while the wave grew (#1123)', async () => {
      const indicator = await createRendered({ value: '0.05', wavy: '' });
      const [grow, shrink] = animatesOf(indicator);
      indicator.setAttribute('value', '0.5');
      seekShape(indicator, 100, grow);
      indicator.removeAttribute('wavy');
      indicator.setAttribute('wavy', '');
      indicator.setAttribute('value', '0.97');
      pauseAt(indicator, 2000);
      seekShape(indicator, 1, shrink);

      expect(Math.abs((await troughs(indicator)) - 18.8)).toBeLessThan(0.1);
    });

    it('should end in the wave when a change turns back while the indicator is hidden', async () => {
      const indicator = await createRendered({ value: '0.05', wavy: '' });
      const [grow] = animatesOf(indicator);
      indicator.style.display = 'none';
      await nextFrame();
      indicator.setAttribute('value', '0.5');
      indicator.setAttribute('value', '0.05');
      indicator.setAttribute('value', '0.5');
      indicator.style.display = '';
      await nextFrame();
      pauseAt(indicator, 2000);
      seekShape(indicator, 600, grow);

      expect(Math.abs((await troughs(indicator)) - 18.8)).toBeLessThan(0.1);
    });
  });

  // Each row reads the troughs 600 ms after its changes, past a 500 ms change.
  describe('changes of the shape in one task', () => {
    async function troughsAfterChange(
      indicator: CircularProgressIndicator,
    ): Promise<readonly number[]> {
      seekShape(indicator, 600);
      pauseAt(indicator, 2000);

      return radii(await read(indicator), [20, 60]);
    }

    it('should draw the whole wave when the progress passes 0.1 in the task of the connection (#1058)', async () => {
      const indicator = createIndicator({ value: '0.05', wavy: '' });
      indicator.setAttribute('value', '0.5');

      expect(
        (await troughsAfterChange(indicator)).every(
          (radius) => Math.abs(radius - 18.8) <= 0.1,
        ),
      ).toBe(true);
    });

    it('should draw the whole wave when wavy is set in the task of the connection (#1058)', async () => {
      const indicator = createIndicator({ value: '0.5' });
      indicator.setAttribute('wavy', '');

      expect(
        (await troughsAfterChange(indicator)).every(
          (radius) => Math.abs(radius - 18.8) <= 0.1,
        ),
      ).toBe(true);
    });

    it('should draw the whole wave when the progress passes 0.95 and returns in one task (#1058)', async () => {
      const indicator = await createRendered({ value: '0.5', wavy: '' });
      indicator.setAttribute('value', '0.97');
      indicator.setAttribute('value', '0.5');

      expect(
        (await troughsAfterChange(indicator)).every(
          (radius) => Math.abs(radius - 18.8) <= 0.1,
        ),
      ).toBe(true);
    });

    it('should draw the ring when the progress passes 0.95 in the task of the connection (#1058)', async () => {
      const indicator = createIndicator({ value: '0.5', wavy: '' });
      indicator.setAttribute('value', '0.97');

      expect(
        (await troughsAfterChange(indicator)).every(
          (radius) => Math.abs(radius - 22) <= 0.1,
        ),
      ).toBe(true);
    });
  });

  describe('rest and the first drawing', () => {
    /** Finishes the transitions that a change of the value started. */
    function finishTransitions(indicator: CircularProgressIndicator): void {
      for (const animation of indicator.shadowRoot!.getAnimations()) {
        if (animation instanceof CSSTransition) {
          animation.finish();
        }
      }
    }

    it('should run no animation in a flat indicator after its change', async () => {
      const indicator = await createRendered({ value: '0.2' });
      indicator.setAttribute('value', '0.5');
      finishTransitions(indicator);

      expect({
        css: runningAnimations(indicator),
        smil: animatesOf(indicator).some((animate) =>
          isActive(indicator, animate),
        ),
      }).toStrictEqual({ css: [], smil: false });
    });

    it.each(['0.05', '0.97'])(
      'should run no animation in a wavy indicator after its change to %s',
      async (value) => {
        const indicator = await createRendered({ value: '0.5', wavy: '' });
        indicator.setAttribute('value', value);
        finishTransitions(indicator);
        seekShape(indicator, 600, animatesOf(indicator)[1]);

        expect({
          css: runningAnimations(indicator),
          smil: animatesOf(indicator).some((animate) =>
            isActive(indicator, animate),
          ),
        }).toStrictEqual({ css: [], smil: false });
      },
    );

    it('should draw the whole wave of an indicator created at 0.5 in its first frame', async () => {
      const indicator = createIndicator({ value: '0.5', wavy: '' });
      svgOf(indicator).pauseAnimations();
      pauseAt(indicator, 0);

      expect(
        radii(await read(indicator), [20, 60]).every(
          (radius) => Math.abs(radius - 18.8) <= 0.1,
        ),
      ).toBe(true);
    });
  });

  /*
   * An element upgraded in the document runs its constructor and its
   * attributes' callbacks while connected. Each row reads the troughs 600 ms
   * after the insertion, past a 500 ms change, with the wave where its phase 0
   * puts it: the indeterminate arc at 3000 ms, where `retreat`'s turns add up
   * to whole turns and its head is at 87%.
   */
  describe('the first drawing of an upgraded indicator', () => {
    const CASES = [
      ['determinate at 0.5', 'value="0.5" wavy', 0],
      ['indeterminate', 'wavy', 3000],
    ] as const;

    async function troughsAfterUpgrade(
      indicator: CircularProgressIndicator,
      time: number,
      frame?: HTMLElement,
    ): Promise<readonly number[]> {
      svgOf(indicator).pauseAnimations();
      seekShape(indicator, 600);
      pauseAt(indicator, time);

      return radii(await read(indicator, frame), [20, 60]);
    }

    it.each(CASES)(
      'should keep the whole wave of a wavy %s indicator inserted as HTML',
      async (_, attributes, time) => {
        const host = document.createElement('div');
        document.body.append(host);
        host.innerHTML = indicatorMarkup(attributes);
        const indicator = host.querySelector('mx-circular-progress-indicator')!;

        expect(
          (await troughsAfterUpgrade(indicator, time)).every(
            (radius) => Math.abs(radius - 18.8) <= 0.1,
          ),
        ).toBe(true);
      },
    );

    it.each(CASES)(
      'should keep the whole wave of a wavy %s indicator parsed before its module loads',
      async (_, attributes, time) => {
        const frame = document.createElement('iframe');
        frame.style.cssText = `display: block; border: 0; width: ${SIZE + 16}px; height: ${SIZE + 16}px`;
        frame.srcdoc = `<style>body { margin: 0 }</style>${indicatorMarkup(attributes)}
<script type="module">
await import(${JSON.stringify(new URL('../../src/progress-indicator/circular-progress-indicator.ts', import.meta.url).href)});
document.body.dataset.ready = '';
</script>`;
        document.body.append(frame);
        onTestFinished(() => frame.remove());
        await expect
          .poll(() => frame.contentDocument?.body.dataset['ready'])
          .toBe('');
        const indicator =
          frame.contentDocument!.querySelector<CircularProgressIndicator>(
            'mx-circular-progress-indicator',
          )!;

        expect(
          (await troughsAfterUpgrade(indicator, time, frame)).every(
            (radius) => Math.abs(radius - 18.8) <= 0.1,
          ),
        ).toBe(true);
      },
    );
  });

  describe('reduced motion', { tags: ['playwright'] }, () => {
    it('should change the value at once', async () => {
      const indicator = await createReducedMotionIndicator({ value: '0.2' });
      indicator.setAttribute('value', '0.5');

      expect(
        indicator
          .shadowRoot!.getAnimations()
          .filter((animation) => animation instanceof CSSTransition),
      ).toStrictEqual([]);
    });

    it('should change the wave at once', async () => {
      const indicator = await createReducedMotionIndicator({
        value: '0.05',
        wavy: '',
      });
      indicator.setAttribute('value', '0.5');
      seekShape(indicator, 1, animatesOf(indicator)[0]);

      expect(
        radii(await read(indicator), [20, 60]).every(
          (radius) => Math.abs(radius - 18.8) <= 0.1,
        ),
      ).toBe(true);
    });

    it('should not move the wave between 0 and 250 ms', async () => {
      const indicator = await createReducedMotionIndicator({
        value: '0.5',
        wavy: '',
      });
      const angles = [10, 20, 30, 40, 50, 60, 70, 80];
      const before = radii(await read(indicator), angles);
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 250);
      });
      const after = radii(await read(indicator), angles);

      expect({
        wave: Math.max(...before) - Math.min(...before) > 2,
        moved: Math.max(...before.map((radius, i) => radius - after[i]!)),
      }).toStrictEqual({ wave: true, moved: 0 });
    });

    it.each([500, 1500, 4000])(
      'should draw the arc at the rotation alone at %i ms',
      async (time) => {
        const indicator = await createReducedMotionIndicator({});
        pauseAt(indicator, time);
        const arc = activeArc(await read(indicator), FLAT);
        const { tail, head } = retreat(time, false);

        expect(
          near(arc?.tail, tail) && near(arc?.head, tail + 360 * head),
        ).toBe(true);
      },
    );

    // The wave's change is SMIL's, which doesn't read the media query: the
    // script reads `matchMedia` for it.
    it('should flatten the wave at once when an indicator first drawn indeterminate after reduced motion was turned on gets a value', async () => {
      const indicator = await createAfterReducedMotionChange({ wavy: '' });
      indicator.setAttribute('value', '0.97');
      pauseAt(indicator, 2000);
      seekShape(indicator, 1, animatesOf(indicator)[1]);

      expect(
        radii(await read(indicator), [20, 60, 100]).every(
          (radius) => Math.abs(radius - 22) <= 0.1,
        ),
      ).toBe(true);
    });

    // #401's sequence: an earlier indicator is drawn without reduced motion,
    // which it takes while connected, and is removed, so no indicator is
    // connected when the setting changes.
    it('should run only the rotation and the arc in an indeterminate indicator connected after reduced motion was turned on after an indicator was drawn and removed, and no animation once it gets a value (#401)', async () => {
      const indicator = await createAfterReducedMotionChange({ wavy: '' });

      expect(runningAnimations(indicator).toSorted()).toStrictEqual([
        'arc-head',
        'rotation',
      ]);

      indicator.setAttribute('value', '0.5');
      await nextFrame();
      await nextFrame();

      expect(runningAnimations(indicator)).toStrictEqual([]);
    });

    it('should run no animation in a determinate indicator connected after reduced motion was turned on after an indicator was drawn and removed', async () => {
      const indicator = await createAfterReducedMotionChange({
        value: '0.5',
        wavy: '',
      });

      expect(runningAnimations(indicator)).toStrictEqual([]);
    });
  });

  describe('right to left', () => {
    it('should draw the arc from 12 to 3 o’clock at 0.25', async () => {
      const arc = activeArc(
        await read(createIndicator({ value: '0.25', dir: 'rtl' })),
        FLAT,
      );

      expect(near(arc?.tail, 0) && near(arc?.head, 90)).toBe(true);
    });
  });

  describe('focus', () => {
    it('should not be a tab stop', async () => {
      const before = document.createElement('button');
      const after = document.createElement('button');
      document.body.append(before);
      createIndicator({ value: '0.5' });
      document.body.append(after);
      before.focus();

      await userEvent.keyboard(TAB);

      expect(document.activeElement).toBe(after);
    });

    it('should not take focus from focus()', () => {
      const indicator = createIndicator({ value: '0.5' });
      indicator.focus();

      expect(document.activeElement).not.toBe(indicator);
    });
  });

  describe("value's change", () => {
    it.each([
      ['flat', {}, FLAT],
      ['wavy', { wavy: '' }, WAVY],
    ] as const)(
      "should move a %s arc's head on Compose's spring",
      async (_, attributes, shape) => {
        const indicator = await createRendered({ ...attributes, value: '0' });
        indicator.setAttribute('value', '1');
        pauseAt(indicator, 200);
        const arc = activeArc(await read(indicator), shape);

        expect(near(arc?.head, 360 * spring(200))).toBe(true);
      },
    );
  });

  describe('indeterminate track', () => {
    it('should draw no track while flat', async () => {
      const indicator = createIndicator();
      pauseAt(indicator, 0);

      expect(arcs(await read(indicator), 'track', FLAT.radius)).toStrictEqual(
        [],
      );
    });

    it('should draw no track in --md-progress-indicator-track-color while flat', async () => {
      const indicator = createIndicator();
      indicator.style.setProperty(
        '--md-progress-indicator-track-color',
        OVERRIDE,
      );
      pauseAt(indicator, 0);

      expect(await countPainted(indicator, FLAT.radius, OVERRIDE)).toBe(0);
    });

    // Playwright emulates forced colors in Chromium and Firefox, not WebKit.
    describe.skipIf(server.browser === 'webkit')(
      'under forced colors',
      { tags: ['playwright'] },
      () => {
        it('should draw no track in GrayText while flat', async () => {
          const indicator = createIndicator();
          await commands.emulateForcedColors(true);
          pauseAt(indicator, 0);

          expect(
            await countPainted(
              indicator,
              FLAT.radius,
              resolveComputed('color', 'GrayText'),
            ),
          ).toBe(0);
        });
      },
    );

    it("should draw the wavy track a gap from each of the arc's ends", async () => {
      const indicator = createIndicator({ wavy: '' });
      pauseAt(indicator, 0);
      const [from, to] = arcs(
        await read(indicator),
        'track',
        WAVY.radius,
      )[0] ?? [Number.NaN, Number.NaN];
      // The token's 4dp gap plus a 4dp stroke, as an angle of the 22dp circle.
      const gap = (8 / (2 * Math.PI * 22)) * 360;
      const cap = capAngle(WAVY);
      const { head } = retreat(0);

      expect(
        near(from + cap, 360 * head + gap) && near(to - cap, 360 - gap),
      ).toBe(true);
    });
  });
});
