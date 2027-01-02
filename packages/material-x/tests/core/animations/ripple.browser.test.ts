import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import '../../../src/button/button.ts';
import '../../../src/checkbox/checkbox.ts';
import { TOUCH_DELAY_MS } from '../../../src/core/animations/ripple/ripple.ts';
import '../../../src/radio/radio.ts';
import { nextFrame } from '../../browser.ts';

type Reading = Readonly<{
  pressed: boolean;
  errors: readonly string[];
}>;

/**
 * Presses an element that connected while its iframe was `display: none`, after
 * the iframe is shown, and reads whether the press started its ripple and the
 * errors that the iframe reported.
 */
async function pressAfterShow(tag: string, module: string): Promise<Reading> {
  const frame = document.createElement('iframe');
  frame.style.cssText = 'display: none; width: 400px; height: 200px';
  frame.srcdoc = `<script>window.errors = []; addEventListener('error', (event) => errors.push(event.message));</script>
<${tag}>A</${tag}>
<script type="module">
await import(${JSON.stringify(module)});
document.body.dataset.ready = '';
</script>`;
  document.body.append(frame);
  onTestFinished(async () => {
    await commands.pointerRelease();
    frame.remove();
  });
  await expect
    .poll(() => frame.contentDocument?.body.dataset['ready'], {
      timeout: 10_000,
    })
    .toBe('');

  frame.style.display = 'block';
  await nextFrame();
  await nextFrame();

  const view = frame.contentWindow as Window &
    typeof globalThis &
    Readonly<{ errors: readonly string[] }>;
  const { shadowRoot } = frame.contentDocument!.querySelector(tag)!;
  const outer = frame.getBoundingClientRect();
  // The pressed box: the inner `.host`, or the host where it is the control.
  const inner = (
    shadowRoot!.querySelector('.host') ?? shadowRoot!.host
  ).getBoundingClientRect();
  await commands.pointerPress(
    outer.left + frame.clientLeft + inner.left + inner.width / 2,
    outer.top + frame.clientTop + inner.top + inner.height / 2,
  );
  // The ripple alone is neither a CSS transition nor a CSS animation.
  const isRipple = (animation: Animation): boolean =>
    !(animation instanceof view.CSSTransition) &&
    !(animation instanceof view.CSSAnimation);
  await expect
    .poll(() => shadowRoot!.getAnimations().some(isRipple), { timeout: 1000 })
    .toBe(true)
    .catch(() => {});

  return {
    pressed: shadowRoot!.getAnimations().some(isRipple),
    errors: view.errors,
  };
}

describe('useRipple', () => {
  it.each([
    [
      'mx-button',
      new URL('../../../src/button/button.ts', import.meta.url).href,
    ],
    ['mx-fab', new URL('../../../src/fab/fab.ts', import.meta.url).href],
    [
      'mx-checkbox',
      new URL('../../../src/checkbox/checkbox.ts', import.meta.url).href,
    ],
    ['mx-radio', new URL('../../../src/radio/radio.ts', import.meta.url).href],
    [
      'mx-list-button-item',
      new URL('../../../src/list/list-button-item.ts', import.meta.url).href,
    ],
  ])(
    'should show the press of %s that connected in a hidden iframe',
    async (tag, module) => {
      expect(await pressAfterShow(tag, module)).toEqual({
        pressed: true,
        errors: [],
      });
    },
  );
});

/** The window's uncaught errors and unhandled rejections, kept from the runner. */
function collectErrors(): readonly string[] {
  const errors: string[] = [];
  const controller = new AbortController();
  const collect = (event: Event, message: string): void => {
    errors.push(message);
    event.preventDefault();
    event.stopImmediatePropagation();
  };
  window.addEventListener(
    'error',
    (event) => {
      collect(event, event.message);
    },
    { capture: true, signal: controller.signal },
  );
  window.addEventListener(
    'unhandledrejection',
    (event) => {
      collect(event, String(event.reason));
    },
    { capture: true, signal: controller.signal },
  );
  onTestFinished(() => controller.abort());
  return errors;
}

async function wait(ms: number): Promise<void> {
  await new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function create(tag = 'mx-button'): Promise<HTMLElement> {
  const element = document.createElement(tag);

  if (tag === 'mx-button') {
    element.textContent = 'A';
  }

  document.body.append(element);
  await nextFrame();
  return element;
}

/** The pressed box: the inner `.host`, or the host where it is the control. */
function controlOf(element: HTMLElement): HTMLElement {
  return element.shadowRoot!.querySelector<HTMLElement>('.host') ?? element;
}

/** Playwright's mouse makes no touch, so the press is dispatched. */
function touch(
  element: HTMLElement,
  pointerId: number,
  type: 'pointerdown' | 'pointerup' | 'pointercancel' = 'pointerdown',
): void {
  controlOf(element).dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      composed: true,
      isPrimary: true,
      pointerType: 'touch',
      pointerId,
      buttons: type === 'pointerdown' ? 1 : 0,
    }),
  );
}

/**
 * The ripple's animations: those of the element's `.ripple`. The shadow root
 * also lists a button's press spring, which moves on its `.host`
 * (`repo:RD-168` property 2).
 */
function rippleAnimations(element: HTMLElement): readonly Animation[] {
  return element
    .shadowRoot!.getAnimations()
    .filter(
      (animation) =>
        !(animation instanceof CSSTransition) &&
        (animation.effect as KeyframeEffect).target!.classList.contains(
          'ripple',
        ),
    );
}

function isFade(animation: Animation): boolean {
  return (animation.effect as KeyframeEffect)
    .getKeyframes()
    .some((keyframe) => 'opacity' in keyframe);
}

/** Counts the waves that start from now on. Each has one animation of its scale. */
function countWaves(element: HTMLElement): () => number {
  const animate = vi.spyOn(
    element.shadowRoot!.querySelector('.ripple')!,
    'animate',
  );
  return () =>
    animate.mock.calls.filter(
      ([keyframes]) =>
        Array.isArray(keyframes) &&
        keyframes.some((keyframe) => 'scale' in keyframe),
    ).length;
}

/** Reads the width of the circle, which is 0 px while no wave is drawn. */
function waveWidth(element: HTMLElement): string {
  return getComputedStyle(
    element.shadowRoot!.querySelector('.ripple')!,
    '::after',
  ).width;
}

/**
 * Dispatches the `click` of a touch. As in WebKit, its pointer isn't the
 * touch's, and its `detail` alone tells it from the `click` of a key.
 */
function clickOfTouch(element: HTMLElement): void {
  controlOf(element).dispatchEvent(
    new PointerEvent('click', {
      bubbles: true,
      cancelable: true,
      composed: true,
      detail: 1,
      pointerId: 1,
      pointerType: 'mouse',
    }),
  );
}

/** Clicks `element`, and returns once its press fades. */
async function clickUntilFade(element: HTMLElement): Promise<void> {
  controlOf(element).click();

  while (!rippleAnimations(element).some(isFade)) {
    // oxlint-disable-next-line no-await-in-loop
    await nextFrame();
  }
}

async function press(element: HTMLElement): Promise<void> {
  const { left, top, width, height } =
    controlOf(element).getBoundingClientRect();
  await commands.pointerPress(left + width / 2, top + height / 2);
}

describe('useRipple when the host disconnects', () => {
  afterEach(async () => {
    vi.useRealTimers();
    await commands.pointerRelease().catch(() => {});
  });

  it('should report no error for a touch whose element is removed within the delay', async () => {
    const errors = collectErrors();
    const element = await create();

    touch(element, 7);
    await nextFrame();
    element.remove();
    await wait(300);

    expect(errors).toEqual([]);
  });

  it('should report no error for a press whose element moves and leaves before the fade', async () => {
    const errors = collectErrors();
    const element = await create();

    controlOf(element).click();
    document.body.append(element);
    element.remove();
    await wait(400);

    expect(errors).toEqual([]);
  });

  it('should report no error for a removal during the fade', async () => {
    const errors = collectErrors();
    const element = await create();

    await clickUntilFade(element);
    element.remove();
    await wait(300);

    expect(errors).toEqual([]);
  });

  it('should start no fade after a removal', async () => {
    const element = await create();
    const ripple = element.shadowRoot!.querySelector<HTMLElement>('.ripple')!;
    const animate = vi.spyOn(ripple, 'animate');

    controlOf(element).click();
    element.remove();
    await wait(400);

    // The scale and the drift of the press.
    expect(animate).toHaveBeenCalledTimes(2);
  });

  it('should end a press whose element moves', async () => {
    const element = await create();

    await press(element);
    document.body.append(element);

    expect(rippleAnimations(element)).toEqual([]);
  });

  it('should start the ripple of a touch after a removal and a put-back', async () => {
    collectErrors();
    const element = await create();

    touch(element, 7);
    element.remove();
    await wait(300);
    document.body.append(element);
    await nextFrame();
    const left = rippleAnimations(element);
    touch(element, 9);
    await wait(300);
    const started = rippleAnimations(element).filter(
      (animation) => !left.includes(animation),
    );

    expect(started).toHaveLength(2);
  });

  it('should give a touch after a put-back its whole delay', async () => {
    const element = await create();
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });

    touch(element, 7);
    vi.advanceTimersByTime(100);
    element.remove();
    document.body.append(element);
    touch(element, 9);
    vi.advanceTimersByTime(100);
    const early = rippleAnimations(element).length;
    vi.advanceTimersByTime(100);

    expect([early, rippleAnimations(element).length]).toEqual([0, 2]);
  });

  it('should leave no animation on an element that is removed during its fade and put back', async () => {
    const element = await create();

    await clickUntilFade(element);
    element.remove();
    document.body.append(element);
    await nextFrame();

    expect(rippleAnimations(element)).toEqual([]);
  });

  it('should leave no animation on an element that is put back', async () => {
    const element = await create();

    await press(element);
    await wait(300);
    element.remove();
    await nextFrame();
    document.body.append(element);
    await nextFrame();

    expect(rippleAnimations(element)).toEqual([]);
  });
});

describe('useRipple when a touch follows another within its delay', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([
    {
      name: 'a pointercancel',
      end: (element: HTMLElement) => {
        touch(element, 7, 'pointercancel');
      },
    },
    {
      name: 'a tap',
      end: (element: HTMLElement) => {
        touch(element, 7, 'pointerup');
        clickOfTouch(element);
      },
    },
  ])(
    'should give the second touch its whole delay after $name',
    async ({ end }) => {
      const element = await create();
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });

      touch(element, 7);
      vi.advanceTimersByTime(40);
      end(element);
      vi.advanceTimersByTime(20);
      // The fade of the first touch, or the ripple of the tap, may still run.
      const left = rippleAnimations(element);
      const started = (): number =>
        rippleAnimations(element).filter(
          (animation) => !left.includes(animation) && !isFade(animation),
        ).length;
      touch(element, 9);
      vi.advanceTimersByTime(140);
      const early = started();
      vi.advanceTimersByTime(20);

      expect([early, started()]).toEqual([0, 2]);
    },
  );
});

describe('useRipple when a press ends', () => {
  afterEach(async () => {
    vi.useRealTimers();
    await commands.pointerRelease().catch(() => {});
  });

  it.each([
    ['during the delay', 0],
    ['after the delay', TOUCH_DELAY_MS],
  ])(
    'should show one wave, which ends, for a touch that is released %s and gives a click (#1392)',
    async (_, ms) => {
      const element = await create();
      const waves = countWaves(element);
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });

      touch(element, 7);
      vi.advanceTimersByTime(ms);
      touch(element, 7, 'pointerup');
      clickOfTouch(element);
      await vi.advanceTimersByTimeAsync(1000);
      await expect.poll(() => rippleAnimations(element).length).toBe(0);

      expect([waves(), waveWidth(element)]).toEqual([1, '0px']);
    },
  );

  it('should show a wave of its own for a click of the page after a touch that gave none (#1392)', async () => {
    const element = await create();
    const waves = countWaves(element);

    touch(element, 7);
    touch(element, 7, 'pointerup');
    await expect.poll(() => rippleAnimations(element).length).toBe(0);
    const released = waves();
    controlOf(element).click();

    expect([released, waves()]).toEqual([1, 2]);
    await expect.poll(() => rippleAnimations(element).length).toBe(0);
  });

  it('should take one click alone as that of a released touch (#1392)', async () => {
    const element = await create();
    const waves = countWaves(element);

    touch(element, 7);
    touch(element, 7, 'pointerup');
    clickOfTouch(element);
    const released = waves();
    clickOfTouch(element);

    expect([released, waves()]).toEqual([1, 2]);
  });

  it('should end the wave of a mouse that moves off the button while it presses', async () => {
    const element = await create();

    await press(element);
    await expect.poll(() => rippleAnimations(element).length).toBe(2);
    const { bottom, left } = controlOf(element).getBoundingClientRect();
    await commands.pointerMove(left, bottom + 100, 3);

    await expect.poll(() => rippleAnimations(element).length).toBe(0);
    expect(waveWidth(element)).toBe('0px');
  });
});

// A real touch, which only Chromium's driver has.
describe.runIf(server.browser === 'chromium')(
  'useRipple on a touch of the driver',
  () => {
    afterEach(async () => {
      vi.useRealTimers();
      // The touch of a row that failed may still be down.
      await commands.touch('touchCancel').catch(() => {});
    });

    /** A button that the browser doesn't pan from, and its center. */
    async function createTouchTarget(): Promise<
      readonly [element: HTMLElement, x: number, y: number]
    > {
      const element = await create();
      // The host of a button has no box, so `touch-action` does nothing on it.
      const area = document.createElement('div');
      area.style.touchAction = 'none';
      document.body.append(area);
      area.append(element);
      await nextFrame();
      const { left, top, width, height } =
        controlOf(element).getBoundingClientRect();
      return [element, left + width / 2, top + height / 2];
    }

    /**
     * Touches the point and holds it for `ms` of the ripple's timers, which are
     * fake, so that a busy machine doesn't move the press past the delay.
     */
    async function hold(x: number, y: number, ms: number): Promise<void> {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      await commands.touch('touchStart', [x, y]);
      await nextFrame();
      vi.advanceTimersByTime(ms);
    }

    /** Passes the delay and the wave's minimum time, so that a fade starts. */
    async function passWaveTimers(): Promise<void> {
      await nextFrame();
      vi.advanceTimersByTime(1000);
      await nextFrame();
    }

    /** The ripple's animations, and whether its wave fades. */
    function readWave(
      element: HTMLElement,
    ): readonly [animations: number, fades: boolean] {
      const animations = rippleAnimations(element);
      return [animations.length, animations.some(isFade)];
    }

    it.each([
      ['after the delay of its wave', TOUCH_DELAY_MS, 2],
      ['during the delay of its wave', 0, 0],
    ] as const)(
      'should draw no wave for a touch that another element captures in pointerdown and that moves %s (#1372)',
      async (_, ms, started) => {
        const [element, x, y] = await createTouchTarget();
        const other = document.createElement('div');
        document.body.append(other);
        element.addEventListener('pointerdown', ({ pointerId }) => {
          other.setPointerCapture(pointerId);
        });

        await hold(x, y, ms);
        const held = rippleAnimations(element).length;
        await commands.touch('touchMove', [x + 2, y]);
        await passWaveTimers();

        expect(held).toBe(started);
        // The finger is still down.
        await expect.poll(() => rippleAnimations(element).length).toBe(0);
        expect(waveWidth(element)).toBe('0px');
      },
    );

    it.each([
      [
        'the page gives the button the capture',
        (element: HTMLElement, { pointerId }: PointerEvent) => {
          element.setPointerCapture(pointerId);
        },
      ],
      [
        'the page releases the capture',
        (_: HTMLElement, event: PointerEvent) => {
          // The browser gave the capture to the element under the finger.
          (event.composedPath()[0] as Element).releasePointerCapture(
            event.pointerId,
          );
        },
      ],
    ] as const)(
      'should show one wave until the release of a touch at whose move %s (#1372)',
      async (_, act) => {
        const [element, x, y] = await createTouchTarget();
        const waves = countWaves(element);
        const lost = vi.fn<() => void>();
        const clicked = vi.fn<() => void>();
        element.addEventListener('lostpointercapture', lost);
        element.addEventListener('click', clicked);
        element.addEventListener(
          'pointermove',
          (event) => {
            act(element, event);
          },
          { once: true },
        );

        await hold(x, y, TOUCH_DELAY_MS);
        await commands.touch('touchMove', [x + 2, y]);
        await nextFrame();
        // The capture changes at the event after the one that asks for it.
        await commands.touch('touchMove', [x + 3, y]);
        await passWaveTimers();
        expect([lost.mock.calls.length, ...readWave(element)]).toEqual([
          1,
          2,
          false,
        ]);

        await commands.touch('touchEnd');
        await expect.poll(() => clicked.mock.calls.length).toBe(1);

        expect(waves()).toBe(1);
      },
    );

    it('should keep the wave of a finger that holds while a second finger taps (#1372)', async () => {
      const [element, x, y] = await createTouchTarget();
      const left: boolean[] = [];
      element.addEventListener('pointerleave', ({ isPrimary }) => {
        left.push(isPrimary);
      });

      await hold(x, y, TOUCH_DELAY_MS);
      await commands.touch('touchStart', [x, y, 0], [x + 8, y, 1]);
      await nextFrame();
      await commands.touch('touchEnd', [x + 8, y, 1]);
      await passWaveTimers();

      // The second finger alone left the button.
      expect([left, ...readWave(element)]).toEqual([[false], 2, false]);
    });

    /**
     * Holds a finger past the delay, slides it off the element and lifts it.
     * Gives the wave as it is before the finger is lifted.
     */
    async function slideOff(
      element: HTMLElement,
      x: number,
      y: number,
    ): Promise<ReturnType<typeof readWave>> {
      await hold(x, y, TOUCH_DELAY_MS);
      await commands.touch('touchMove', [x, y + 150]);
      await passWaveTimers();
      const held = readWave(element);
      await commands.touch('touchEnd');
      await passWaveTimers();
      return held;
    }

    it('should end the wave of a finger that slides off and is lifted (#1392)', async () => {
      const [element, x, y] = await createTouchTarget();
      const waves = countWaves(element);
      const clicked = vi.fn<() => void>();
      element.addEventListener('click', clicked);

      expect(await slideOff(element, x, y)).toEqual([2, false]);

      await expect.poll(() => rippleAnimations(element).length).toBe(0);
      expect([waves(), clicked.mock.calls.length, waveWidth(element)]).toEqual([
        1,
        0,
        '0px',
      ]);
    });

    it('should end the wave of a finger that is lifted after a second finger tapped (#1392)', async () => {
      const [element, x, y] = await createTouchTarget();
      const waves = countWaves(element);
      const clicked = vi.fn<() => void>();
      element.addEventListener('click', clicked);

      await hold(x, y, TOUCH_DELAY_MS);
      await commands.touch('touchStart', [x, y, 0], [x + 8, y, 1]);
      await nextFrame();
      await commands.touch('touchEnd', [x + 8, y, 1]);
      await nextFrame();
      await commands.touch('touchEnd');
      await passWaveTimers();

      await expect.poll(() => rippleAnimations(element).length).toBe(0);
      expect([waves(), clicked.mock.calls.length, waveWidth(element)]).toEqual([
        1,
        0,
        '0px',
      ]);
    });

    it('should show the wave of Enter after a finger slid off and was lifted (#1392)', async () => {
      const [element, x, y] = await createTouchTarget();
      const waves = countWaves(element);

      expect(await slideOff(element, x, y)).toEqual([2, false]);
      const released = waves();
      vi.useRealTimers();
      controlOf(element).focus();
      await userEvent.keyboard('{Enter}');

      expect([released, waves()]).toEqual([1, 2]);
      await expect.poll(() => rippleAnimations(element).length).toBe(0);
      expect(waveWidth(element)).toBe('0px');
    });

    it('should show the wave of a tap on the label of a checkbox that a finger slid off (#1392)', async () => {
      const label = document.createElement('label');
      const checkbox = document.createElement('mx-checkbox');
      checkbox.style.touchAction = 'none';
      label.append(checkbox, 'Label text');
      document.body.append(label);
      await nextFrame();
      const waves = countWaves(checkbox);
      const box = checkbox.getBoundingClientRect();
      const { right } = label.getBoundingClientRect();
      const y = box.top + box.height / 2;

      expect(await slideOff(checkbox, box.left + box.width / 2, y)).toEqual([
        2,
        false,
      ]);
      const released = waves();
      vi.useRealTimers();
      await commands.touch('touchStart', [right - 4, y]);
      await commands.touch('touchEnd');

      await expect.poll(() => [released, waves()]).toEqual([1, 2]);
    });
  },
);

describe('useRipple when a press starts during the fade', () => {
  it('should report no unhandled rejection', async () => {
    const errors = collectErrors();
    const element = await create();

    await clickUntilFade(element);
    controlOf(element).click();
    await wait(500);

    expect(errors).toEqual([]);
  });

  it('should show the ripple of the new press', async () => {
    collectErrors();
    const element = await create();

    await clickUntilFade(element);
    controlOf(element).click();

    expect([
      rippleAnimations(element).length,
      rippleAnimations(element).some(isFade),
    ]).toEqual([2, false]);
  });
});

describe('useRipple fade', () => {
  type Interaction = 'mouse' | 'keyboard';

  const ORDERS: ReadonlyArray<
    Readonly<{ name: string; order: readonly Interaction[] }>
  > = [
    { name: 'a mouse press', order: ['mouse'] },
    { name: 'a keyboard press', order: ['keyboard'] },
    {
      name: 'a mouse press and a keyboard press',
      order: ['mouse', 'keyboard'],
    },
    {
      name: 'a keyboard press and a mouse press',
      order: ['keyboard', 'mouse'],
    },
  ];

  /**
   * Records the circle's painted opacity before each fade and at the fade's
   * start.
   */
  function recordFades(
    element: HTMLElement,
  ): ReadonlyArray<readonly [before: string, start: string]> {
    const fades: Array<readonly [before: string, start: string]> = [];
    const ripple = element.shadowRoot!.querySelector<HTMLElement>('.ripple')!;
    const animate = ripple.animate.bind(ripple);
    const painted = (): string => getComputedStyle(ripple, '::after').opacity;
    ripple.animate = (keyframes, options) => {
      const before = painted();
      const animation = animate(keyframes, options);

      if (isFade(animation)) {
        animation.currentTime = 0;
        fades.push([before, painted()]);
      }

      return animation;
    };
    return fades;
  }

  async function activate(
    element: HTMLElement,
    interaction: Interaction,
  ): Promise<void> {
    const control = controlOf(element);

    if (interaction === 'keyboard') {
      control.focus();
      await userEvent.keyboard(' ');
      return;
    }

    await userEvent.hover(control);
    await press(element);
    await commands.pointerRelease();
  }

  describe.each(['mx-button', 'mx-checkbox', 'mx-radio'])('%s', (tag) => {
    it.each(ORDERS)(
      'should start from the painted opacity in $name',
      async ({ order }) => {
        const element = await create(tag);
        const fades = recordFades(element);

        for (const [index, interaction] of order.entries()) {
          // oxlint-disable-next-line no-await-in-loop
          await activate(element, interaction);
          // oxlint-disable-next-line no-await-in-loop
          await expect.poll(() => fades.length).toBe(index + 1);
          // oxlint-disable-next-line no-await-in-loop
          await userEvent.hover(document.body, { position: { x: 1, y: 1 } });
          // The fade ends and the state layer settles.
          // oxlint-disable-next-line no-await-in-loop
          await wait(300);
        }

        expect(fades.map(([, start]) => start)).toEqual(
          fades.map(([before]) => before),
        );
      },
    );
  });
});
