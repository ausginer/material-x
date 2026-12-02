import { afterEach, describe, expect, it } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import type LinearProgressIndicator from '../../src/progress-indicator/linear-progress-indicator.ts';
import { nextFrame } from '../browser.ts';
import {
  centreLine,
  createIndicator,
  cubicBezier,
  pauseAt,
  read,
  runningAnimations,
  runs,
  WIDTH,
  type Drawing,
  type Run,
} from './drawing.ts';

const TAB = server.browser === 'safari' ? '{Alt>}{Tab}{/Alt}' : '{Tab}';
const itFailsInWebKit = server.browser === 'webkit' ? it.fails : it;

/** `md.sys.motion.easing.emphasized.accelerate` and `.standard`. */
const EMPHASIZED_ACCELERATE = cubicBezier(0.3, 0, 0.8, 0.15);
const STANDARD = cubicBezier(0.2, 0, 0, 1);

/**
 * Compose's indeterminate lines, `[delay, duration]` in ms into the 1750 ms
 * cycle, from `ProgressIndicator.kt`.
 */
const LINES = {
  head1: [0, 1000],
  tail1: [250, 1000],
  head2: [650, 850],
  tail2: [900, 850],
} as const;

/** The stroke's half thickness and the wave's height, in px. */
const RADIUS = 2;
const AMPLITUDE = 3;

/** Compose's flat spring, `1 − (1 + ωt)e^(−ωt)` with ω = √50 per second. */
function spring(ms: number): number {
  const x = Math.sqrt(50) * (ms / 1000);

  return 1 - (1 + x) * Math.exp(-x);
}

afterEach(async () => {
  await commands.emulateReducedMotion(false);
});

/** A line end of Compose's at `time` ms into the cycle, as a share. */
function end(name: keyof typeof LINES, time: number): number {
  const [delay, duration] = LINES[name];

  return EMPHASIZED_ACCELERATE((time - delay) / duration);
}

/** The run that a line from `tail` to `head` draws, with Compose's caps. */
function lineRun(tail: number, head: number): Run {
  const centre = (share: number) =>
    Math.min(Math.max(share * WIDTH, RADIUS), WIDTH - RADIUS);

  return { start: centre(tail) - RADIUS, end: centre(head) + RADIUS };
}

/** The runs that Compose's two lines draw at `time` ms, in order. */
function expectedLines(time: number): readonly Run[] {
  const lines = [
    [end('tail2', time), end('head2', time)],
    [end('tail1', time), end('head1', time)],
  ] as const;

  return lines
    .filter(([tail, head]) => head - tail > 1e-4)
    .map(([tail, head]) => lineRun(tail, head));
}

/** Whether each run is within `tolerance` px of the expected one. */
function matches(
  found: readonly Run[],
  expected: readonly Run[],
  tolerance = 1,
): boolean {
  return (
    found.length === expected.length &&
    found.every(
      (run, i) =>
        Math.abs(run.start - expected[i]!.start) <= tolerance &&
        Math.abs(run.end - expected[i]!.end) <= tolerance,
    )
  );
}

/** The largest distance of the centre line from `curve`, between the caps. */
function waveError(
  drawing: Drawing,
  from: number,
  to: number,
  curve: (x: number) => number,
): number {
  const line = centreLine(drawing, from + 2 * RADIUS, to - 2 * RADIUS);

  return line.length === 0
    ? Infinity
    : Math.max(...line.map(([x, offset]) => Math.abs(offset - curve(x))));
}

/** The wave's crest: its largest distance from the centre between the caps. */
function crest(drawing: Drawing, from: number, to: number): number {
  return Math.max(
    ...centreLine(drawing, from + 2 * RADIUS, to - 2 * RADIUS).map(
      ([, offset]) => Math.abs(offset),
    ),
  );
}

/** An indicator that has rendered, so a change of its value transitions. */
async function createRendered(
  attributes: Readonly<Record<string, string>>,
): Promise<LinearProgressIndicator> {
  const indicator = createIndicator(attributes);
  await nextFrame();
  await nextFrame();
  return indicator;
}

/**
 * An indicator under `prefers-reduced-motion: reduce`. It connects first:
 * WebKit doesn't apply a changed media feature to a shared stylesheet that no
 * connected shadow root uses at the change (#401).
 */
async function createReducedMotionIndicator(
  attributes: Readonly<Record<string, string>>,
): Promise<LinearProgressIndicator> {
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
): Promise<LinearProgressIndicator> {
  for (const connected of document.querySelectorAll(
    'mx-linear-progress-indicator',
  )) {
    connected.remove();
  }

  const earlier = await createRendered(attributes);
  earlier.remove();
  await commands.emulateReducedMotion(true);
  return await createRendered(attributes);
}

describe('mx-linear-progress-indicator', () => {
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
      ['0', true],
      ['0.1', true],
      ['0.11', false],
      ['0.94', false],
      ['0.95', true],
      ['1', true],
    ])('should match :state(flat-wave) at %s: %s', (value, flat) => {
      expect(createIndicator({ value }).matches(':state(flat-wave)')).toBe(
        flat,
      );
    });

    it('should not match :state(flat-wave) while indeterminate', () => {
      expect(createIndicator().matches(':state(flat-wave)')).toBe(false);
    });

    it('should reflect the value property to the attribute', () => {
      const indicator = createIndicator();
      indicator.value = 0.3;

      expect(indicator.getAttribute('value')).toBe('0.3');
    });

    it.each([
      ['a max of 2', { value: '0.5', max: '2' }, lineRun(0, 0.25)],
      ['a max of 200', { value: '150', max: '200' }, lineRun(0, 0.75)],
    ])(
      'should draw the clamped progress for %s',
      async (_, attributes, run) => {
        const [line] = runs(await read(createIndicator(attributes)), 'active');

        expect(matches(line ? [line] : [], [run])).toBe(true);
      },
    );

    // At rest, the drawing keeps each end within the box and hides an empty
    // line, so an unclamped progress draws the same there. On the way, the
    // spring moves the line toward the progress that the script gives, so
    // these rows read the line 200 ms into the change.
    it.each([
      ['a value over max', '0', '2', spring(200)],
      ['a value under 0', '1', '-1', 1 - spring(200)],
    ])(
      'should draw the clamped progress for %s',
      async (_, from, to, head) => {
        const indicator = await createRendered({ value: from });
        indicator.setAttribute('value', to);
        pauseAt(indicator, 200);
        const [line] = runs(await read(indicator), 'active');

        expect(matches(line ? [line] : [], [lineRun(0, head)])).toBe(true);
      },
    );
  });

  describe('indeterminate timing', () => {
    it.each([0, 250, 650, 900, 1000, 1250, 1500])(
      "should draw Compose's lines at %i ms",
      async (time) => {
        const indicator = createIndicator();
        pauseAt(indicator, time);
        const found = runs(await read(indicator), 'active');

        expect({ found, expected: expectedLines(time) }).toSatisfy(
          ({
            found,
            expected,
          }: {
            found: readonly Run[];
            expected: readonly Run[];
          }) => matches(found, expected),
        );
      },
    );
  });

  describe('wave', () => {
    const curve = (phase: number, wavelength: number) => (x: number) =>
      AMPLITUDE * Math.cos(2 * Math.PI * (x / wavelength + phase));

    it('should draw a 40px wave of 3px at 0.5', async () => {
      const indicator = createIndicator({ value: '0.5', wavy: '' });
      pauseAt(indicator, 0);

      expect(
        waveError(await read(indicator), 0, WIDTH / 2, curve(0, 40)),
      ).toBeLessThan(0.75);
    });

    it.each(['0.05', '0.97'])(
      'should draw a flat line at %s',
      async (value) => {
        const indicator = createIndicator({ value, wavy: '' });
        pauseAt(indicator, 0);

        expect(
          waveError(await read(indicator), 0, WIDTH * Number(value), () => 0),
        ).toBeLessThan(0.25);
      },
    );

    it('should draw the same wave after 1000 ms', async () => {
      const indicator = createIndicator({ value: '0.5', wavy: '' });
      pauseAt(indicator, 1000);

      expect(
        waveError(await read(indicator), 0, WIDTH / 2, curve(0, 40)),
      ).toBeLessThan(0.75);
    });

    it('should have moved the wave by 10px after 250 ms', async () => {
      const indicator = createIndicator({ value: '0.5', wavy: '' });
      pauseAt(indicator, 250);

      expect(
        waveError(await read(indicator), 0, WIDTH / 2, curve(0.25, 40)),
      ).toBeLessThan(0.75);
    });

    it('should draw a 20px wave while indeterminate', async () => {
      const indicator = createIndicator({ wavy: '' });
      pauseAt(indicator, 1000);
      const [line] = expectedLines(1000).slice(-1);

      expect(
        waveError(await read(indicator), line!.start, line!.end, curve(0, 20)),
      ).toBeLessThan(0.75);
    });
  });

  describe("amplitude's change", () => {
    it('should grow the wave on standard when the progress passes 0.1', async () => {
      const indicator = await createRendered({ value: '0.05', wavy: '' });
      indicator.setAttribute('value', '0.5');
      pauseAt(indicator, 250);
      // The progress moves linearly over 500 ms, to 0.275 at 250 ms.
      const head = (0.05 + 0.45 / 2) * WIDTH;

      expect(
        Math.abs(
          crest(await read(indicator), 0, head) - AMPLITUDE * STANDARD(0.5),
        ),
      ).toBeLessThan(0.4);
    });

    it('should flatten the wave on emphasized accelerate when the progress passes 0.95', async () => {
      const indicator = await createRendered({ value: '0.5', wavy: '' });
      indicator.setAttribute('value', '0.97');
      pauseAt(indicator, 250);

      expect(
        Math.abs(
          crest(await read(indicator), 0, WIDTH / 2) -
            AMPLITUDE * (1 - EMPHASIZED_ACCELERATE(0.5)),
        ),
      ).toBeLessThan(0.4);
    });
  });

  describe('rest', () => {
    /** Finishes the transitions that a change of the value started. */
    function finishTransitions(indicator: LinearProgressIndicator): void {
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

      expect(runningAnimations(indicator)).toStrictEqual([]);
    });

    it.each(['0.05', '0.97'])(
      'should run no animation in a wavy indicator after a change to %s',
      async (value) => {
        const indicator = await createRendered({ value: '0.5', wavy: '' });
        indicator.setAttribute('value', value);
        finishTransitions(indicator);

        expect(runningAnimations(indicator)).toStrictEqual([]);
      },
    );
  });

  describe('reduced motion', () => {
    it('should change the value and the amplitude at once', async () => {
      const indicator = await createReducedMotionIndicator({
        value: '0.05',
        wavy: '',
      });
      indicator.setAttribute('value', '0.5');

      expect(
        indicator
          .shadowRoot!.getAnimations()
          .filter((animation) => animation instanceof CSSTransition),
      ).toStrictEqual([]);
    });

    // A flat indicator's transition is declared on `.indicator`, and a wavy
    // one's on the wavy state, so each shape has a row.
    it("should change a flat indicator's value at once", async () => {
      const indicator = await createReducedMotionIndicator({ value: '0.2' });
      indicator.setAttribute('value', '0.5');

      expect(
        indicator
          .shadowRoot!.getAnimations()
          .filter((animation) => animation instanceof CSSTransition),
      ).toStrictEqual([]);
    });

    it('should not move the wave between 0 and 250 ms', async () => {
      const indicator = await createReducedMotionIndicator({
        value: '0.5',
        wavy: '',
      });
      const before = centreLine(await read(indicator), 8, WIDTH / 2 - 8);
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 250);
      });
      const after = centreLine(await read(indicator), 8, WIDTH / 2 - 8);

      expect({
        wave: Math.max(...before.map(([, offset]) => Math.abs(offset))) > 2,
        moved: Math.max(
          ...before.map(([, offset], i) => Math.abs(offset - after[i]![1])),
        ),
      }).toStrictEqual({ wave: true, moved: 0 });
    });

    it.each([650, 1000, 1500])(
      "should draw Compose's indeterminate lines at %i ms",
      async (time) => {
        const indicator = await createReducedMotionIndicator({});
        pauseAt(indicator, time);

        expect(
          matches(runs(await read(indicator), 'active'), expectedLines(time)),
        ).toBe(true);
      },
    );

    // #401's sequence: an earlier indicator is drawn without reduced motion,
    // which it takes while connected, and is removed, so no indicator is
    // connected when the setting changes. In WebKit, an indicator first drawn
    // determinate takes the change. One first drawn indeterminate keeps the
    // wave's travel, and keeps it and the value's transition after it gets a
    // value.
    itFailsInWebKit(
      'should run only the lines in an indeterminate indicator connected after reduced motion was turned on after an indicator was drawn and removed, and no animation once it gets a value (#401)',
      async () => {
        const indicator = await createAfterReducedMotionChange({ wavy: '' });

        expect(runningAnimations(indicator).toSorted()).toStrictEqual([
          'head1',
          'head2',
          'tail1',
          'tail2',
        ]);

        indicator.setAttribute('value', '0.5');
        await nextFrame();
        await nextFrame();

        expect(runningAnimations(indicator)).toStrictEqual([]);
      },
    );

    it('should run no animation in a determinate indicator connected after reduced motion was turned on after an indicator was drawn and removed', async () => {
      const indicator = await createAfterReducedMotionChange({
        value: '0.5',
        wavy: '',
      });

      expect(runningAnimations(indicator)).toStrictEqual([]);
    });
  });

  describe('right to left', () => {
    it('should draw the line from the inline end', async () => {
      const indicator = createIndicator({ value: '0.25', dir: 'rtl' });
      // The stop indicator is the first run, at the left.
      const line = runs(await read(indicator), 'active').at(-1);

      expect(matches(line ? [line] : [], [lineRun(0.75, 1)])).toBe(true);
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
    it("should move a flat line on Compose's spring", async () => {
      const indicator = await createRendered({ value: '0' });
      indicator.setAttribute('value', '1');
      pauseAt(indicator, 200);
      const [line] = runs(await read(indicator), 'active');

      expect(matches(line ? [line] : [], [lineRun(0, spring(200))])).toBe(true);
    });

    it('should move a wavy line linearly over 500 ms', async () => {
      const indicator = await createRendered({ value: '0', wavy: '' });
      indicator.setAttribute('value', '1');
      pauseAt(indicator, 250);
      const [line] = runs(await read(indicator), 'active');

      expect(matches(line ? [line] : [], [lineRun(0, 0.5)])).toBe(true);
    });
  });
});
