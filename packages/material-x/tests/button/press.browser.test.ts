/**
 * `repo:RD-156` properties 3 and 8: what presses a button, and its press under
 * reduced motion and forced colours. A row reads the target of the press
 * value's newest animation, which `Spring` makes for each change, from the
 * `getAnimations()` of the button's `.host`, where the press moves
 * (`repo:RD-168` property 2). A timer, such as the touch delay, is faked rather
 * than awaited.
 */
import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import '../../src/button-group/button-group.ts';
import '../../src/button/button.ts';
import '../../src/button/icon-button.ts';
import '../../src/button/link-button.ts';
import '../../src/button/link-icon-button.ts';
import '../../src/button/split-button.ts';
import '../../src/button/switch-button.ts';
import { nextFrame, settleAnimations } from '../browser.ts';
import { countDrawnSizes } from '../support/drawn-sizes.ts';

afterEach(async () => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  await commands.pointerRelease().catch(() => {});
  document.body.replaceChildren();
});

function mount(html: string): HTMLElement {
  const template = document.createElement('template');
  template.innerHTML = html;
  const element = template.content.firstElementChild as HTMLElement;
  document.body.append(element);

  return element;
}

/** The element that draws a button, and takes its input: its `.host`. */
function implementationOf(button: Element): HTMLElement {
  return button.shadowRoot!.querySelector<HTMLElement>('.host')!;
}

/** The animations of the button's press value, oldest first. */
function pressesOf(host: Element): Animation[] {
  return implementationOf(host)
    .getAnimations()
    .filter((animation) =>
      (animation.effect as KeyframeEffect)
        .getKeyframes()
        .some((keyframe) => '--_press' in keyframe),
    );
}

/**
 * Where the button's press value is going: the last keyframe of its newest
 * animation, or `null` when nothing has moved it.
 */
function targetOf(host: Element): number | null {
  const keyframes = (
    pressesOf(host).at(-1)?.effect as KeyframeEffect | undefined
  )?.getKeyframes();

  return keyframes
    ? Number.parseFloat(String(keyframes.at(-1)!['--_press']))
    : null;
}

function centerOf(element: Element): readonly [number, number] {
  const rect = element.getBoundingClientRect();

  return [rect.left + rect.width / 2, rect.top + rect.height / 2];
}

async function pointerPress(element: Element): Promise<void> {
  await commands.pointerPress(...centerOf(element));
}

async function mountButton(html = '<mx-button>Label</mx-button>') {
  const host = mount(html);
  await nextFrame();
  await settleAnimations(host);

  return host;
}

describe('repo:RD-156 property 3: a pointer held off the button', () => {
  it('should keep pressing while the pointer is off the button, and end at its release there', async () => {
    const host = await mountButton();
    await pointerPress(implementationOf(host));
    const [x, y] = centerOf(implementationOf(host));
    await commands.pointerMove(x, y + 300, 3);

    expect(targetOf(host)).toBe(1);

    await commands.pointerRelease();

    expect(targetOf(host)).toBe(0);
  });
});

/**
 * Presses `host`'s link and moves the pointer 400px off it, which starts the
 * browser's drag of the link, and returns the press value's target after the
 * move and after the release.
 */
async function dragLink(
  host: HTMLElement,
): Promise<ReadonlyArray<number | null>> {
  // The activation of the link would leave the test's page.
  host.addEventListener('click', (event) => event.preventDefault());
  const [x, y] = centerOf(implementationOf(host));
  await commands.pointerPress(x, y);
  await commands.pointerMove(x, y + 400, 5);
  await nextFrame();
  const moved = targetOf(host);
  await commands.pointerRelease();
  await nextFrame();

  return [moved, targetOf(host)];
}

describe('repo:RD-166 property 2: the start of a drag', () => {
  // safaridriver starts no native drag.
  it
    .skipIf(server.browser === 'safari')
    .each([
      '<mx-link-button href="#press">Label</mx-link-button>',
      '<mx-link-icon-button href="#press" aria-label="Label">+</mx-link-icon-button>',
    ])(
    'should end the press of %s when the browser starts the drag of its link',
    async (html) => {
      const host = await mountButton(html);

      expect(await dragLink(host)).toEqual([0, 0]);
    },
  );

  it('should keep the press of mx-link-button until the release when a listener cancels the drag', async () => {
    const host = await mountButton(
      '<mx-link-button href="#press">Label</mx-link-button>',
    );
    const controller = new AbortController();
    onTestFinished(() => controller.abort());
    document.addEventListener('dragstart', (event) => event.preventDefault(), {
      signal: controller.signal,
    });

    expect(await dragLink(host)).toEqual([1, 0]);
  });
});

/** A button and the element that takes its keys. */
type KeyCase = Readonly<{
  name: string;
  mount: () => Promise<readonly [host: HTMLElement, target: HTMLElement]>;
}>;

const single =
  (html: string): KeyCase['mount'] =>
  async () => {
    const host = await mountButton(html);

    return [host, implementationOf(host)];
  };

const KEY_CASES: readonly KeyCase[] = [
  { name: 'mx-button', mount: single('<mx-button>Label</mx-button>') },
  {
    name: 'mx-icon-button',
    mount: single('<mx-icon-button aria-label="Add">+</mx-icon-button>'),
  },
  {
    name: 'mx-switch-button',
    mount: single('<mx-switch-button>Label</mx-switch-button>'),
  },
  {
    name: 'mx-split-button’s leading part',
    mount: async () => {
      const split = await mountButton(
        '<mx-split-button>Label</mx-split-button>',
      );
      const part = split.shadowRoot!.querySelector<HTMLElement>('.lead')!;

      return [part, implementationOf(part)];
    },
  },
];

describe('repo:RD-156 property 3: keys', () => {
  describe.each(KEY_CASES)('$name', ({ mount: mountCase }) => {
    it('should press while Space is held, and end at its release', async () => {
      const [host, target] = await mountCase();
      target.focus();
      await userEvent.keyboard('[Space>]');

      expect(targetOf(host)).toBe(1);

      await userEvent.keyboard('[/Space]');

      expect(targetOf(host)).toBe(0);
    });

    it('should end the press when the button loses focus while Space is held', async () => {
      const [host, target] = await mountCase();
      target.focus();
      await userEvent.keyboard('[Space>]');
      onTestFinished(async () => {
        await userEvent.keyboard('[/Space]');
      });
      target.blur();

      expect(targetOf(host)).toBe(0);
    });
  });

  it.each([
    ['bubbling', false],
    ['capture', true],
  ])(
    'should be at rest while Space is held after a listener in the %s phase canceled its keydown (#1313)',
    async (_, capture) => {
      const host = await mountButton();
      host.addEventListener('keydown', (event) => event.preventDefault(), {
        capture,
      });
      implementationOf(host).focus();
      await userEvent.keyboard('[Space>]');
      onTestFinished(async () => {
        await userEvent.keyboard('[/Space]');
      });
      await settleAnimations(host);

      expect(
        getComputedStyle(implementationOf(host)).getPropertyValue('--_press'),
      ).toBe('0');
    },
  );

  it('should press by a Space that follows a canceled one in the same task (#1313)', async () => {
    const host = await mountButton();
    host.addEventListener('keydown', (event) => event.preventDefault(), {
      once: true,
    });

    // Dispatched events reach this case in each engine. Real keys reach it
    // when the main thread is busy, but no reading in WebKit showed that.
    for (const type of ['keydown', 'keyup', 'keydown']) {
      implementationOf(host).dispatchEvent(
        new KeyboardEvent(type, {
          key: ' ',
          bubbles: true,
          cancelable: true,
          composed: true,
        }),
      );
    }

    await settleAnimations(host);

    expect(targetOf(host)).toBe(1);
  });

  it.each(['[Space>]', '[Enter>]'])(
    'should not press mx-link-button by %s',
    async (key) => {
      const host = await mountButton(
        '<mx-link-button href="#press">Label</mx-link-button>',
      );
      // The activation of the link would leave the test's page.
      host.addEventListener('click', (event) => event.preventDefault());
      implementationOf(host).focus();
      await userEvent.keyboard(key);
      onTestFinished(async () => {
        await userEvent.keyboard(key.replace('[', '[/').replace('>', ''));
      });

      expect(pressesOf(host)).toEqual([]);
    },
  );

  it('should not press mx-button by Enter', async () => {
    const host = await mountButton();
    implementationOf(host).focus();
    await userEvent.keyboard('[Enter>]');
    onTestFinished(async () => {
      await userEvent.keyboard('[/Enter]');
    });

    expect(pressesOf(host)).toEqual([]);
  });
});

/** Dispatches a touch's pointer event of `type` on `target`. */
function touch(
  target: EventTarget,
  type: 'pointerdown' | 'pointerup' | 'pointercancel',
): void {
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      composed: true,
      isPrimary: true,
      pointerId: 7,
      pointerType: 'touch',
    }),
  );
}

describe('repo:RD-156 property 3: a touch', () => {
  it('should press at the ripple’s delay of a held touch, and end at its release', async () => {
    const host = await mountButton();
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    touch(implementationOf(host), 'pointerdown');
    vi.advanceTimersByTime(149);

    expect(targetOf(host)).toBeNull();

    vi.advanceTimersByTime(1);

    expect(targetOf(host)).toBe(1);

    touch(document, 'pointerup');

    expect(targetOf(host)).toBe(0);
  });

  it('should stay pressed at the release of another pointer', async () => {
    const host = await mountButton();
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    touch(implementationOf(host), 'pointerdown');
    vi.advanceTimersByTime(150);

    document.dispatchEvent(
      new PointerEvent('pointerup', { pointerId: 8, pointerType: 'touch' }),
    );
    const afterOther = targetOf(host);
    touch(document, 'pointerup');

    expect([afterOther, targetOf(host)]).toEqual([1, 0]);
  });

  it('should show no change of shape for a touch released before the delay', async () => {
    const host = await mountButton();
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    touch(implementationOf(host), 'pointerdown');
    vi.advanceTimersByTime(100);
    touch(document, 'pointerup');
    const corner = getComputedStyle(implementationOf(host)).borderRadius;

    expect(targetOf(host)).toBe(0);

    for (const ms of [0, 50, 150]) {
      const animation = pressesOf(host).at(-1)!;
      animation.pause();
      animation.currentTime = ms;

      expect(
        getComputedStyle(implementationOf(host)).getPropertyValue('--_press'),
      ).toBe('0');
      expect(getComputedStyle(implementationOf(host)).borderRadius).toBe(
        corner,
      );
    }
  });

  it('should end the press when the browser cancels the touch', async () => {
    const host = await mountButton();
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    touch(implementationOf(host), 'pointerdown');
    vi.advanceTimersByTime(150);
    touch(document, 'pointercancel');

    expect(targetOf(host)).toBe(0);
  });

  it('should not press for a touch that the browser cancels during the delay', async () => {
    const host = await mountButton();
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    touch(implementationOf(host), 'pointerdown');
    vi.advanceTimersByTime(100);
    touch(document, 'pointercancel');
    vi.advanceTimersByTime(100);

    expect(pressesOf(host)).toEqual([]);
  });
});

describe('repo:RD-156 property 3: disabled and disconnected', () => {
  it('should not press a disabled button by a pointer or Space', async () => {
    const host = await mountButton('<mx-button disabled>Label</mx-button>');
    await pointerPress(implementationOf(host));
    await commands.pointerRelease();
    // A disabled `<button>` takes no focus, so no key reaches it from the
    // keyboard. Its `keydown` is dispatched, to show that the press refuses
    // it too.
    implementationOf(host).dispatchEvent(
      new KeyboardEvent('keydown', { key: ' ', bubbles: true }),
    );

    expect(pressesOf(host)).toEqual([]);
  });

  it.each([
    [
      'its own attribute',
      '<mx-button>Label</mx-button>',
      (host: HTMLElement) => host.toggleAttribute('disabled', true),
    ],
    [
      'its group’s',
      '<mx-button-group><mx-button>Label</mx-button></mx-button-group>',
      (host: HTMLElement) =>
        host.parentElement!.toggleAttribute('disabled', true),
    ],
    [
      'a fieldset’s',
      '<fieldset><mx-button>Label</mx-button></fieldset>',
      (host: HTMLElement) =>
        host.parentElement!.toggleAttribute('disabled', true),
    ],
  ] as const)(
    'should end the press when %s disables the button',
    async (_, html, disable) => {
      await mountButton(html);
      const host = document.querySelector<HTMLElement>('mx-button')!;
      await pointerPress(implementationOf(host));

      expect(targetOf(host)).toBe(1);

      disable(host);
      await nextFrame();

      expect(targetOf(host)).toBe(0);
    },
  );

  it('should be at rest, with no running animation, when it connects again after a removal while pressed', async () => {
    const host = await mountButton();
    await pointerPress(implementationOf(host));
    host.remove();
    document.body.append(host);

    expect(
      getComputedStyle(implementationOf(host)).getPropertyValue('--_press'),
    ).toBe('0');
    expect(
      pressesOf(host).filter(({ playState }) => playState === 'running'),
    ).toEqual([]);
  });
});

/** The animations of the button's ripple. */
function rippleAnimationsOf(host: Element): Animation[] {
  const ripple = host.shadowRoot!.querySelector('.ripple')!;

  return ripple.getAnimations({ subtree: true });
}

describe(
  'repo:RD-156 property 3: forced colours',
  { tags: ['playwright'] },
  () => {
    it.each([false, true])(
      'should press, and the ripple draws only without forced colours, with forced colours %s',
      async (forced) => {
        await commands.emulateForcedColors(forced);
        const host = await mountButton();
        await pointerPress(implementationOf(host));

        expect(targetOf(host)).toBe(1);
        expect(rippleAnimationsOf(host).length > 0).toBe(!forced);
      },
    );
  },
);

describe('repo:RD-156 property 8: reduced motion', () => {
  it('should set the press at once, with no running animation', async () => {
    // As S1's R8: the stub answers the preference in every engine.
    const matchMedia = window.matchMedia.bind(window);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').media;
    vi.spyOn(window, 'matchMedia').mockImplementation((query) => {
      const list = matchMedia(query);

      return list.media === reduce
        ? (Object.create(list, { matches: { value: true } }) as MediaQueryList)
        : list;
    });
    const host = await mountButton();
    await pointerPress(implementationOf(host));

    expect(
      getComputedStyle(implementationOf(host)).getPropertyValue('--_press'),
    ).toBe('1');
    expect(
      pressesOf(host).filter(({ playState }) => playState === 'running'),
    ).toEqual([]);
  });
});

describe('#728: a press drawn at each frame', () => {
  // `repo:RD-168` properties 1 and 2. The press moves on the native element,
  // which has a box, so Firefox draws it at each frame, as the other engines
  // do. Nothing reads style between the frames.
  it.each([
    ['mx-button', '<mx-button>Label</mx-button>'],
    ['mx-link-button', '<mx-link-button href="#">Label</mx-link-button>'],
  ])(
    'should draw the press of %s in at least 20 of 40 frames',
    async (_, html) => {
      const host = await mountButton(html);
      // A slowed spring, about 4.6 s to settle.
      host.style.setProperty('--_press-stiffness', '4');
      host.style.setProperty('--_press-damping', '1');
      const meter = document.createElement('span');
      meter.style.cssText =
        'display: inline-block; block-size: 1px; inline-size: calc(var(--_press) * 100px)';
      host.append(meter);
      const [x, y] = centerOf(implementationOf(host));

      const [count] = await countDrawnSizes(
        [meter],
        async () => {
          await commands.pointerPress(x, y);
        },
        40,
      );

      expect(count).toBeGreaterThanOrEqual(20);
    },
  );
});

/** Copies of `owner`'s adopted sheets, made in `frame`'s window. */
function copySheets(
  owner: DocumentOrShadowRoot,
  frame: HTMLIFrameElement,
): CSSStyleSheet[] {
  const FrameSheet = (frame.contentWindow as
    | (Window & typeof globalThis)
    | null)!.CSSStyleSheet;

  return owner.adoptedStyleSheets.map((sheet) => {
    const copy = new FrameSheet();
    copy.replaceSync(
      [...sheet.cssRules].map(({ cssText }) => cssText).join(''),
    );

    return copy;
  });
}

describe('#751: a move into another document during a press', () => {
  // `repo:RD-164` property 9. The press releases its listeners from the
  // document that it added them to, though the move has adopted the button
  // into the iframe's document by the time its disconnection ends the press.
  it("should leave a press in the iframe's document held at a release of the same pointer at the first document", async () => {
    const host = await mountButton();
    const frame = document.createElement('iframe');
    frame.style.cssText = 'border: 0; inline-size: 300px; block-size: 200px';
    const loaded = new Promise((resolve) => {
      frame.addEventListener('load', resolve, { once: true });
    });
    document.body.append(frame);
    await loaded;
    const frameDocument = frame.contentDocument!;
    // The iframe's page has the theme that the button's styles read, as the
    // test's page does.
    frameDocument.head.append(
      ...[...document.querySelectorAll('style, link[rel="stylesheet"]')].map(
        (node) => frameDocument.importNode(node, true),
      ),
    );
    frameDocument.adoptedStyleSheets = copySheets(document, frame);

    const pressed = new Promise<number>((resolve) => {
      frameDocument.addEventListener(
        'pointerdown',
        ({ pointerId }) => {
          resolve(pointerId);
        },
        { capture: true, once: true },
      );
    });
    await pointerPress(implementationOf(host));
    const root = host.shadowRoot!;
    const sheets = copySheets(root, frame);
    frameDocument.body.append(host);
    // A sheet that the first document made doesn't style a root in another,
    // so the button's root takes copies made in the iframe.
    root.adoptedStyleSheets = sheets;
    await commands.pointerRelease();
    await nextFrame();

    const frameBox = frame.getBoundingClientRect();
    const [x, y] = centerOf(implementationOf(host));
    await commands.pointerPress(frameBox.left + x, frameBox.top + y);
    const pointerId = await pressed;
    const second = targetOf(host);
    document.dispatchEvent(
      new PointerEvent('pointerup', { pointerId, bubbles: true }),
    );
    const afterFirstDocument = targetOf(host);
    await commands.pointerRelease();
    const released = targetOf(host);
    // Removing the iframe doesn't disconnect the button, so the button leaves
    // the iframe's document first: its ripple's fade, which waits for the
    // ripple's minimum time, would start in a document without a window.
    host.remove();

    expect([second, afterFirstDocument, released]).toEqual([1, 1, 0]);
  });
});
