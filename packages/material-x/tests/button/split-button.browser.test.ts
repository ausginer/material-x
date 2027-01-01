import { afterEach, describe, expect, it, vi, type Mock } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import '../../src/button/button.ts';
import '../../src/button/icon-button.ts';
import '../../src/button/split-button.ts';
import '../../src/menu/menu-item.ts';
import '../../src/menu/menu.ts';
import '../../src/tooltip/tooltip.ts';
import {
  centreOf,
  nextFrame,
  nextPaint,
  pressFocuses,
  settleAnimations,
  srgb,
} from '../browser.ts';
import { SHIFT_TAB, TAB } from '../focus-indicator.ts';
import {
  addMenuListeners,
  ANCHOR_RULE,
  AWAY,
  cornerOf,
  frameAndTask,
  isOpen,
  lowerCornerOf,
  MENU,
  openAfterClicks,
  openAfterPresses,
  press,
  pressAndLeave,
  pressEnter,
} from '../menu/menu-opener.ts';
import type { AccessibilityNode } from '../support/accessibility-commands.node.ts';
import {
  type FrameWindow,
  openFrame,
  serializePrerendered,
} from '../support/frame-page.ts';
import {
  type Point,
  pressAcross,
  putInSummary,
  recordPresses,
} from '../support/press-across.ts';
import { appendSizesFixture } from './split-button-sizes.ts';

type Part = 'leading' | 'trailing';

const PARTS = ['leading', 'trailing'] as const;

function createSplitButton(
  attributes: Readonly<Record<string, string>> = {},
): HTMLElementTagNameMap['mx-split-button'] {
  const splitButton = document.createElement('mx-split-button');
  splitButton.id = 'split';
  splitButton.textContent = 'Save';

  for (const [name, value] of Object.entries(attributes)) {
    splitButton.setAttribute(name, value);
  }

  document.body.append(splitButton);
  return splitButton;
}

function getMember(splitButton: HTMLElement, part: Part): HTMLElement {
  return splitButton.shadowRoot!.querySelector<HTMLElement>(
    `[part="${part}"]`,
  )!;
}

function getNativeButton(
  splitButton: HTMLElement,
  part: Part,
): HTMLButtonElement {
  return getMember(
    splitButton,
    part,
  ).shadowRoot!.querySelector<HTMLButtonElement>('.host')!;
}

function getTrailingButton(splitButton: HTMLElement): HTMLButtonElement {
  return getNativeButton(splitButton, 'trailing');
}

/** A real click at the viewport point. */
async function clickAt(x: number, y: number): Promise<void> {
  await commands.pointerPress(x, y);
  await commands.pointerRelease();
}

/** A real click at the centre of a part's native button. */
async function clickPart(splitButton: HTMLElement, part: Part): Promise<void> {
  const { left, top, width, height } = getNativeButton(
    splitButton,
    part,
  ).getBoundingClientRect();

  await clickAt(left + width / 2, top + height / 2);
}

describe('mx-split-button events', () => {
  it('should expose a secondary action without exposing its internal click', () => {
    const splitButton = createSplitButton();
    const click: Mock<EventListener> = vi.fn();
    const secondaryAction = vi.fn<(event: Event) => void>();

    splitButton.addEventListener('click', click);
    splitButton.addEventListener('secondaryaction', secondaryAction);

    getTrailingButton(splitButton).click();

    expect(click).not.toHaveBeenCalled();
    expect(secondaryAction).toHaveBeenCalledOnce();
  });

  it('should emit a bubbling composed non-cancelable secondary action', () => {
    const splitButton = createSplitButton();
    const events: Event[] = [];

    splitButton.addEventListener('secondaryaction', (event) => {
      events.push(event);
    });

    getTrailingButton(splitButton).click();

    expect(events).toHaveLength(1);
    expect(events[0]).toEqual(
      expect.objectContaining({
        bubbles: true,
        cancelable: false,
        composed: true,
        target: splitButton,
      }),
    );
  });
});

describe('mx-split-button press across its parts', () => {
  type Place = Part | 'gap' | 'side';

  const EVENT_TYPES = ['click', 'secondaryaction'] as const;

  async function createInParent(
    content = 'Save',
  ): Promise<HTMLElementTagNameMap['mx-split-button']> {
    const splitButton = createSplitButton({ secondarylabel: 'More' });
    splitButton.innerHTML = content;
    const parent = document.createElement('div');
    document.body.append(parent);
    parent.append(splitButton);
    await nextFrame();

    return splitButton;
  }

  /** `gap` is between the two buttons, and `side` beside the trailing one. */
  function pointAt(splitButton: HTMLElement, place: Place): Point {
    const [lead, tail] = PARTS.map((part) =>
      getNativeButton(splitButton, part).getBoundingClientRect(),
    ) as [DOMRect, DOMRect];
    const x = {
      leading: lead.left + lead.width / 2,
      trailing: tail.left + tail.width / 2,
      gap: (lead.right + tail.left) / 2,
      side: tail.right + 20,
    }[place];

    return [x, lead.top + lead.height / 2];
  }

  async function slide(splitButton: HTMLElement, from: Place, to: Place) {
    await pressAcross(pointAt(splitButton, from), pointAt(splitButton, to));
  }

  const ACROSS = [
    ['leading', 'trailing'],
    ['trailing', 'leading'],
    ['leading', 'gap'],
    ['trailing', 'gap'],
    ['leading', 'side'],
    ['trailing', 'side'],
    ['gap', 'leading'],
    ['side', 'trailing'],
  ] as const;

  it.each(ACROSS)(
    'should fire nothing on the split button for a press from %s to %s',
    async (from, to) => {
      const splitButton = await createInParent();
      const log = recordPresses(splitButton, EVENT_TYPES);

      await slide(splitButton, from, to);

      expect(log.host).toEqual([]);
    },
  );

  it.each(ACROSS)(
    "should fire one click on the split button's parent for a press from %s to %s",
    async (from, to) => {
      const splitButton = await createInParent();
      const log = recordPresses(splitButton, EVENT_TYPES);

      await slide(splitButton, from, to);

      expect(log.above).toEqual([splitButton.parentElement]);
    },
  );

  it.each([
    ['gap', 'gap'],
    ['gap', 'side'],
  ] as const)(
    'should fire one click on the split button for a press from %s to %s',
    async (from, to) => {
      const splitButton = await createInParent();
      const log = recordPresses(splitButton, EVENT_TYPES);

      await slide(splitButton, from, to);

      expect(log).toEqual({ host: ['click'], above: [splitButton] });
    },
  );

  it("should fire one click on the split button for a press between two of the page's elements in the leading button", async () => {
    const splitButton = await createInParent('<i>Save</i> <b>all</b>');
    const [first, second] = splitButton.children;
    const log = recordPresses(splitButton, EVENT_TYPES);

    await pressAcross(centreOf(first!), centreOf(second!));

    expect(log.host).toEqual(['click']);
  });

  it('should fire the event of each button at a press on it after a press across them', async () => {
    const splitButton = await createInParent();
    await slide(splitButton, 'trailing', 'leading');
    const log = recordPresses(splitButton, EVENT_TYPES);

    await slide(splitButton, 'leading', 'leading');
    await slide(splitButton, 'trailing', 'trailing');

    expect(log.host).toEqual(['click', 'secondaryaction']);
  });

  it('should fire nothing on the split button when the right button is pressed during a press from trailing to leading and released after it', async () => {
    const splitButton = await createInParent();
    const log = recordPresses(splitButton, EVENT_TYPES);
    const leading = pointAt(splitButton, 'leading');

    await commands.pointerPress(...pointAt(splitButton, 'trailing'));
    await commands.pointerPress(...leading, 'right');
    await commands.pointerRelease();
    await commands.pointerRelease('right');
    await nextFrame();

    expect(log.host).toEqual([]);
  });

  it.each([
    ['open', 'the page lets the click be', false],
    ['keep closed', 'a capture listener above cancels the clicks', true],
  ] as const)(
    'should %s the details whose summary holds the split button when %s',
    async (_, __, isCancelled) => {
      const splitButton = await createInParent();
      const details = await putInSummary(splitButton, isCancelled);

      await slide(splitButton, 'trailing', 'leading');

      expect(details.open).toBe(!isCancelled);
    },
  );

  it.each([
    ['leading', 'trailing'],
    ['trailing', 'leading'],
  ] as const)(
    'should leave the focus on %s after a press from it to %s',
    async (from, to) => {
      const splitButton = await createInParent();

      await slide(splitButton, from, to);

      expect(splitButton.shadowRoot!.activeElement).toBe(
        getMember(splitButton, from),
      );
    },
  );

  it.each([
    ['leading', 'trailing'],
    ['trailing', 'leading'],
  ] as const)(
    'should end the ripple of %s after a press from it to %s',
    async (from, to) => {
      const splitButton = await createInParent();
      const ripple = getMember(splitButton, from).shadowRoot!.querySelector(
        '.ripple',
      )!;
      const animations = () => ripple.getAnimations({ subtree: true }).length;

      await commands.pointerPress(...pointAt(splitButton, from));
      const pressed = animations();
      await commands.pointerMove(...pointAt(splitButton, to), 4);
      await commands.pointerRelease();

      expect(pressed).toBeGreaterThan(0);
      await expect.poll(animations, { timeout: 2000 }).toBe(0);
    },
  );
});

describe('mx-split-button secondarylabel', () => {
  it('should name the trailing button', async () => {
    const splitButton = createSplitButton({ secondarylabel: 'More' });
    await nextFrame();

    expect(getTrailingButton(splitButton).getAttribute('aria-label')).toBe(
      'More',
    );
  });

  it('should name the trailing button after it is set as a property', async () => {
    const splitButton = createSplitButton();
    splitButton.secondarylabel = 'More';
    await nextFrame();

    expect(getTrailingButton(splitButton).getAttribute('aria-label')).toBe(
      'More',
    );
  });

  it('should rename the trailing button when it changes', async () => {
    const splitButton = createSplitButton({ secondarylabel: 'More' });
    await nextFrame();
    splitButton.setAttribute('secondarylabel', 'Other');
    await nextFrame();

    expect(getTrailingButton(splitButton).getAttribute('aria-label')).toBe(
      'Other',
    );
  });

  it('should leave the trailing button without a name when it is removed', async () => {
    const splitButton = createSplitButton({ secondarylabel: 'More' });
    await nextFrame();
    const button = getTrailingButton(splitButton);
    const before = button.getAttribute('aria-label');
    splitButton.secondarylabel = null;
    await nextFrame();

    expect([before, button.getAttribute('aria-label')]).toEqual(['More', null]);
  });

  it('should name neither the leading button nor the host', async () => {
    const splitButton = createSplitButton({ secondarylabel: 'More' });
    await nextFrame();

    expect(
      [getNativeButton(splitButton, 'leading'), splitButton].map((element) =>
        element.hasAttribute('aria-label'),
      ),
    ).toEqual([false, false]);
  });

  it('should leave a host aria-label on neither button', async () => {
    const splitButton = createSplitButton({ 'aria-label': 'Host' });
    await nextFrame();

    expect(
      PARTS.map((part) =>
        getNativeButton(splitButton, part).hasAttribute('aria-label'),
      ),
    ).toEqual([false, false]);
  });
});

describe('mx-split-button open', () => {
  it('should be collapsed on the trailing button from the first render', async () => {
    const splitButton = createSplitButton();
    await nextFrame();

    expect(getTrailingButton(splitButton).getAttribute('aria-expanded')).toBe(
      'false',
    );
  });

  it('should be expanded on the trailing button from the first render', async () => {
    const splitButton = createSplitButton({ open: '' });
    await nextFrame();

    expect(getTrailingButton(splitButton).getAttribute('aria-expanded')).toBe(
      'true',
    );
  });

  it('should be on the trailing button after each change', async () => {
    const splitButton = createSplitButton();
    const readings: Array<string | null> = [];

    for (const open of [true, false, true]) {
      splitButton.open = open;
      // oxlint-disable-next-line no-await-in-loop -- one change per step
      await nextFrame();
      readings.push(
        getTrailingButton(splitButton).getAttribute('aria-expanded'),
      );
    }

    expect(readings).toEqual(['true', 'false', 'true']);
  });

  it('should be on neither the leading button nor the host', async () => {
    const splitButton = createSplitButton({ open: '' });
    await nextFrame();

    expect(
      [getNativeButton(splitButton, 'leading'), splitButton].map((element) =>
        element.hasAttribute('aria-expanded'),
      ),
    ).toEqual([false, false]);
  });
});

describe('mx-split-button chevron', () => {
  function readChevronTransform(splitButton: HTMLElement): string {
    return getComputedStyle(
      getMember(splitButton, 'trailing').querySelector('mx-icon')!,
    ).transform;
  }

  it('should turn the chevron 180° while open', async () => {
    const splitButton = createSplitButton({ open: '' });
    await nextFrame();
    await settleAnimations(splitButton);

    expect(readChevronTransform(splitButton)).toBe(
      'matrix(-1, 0, 0, -1, 0, 0)',
    );
  });

  it('should turn the chevron back when it closes', async () => {
    const splitButton = createSplitButton({ open: '' });
    await nextFrame();
    splitButton.open = false;
    await nextFrame();
    await settleAnimations(splitButton);

    expect(readChevronTransform(splitButton)).toBe('none');
  });
});

describe('mx-split-button settled sizes fixture', () => {
  function shadowRoots(node: Node): ShadowRoot[] {
    const children = [...node.childNodes].flatMap(shadowRoots);
    const root = node instanceof Element ? node.shadowRoot : null;

    return root ? [root, ...shadowRoots(root), ...children] : children;
  }

  function describeAnimation(animation: Animation): string {
    const target = (animation.effect as KeyframeEffect).target!;
    const { host } = target.getRootNode() as ShadowRoot;
    const name =
      animation instanceof CSSTransition
        ? animation.transitionProperty
        : animation instanceof CSSAnimation
          ? animation.animationName
          : animation.id;

    return `${host.localName} .${target.className} ${name}`;
  }

  // The visual row's fixture, settled as that row settles it. The connected
  // button group in each split button gives its end members their outer
  // corners a microtask after the fixture connects, and those members' corner
  // transitions are in their own shadow roots. A style read while the fixture
  // is built starts them before the settling.
  it.each([
    ['as the visual row builds it', false],
    ['after a style read while it is built', true],
  ])(
    'should run no finite animation in any shadow tree a frame after settling the fixture %s',
    async (_, read) => {
      const { fixture, splits } = appendSizesFixture();

      if (read) {
        getComputedStyle(splits[0]!).getPropertyValue('color');
      }

      await Promise.all(splits.map(settleAnimations));
      await nextFrame();

      const running = shadowRoots(fixture)
        .flatMap((root) => root.getAnimations())
        .filter(
          (animation) =>
            animation.playState !== 'finished' &&
            animation.effect?.getComputedTiming().iterations !== Infinity,
        )
        .map(describeAnimation);

      expect(running).toEqual([]);
    },
  );
});

/** The `button` nodes of `node`'s subtree, itself included. */
function collectButtons(node: AccessibilityNode): AccessibilityNode[] {
  return [
    ...(node.role === 'button' ? [node] : []),
    ...node.children.flatMap(collectButtons),
  ];
}

// Only Chromium exposes its accessibility tree to the test.
describe.runIf(server.browser === 'chromium')(
  'mx-split-button accessibility tree',
  () => {
    async function readButtons(
      attributes: Readonly<Record<string, string>>,
    ): Promise<ReadonlyArray<Readonly<{ name: string; expanded: unknown }>>> {
      createSplitButton(attributes);
      await nextFrame();

      return collectButtons(
        await commands.readAccessibilityTree('#split', true),
      ).map(({ name, properties }) => ({
        name,
        expanded: properties['expanded'],
      }));
    }

    it('should expose the label as the trailing button name', async () => {
      expect(await readButtons({ secondarylabel: 'More' })).toEqual([
        { name: 'Save', expanded: undefined },
        { name: 'More', expanded: false },
      ]);
    });

    it('should expose the trailing button as expanded with open', async () => {
      expect(await readButtons({ secondarylabel: 'More', open: '' })).toEqual([
        { name: 'Save', expanded: undefined },
        { name: 'More', expanded: true },
      ]);
    });

    it('should expose no name of the trailing button without a label', async () => {
      expect(await readButtons({})).toEqual([
        { name: 'Save', expanded: undefined },
        { name: '', expanded: false },
      ]);
    });

    it('should expose no text of the icon', async () => {
      createSplitButton({ secondarylabel: 'More' });
      await nextFrame();
      const tree = await commands.readAccessibilityTree('#split', true);

      expect(JSON.stringify(tree)).not.toContain('keyboard_arrow_down');
    });
  },
);

describe('mx-split-button description', () => {
  /** A description of the page's, or a tooltip's around the split button. */
  const SOURCES = [
    [
      "a page's aria-describedby",
      '<p id="text">Text</p><mx-split-button id="split" aria-describedby="text" secondarylabel="More">Save</mx-split-button>',
    ],
    [
      'an mx-tooltip',
      '<mx-tooltip><mx-split-button id="split" secondarylabel="More">Save</mx-split-button><span slot="supporting-text" id="text">Text</span></mx-tooltip>',
    ],
  ] as const;

  async function render(html: string): Promise<HTMLElement> {
    document.body.innerHTML = html;
    await nextPaint();

    return document.querySelector<HTMLElement>('#split')!;
  }

  it.each(SOURCES)(
    "should give the text of %s to the leading native button's ariaDescribedByElements alone",
    async (_, html) => {
      const splitButton = await render(html);

      expect([
        getNativeButton(splitButton, 'leading').ariaDescribedByElements,
        getNativeButton(splitButton, 'trailing').ariaDescribedByElements,
      ]).toEqual([[document.querySelector('#text')], null]);
    },
  );

  it('should take the description from the leading button when the host loses it', async () => {
    const splitButton = await render(SOURCES[0][1]);
    splitButton.removeAttribute('aria-describedby');
    await nextPaint();

    expect(
      getNativeButton(splitButton, 'leading').hasAttribute('aria-describedby'),
    ).toBe(false);
  });

  // The tree is read through CDP, which Playwright opens only in Chromium.
  it.runIf(server.browser === 'chromium').each(SOURCES)(
    "should describe the leading button alone by the text of %s in Chromium's tree",
    async (_, html) => {
      await render(html);

      expect(
        collectButtons(
          await commands.readAccessibilityTree('#split', true),
        ).map(({ name, description }) => [name, description]),
      ).toEqual([
        ['Save', 'Text'],
        ['More', ''],
      ]);
    },
  );
});

describe("mx-split-button group's attributes", () => {
  async function lookOf(member: HTMLElement) {
    await settleAnimations(member);
    const { backgroundColor, borderStartStartRadius, height } =
      getComputedStyle(member.shadowRoot!.querySelector('.host')!);

    return {
      background: srgb(backgroundColor),
      corner: borderStartStartRadius,
      height,
    };
  }

  it.each([
    ['color', 'tonal'],
    ['size', 'large'],
    ['shape', 'square'],
  ])(
    "should give the leading button a button's look with the same %s",
    async (name, value) => {
      const splitButton = createSplitButton({ [name]: value });
      const button = document.createElement('mx-button');
      button.textContent = splitButton.textContent;
      button.setAttribute(name, value);
      document.body.append(button);
      await nextFrame();

      expect(await lookOf(getMember(splitButton, 'leading'))).toEqual(
        await lookOf(button),
      );
    },
  );
});

describe('mx-split-button disabled', () => {
  type SplitButton = ReturnType<typeof createSplitButton>;

  type Way = Readonly<{ when: string; create: () => Promise<SplitButton> }>;

  async function setLater(
    attributes: Readonly<Record<string, string>>,
    change: (splitButton: SplitButton) => void,
  ): Promise<SplitButton> {
    const splitButton = createSplitButton(attributes);
    await nextFrame();
    change(splitButton);
    return splitButton;
  }

  const DISABLED: readonly Way[] = [
    {
      when: 'as an initial attribute',
      create: async () => await setLater({ disabled: '' }, () => {}),
    },
    {
      when: 'as an attribute set later',
      create: async () =>
        await setLater({}, (button) => button.setAttribute('disabled', '')),
    },
    {
      when: 'as a property',
      create: async () =>
        await setLater({}, (button) => {
          button.disabled = true;
        }),
    },
  ];

  const ENABLED: readonly Way[] = [
    {
      when: 'removed as an attribute',
      create: async () =>
        await setLater({ disabled: '' }, (button) =>
          button.removeAttribute('disabled'),
        ),
    },
    {
      when: 'removed as a property',
      create: async () =>
        await setLater({ disabled: '' }, (button) => {
          button.disabled = false;
        }),
    },
  ];

  async function create(way: Way): Promise<SplitButton> {
    const splitButton = await way.create();
    await nextFrame();
    return splitButton;
  }

  /** The names of the events that reach `target` from now on. */
  function recordEvents(target: EventTarget): readonly string[] {
    const events: string[] = [];

    for (const type of ['click', 'secondaryaction']) {
      target.addEventListener(type, () => {
        events.push(type);
      });
    }

    return events;
  }

  async function pressKeysOnPart(splitButton: HTMLElement, part: Part) {
    getNativeButton(splitButton, part).focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
  }

  function focusedPart(splitButton: HTMLElement): string | null {
    return splitButton.shadowRoot!.activeElement?.getAttribute('part') ?? null;
  }

  /** The parts that `count` presses of Tab focus, from before the element. */
  async function tabStops(
    splitButton: HTMLElement,
    count: number,
  ): Promise<ReadonlyArray<string | null>> {
    const before = document.createElement('button');
    splitButton.before(before);
    before.focus();
    const stops: Array<string | null> = [];

    for (let i = 0; i < count; i += 1) {
      // oxlint-disable-next-line no-await-in-loop -- one key press per step
      await userEvent.keyboard(TAB);
      stops.push(focusedPart(splitButton));
    }

    return stops;
  }

  async function colorsOf(member: HTMLElement) {
    await settleAnimations(member);
    const { backgroundColor, color } = getComputedStyle(
      member.shadowRoot!.querySelector('.host')!,
    );

    return { background: srgb(backgroundColor), color: srgb(color) };
  }

  /** The colors of the button that a part is, on its own in the page. */
  async function expectedColors(part: Part, isDisabled: boolean) {
    const button = document.createElement(
      part === 'leading' ? 'mx-button' : 'mx-icon-button',
    );
    button.disabled = isDisabled;
    document.body.append(button);
    await nextFrame();

    return await colorsOf(button);
  }

  describe.each(DISABLED)('$when', (way) => {
    it('should disable both native buttons', async () => {
      const splitButton = await create(way);

      expect(
        PARTS.map((part) => getNativeButton(splitButton, part).disabled),
      ).toEqual([true, true]);
    });

    it('should leave no tab stop', async () => {
      const splitButton = await create(way);

      expect(await tabStops(splitButton, 1)).toEqual([null]);
    });

    // A disabled form-associated host stops a click from user input before
    // the click reaches the host: a pointer's click in Chromium, Firefox and
    // WebKit, and a key's click in Firefox and WebKit. So the host's events
    // alone don't show whether the part's native button is disabled. These
    // rows also observe the native button, which is first in the click's
    // path (#393).
    it.each(PARTS)(
      'should fire no event for a click on the %s button',
      async (part) => {
        const splitButton = await create(way);
        const events = {
          host: recordEvents(splitButton),
          nativeButton: recordEvents(getNativeButton(splitButton, part)),
        };
        await clickPart(splitButton, part);

        expect(events).toEqual({ host: [], nativeButton: [] });
      },
    );

    it.each(PARTS)(
      'should fire no event for a key on the %s button',
      async (part) => {
        const splitButton = await create(way);
        const events = {
          host: recordEvents(splitButton),
          nativeButton: recordEvents(getNativeButton(splitButton, part)),
        };
        await pressKeysOnPart(splitButton, part);

        expect(events).toEqual({ host: [], nativeButton: [] });
      },
    );

    it.each(PARTS)('should draw the %s button as disabled', async (part) => {
      const splitButton = await create(way);

      expect(await colorsOf(getMember(splitButton, part))).toEqual(
        await expectedColors(part, true),
      );
    });
  });

  describe.each(ENABLED)('$when', (way) => {
    it('should enable both native buttons', async () => {
      const splitButton = await create(way);

      expect(
        PARTS.map((part) => getNativeButton(splitButton, part).disabled),
      ).toEqual([false, false]);
    });

    it('should leave both buttons as tab stops', async () => {
      const splitButton = await create(way);

      expect(await tabStops(splitButton, 2)).toEqual(PARTS);
    });

    it.each([
      ['leading', ['click']],
      ['trailing', ['secondaryaction']],
    ] as const)(
      'should fire the event of a click on the %s button',
      async (part, expected) => {
        const splitButton = await create(way);
        const events = recordEvents(splitButton);
        await clickPart(splitButton, part);

        expect(events).toEqual(expected);
      },
    );

    it.each([
      ['leading', ['click', 'click']],
      ['trailing', ['secondaryaction', 'secondaryaction']],
    ] as const)(
      'should fire the events of two keys on the %s button',
      async (part, expected) => {
        const splitButton = await create(way);
        const events = recordEvents(splitButton);
        await pressKeysOnPart(splitButton, part);

        expect(events).toEqual(expected);
      },
    );

    it.each(PARTS)('should draw the %s button as enabled', async (part) => {
      const splitButton = await create(way);

      expect(await colorsOf(getMember(splitButton, part))).toEqual(
        await expectedColors(part, false),
      );
    });
  });
});

describe('mx-split-button menu', () => {
  // The page's rule and listeners of the split button page's section "Opening
  // a menu" (#774): the host has no box, so the anchor is its part `impl`.
  async function createWithMenu() {
    document.body.innerHTML = `${ANCHOR_RULE}
      <div style="${AWAY}">
        <mx-split-button id="opener" secondarylabel="More">Save</mx-split-button>
      </div>
      ${MENU}`;
    const splitButton =
      document.querySelector<HTMLElementTagNameMap['mx-split-button']>(
        '#opener',
      )!;
    const menu = document.querySelector<HTMLElement>('#menu')!;
    addMenuListeners(splitButton, menu, 'secondaryaction');
    menu.addEventListener('toggle', (event) => {
      splitButton.open = event.newState === 'open';
    });
    await nextFrame();

    return { splitButton, menu, trailing: getTrailingButton(splitButton) };
  }

  it('should open nothing at a press on the leading button', async () => {
    const { splitButton, menu } = await createWithMenu();

    await press(getNativeButton(splitButton, 'leading'));

    expect(isOpen(menu)).toBe(false);
  });

  it("should open at a press on the trailing button, at the lower edge of the split button's part impl and its inline start", async () => {
    const { splitButton, menu, trailing } = await createWithMenu();

    await press(trailing);

    expect({ open: isOpen(menu), ...cornerOf(menu) }).toEqual({
      open: true,
      ...lowerCornerOf(
        splitButton.shadowRoot!.querySelector('[part~="impl"]')!,
      ),
    });
  });

  it('should close at a second press on the trailing button, and open at a third', async () => {
    const { menu, trailing } = await createWithMenu();

    expect(await openAfterPresses(trailing, menu, 3)).toEqual([
      true,
      false,
      true,
    ]);
  });

  it('should open at Enter after a press that begins on the trailing button with the menu open and ends away from it', async () => {
    const { menu, trailing } = await createWithMenu();

    await press(trailing);
    const before = isOpen(menu);
    await pressAndLeave(trailing);
    const after = isOpen(menu);
    trailing.focus();
    await userEvent.keyboard('{Enter}');
    await nextFrame();

    expect({ before, after, atEnter: isOpen(menu) }).toEqual({
      before: true,
      after: false,
      atEnter: true,
    });
  });

  it('should open at a click() on the trailing button after a second press, and close at the next click()', async () => {
    const { menu, trailing } = await createWithMenu();

    const presses = await openAfterPresses(trailing, menu, 2);
    const clicks = await openAfterClicks(trailing, menu, 2);

    expect({ presses, clicks }).toEqual({
      presses: [true, false],
      clicks: [true, false],
    });
  });

  it('should expand the trailing button while the menu is open, and collapse it after a second press', async () => {
    const { trailing } = await createWithMenu();
    const expanded = [trailing.getAttribute('aria-expanded')];

    await press(trailing);
    expanded.push(trailing.getAttribute('aria-expanded'));
    await press(trailing);
    expanded.push(trailing.getAttribute('aria-expanded'));

    expect(expanded).toEqual(['false', 'true', 'false']);
  });

  it('should collapse the trailing button and focus it at Escape', async () => {
    const { trailing } = await createWithMenu();

    await pressEnter(trailing);
    const expanded = [trailing.getAttribute('aria-expanded')];
    await userEvent.keyboard('{Escape}');
    await frameAndTask();
    expanded.push(trailing.getAttribute('aria-expanded'));

    expect({ expanded, focused: trailing.matches(':focus') }).toEqual({
      expanded: ['true', 'false'],
      focused: true,
    });
  });

  it('should focus the trailing button at Escape after a press, where a press focuses a native button', async () => {
    const isFocused = await pressFocuses('<button>Native</button>');
    const { menu, trailing } = await createWithMenu();

    await press(trailing);
    const whileOpen = {
      open: isOpen(menu),
      focused: trailing.matches(':focus'),
    };
    await userEvent.keyboard('{Escape}');
    await frameAndTask();

    expect({
      whileOpen,
      open: isOpen(menu),
      focused: trailing.matches(':focus'),
    }).toEqual({
      whileOpen: { open: true, focused: false },
      open: false,
      focused: isFocused,
    });
  });
});

describe('mx-split-button focus', () => {
  /** A split button between two page buttons, the first of which has focus. */
  async function createBetween(): Promise<
    HTMLElementTagNameMap['mx-split-button']
  > {
    const splitButton = createSplitButton({ secondarylabel: 'More' });
    const before = document.createElement('button');
    before.id = 'before';
    splitButton.before(before);
    const after = document.createElement('button');
    after.id = 'after';
    splitButton.after(after);
    await nextFrame();
    before.focus();

    return splitButton;
  }

  /** The part that has focus, or the `id` of the page's focused element. */
  function focused(splitButton: HTMLElement): string | null {
    return (
      splitButton.shadowRoot!.activeElement?.getAttribute('part') ??
      document.activeElement!.id
    );
  }

  /** What has focus after each of three presses of `key`. */
  async function stops(
    splitButton: HTMLElement,
    key: string,
  ): Promise<ReadonlyArray<string | null>> {
    const order: Array<string | null> = [];

    for (let i = 0; i < 3; i += 1) {
      // oxlint-disable-next-line no-await-in-loop -- one key press per step
      await userEvent.keyboard(key);
      order.push(focused(splitButton));
    }

    return order;
  }

  it('should focus the native button of the leading part on focus()', async () => {
    const splitButton = await createBetween();
    splitButton.focus();

    expect([
      focused(splitButton),
      getNativeButton(splitButton, 'leading').matches(':focus'),
    ]).toEqual(['leading', true]);
  });

  it('should take Tab to the leading part, the trailing part and the page', async () => {
    const splitButton = await createBetween();

    expect(await stops(splitButton, TAB)).toEqual([
      'leading',
      'trailing',
      'after',
    ]);
  });

  it('should take Shift+Tab to the trailing part, the leading part and the page', async () => {
    const splitButton = await createBetween();
    document.querySelector<HTMLElement>('#after')!.focus();

    expect(await stops(splitButton, SHIFT_TAB)).toEqual([
      'trailing',
      'leading',
      'before',
    ]);
  });

  /** A point between the two parts and one beside them. */
  function emptyPoints(
    splitButton: HTMLElement,
  ): ReadonlyArray<readonly [x: number, y: number]> {
    const lead = getNativeButton(
      splitButton,
      'leading',
    ).getBoundingClientRect();
    const tail = getNativeButton(
      splitButton,
      'trailing',
    ).getBoundingClientRect();
    const y = lead.top + lead.height / 2;

    return [
      [(lead.right + tail.left) / 2, y],
      [tail.right + 20, y],
    ];
  }

  it('should focus nothing on a click between the parts or beside them', async () => {
    const splitButton = await createBetween();
    const focusedAfter = [];

    for (const [x, y] of emptyPoints(splitButton)) {
      document.querySelector<HTMLElement>('#before')!.focus();
      // oxlint-disable-next-line no-await-in-loop -- one click per place
      await clickAt(x, y);
      focusedAfter.push(document.activeElement!.localName);
    }

    expect(focusedAfter).toEqual(['body', 'body']);
  });

  it('should get the click between the parts and the one beside them', async () => {
    const splitButton = await createBetween();
    let clicks = 0;
    splitButton.addEventListener('click', () => {
      clicks += 1;
    });
    const counts: number[] = [];

    for (const [x, y] of emptyPoints(splitButton)) {
      // oxlint-disable-next-line no-await-in-loop -- one click per place
      await clickAt(x, y);
      counts.push(clicks);
    }

    expect(counts).toEqual([1, 2]);
  });

  it.each(PARTS)('should focus the %s part on a click on it', async (part) => {
    const splitButton = await createBetween();
    await clickPart(splitButton, part);

    expect(focused(splitButton)).toBe(part);
  });

  describe.each([
    ['it', (splitButton: HTMLElement) => splitButton],
    ['an ancestor', () => document.body],
  ] as const)("with the page's pointer-events: none on %s", (_, target) => {
    afterEach(() => {
      document.body.removeAttribute('style');
    });

    it.each(PARTS)(
      'should fire nothing and focus nothing on a press on the %s part',
      async (part) => {
        const splitButton = await createBetween();
        target(splitButton).style.pointerEvents = 'none';
        const events: string[] = [];

        for (const type of ['pointerdown', 'click', 'secondaryaction']) {
          splitButton.addEventListener(type, () => {
            events.push(type);
          });
        }

        await clickPart(splitButton, part);

        expect([events, document.activeElement]).toEqual([[], document.body]);
      },
    );
  });
});

describe('mx-split-button prerendered', () => {
  const MODULE = new URL('../../src/button/split-button.ts', import.meta.url)
    .href;

  /**
   * A prerendered split button in a page that holds its definitions, with the
   * focus on `part` by Tab, and the events of its buttons.
   */
  async function focusPrerendered(part: Part) {
    const { frame } = await openFrame({
      markup: serializePrerendered('mx-split-button'),
      modules: [MODULE],
      isHeld: true,
    });
    const page = frame.contentDocument!;
    const splitButton = page.querySelector('mx-split-button')!;
    const events: string[] = [];

    for (const type of ['click', 'secondaryaction']) {
      splitButton.addEventListener(type, () => {
        events.push(type);
      });
    }

    page.querySelector<HTMLInputElement>('[name=native]')!.focus();

    for (let index = 0; index <= PARTS.indexOf(part); index++) {
      // oxlint-disable-next-line no-await-in-loop -- one key at a time
      await userEvent.keyboard(TAB);
    }

    expect(focusedPart(splitButton)).toBe(part);

    return {
      splitButton,
      events,
      release: (frame.contentWindow as FrameWindow).release,
    };
  }

  /** The part whose native button has the focus. */
  function focusedPart(splitButton: HTMLElement): string | null | undefined {
    const member = splitButton.shadowRoot!.activeElement;

    return member?.shadowRoot?.activeElement?.localName === 'button'
      ? member.getAttribute('part')
      : undefined;
  }

  it.each(PARTS)(
    'should keep the focus on the %s button through the upgrade',
    async (part) => {
      const { splitButton, release } = await focusPrerendered(part);
      release();
      await nextFrame();

      expect(focusedPart(splitButton)).toBe(part);
    },
  );

  it.each([
    ['leading', 'click'],
    ['trailing', 'secondaryaction'],
  ] as const)(
    'should press the %s button at Enter after the upgrade when it had the focus before it',
    async (part, event) => {
      const { events, release } = await focusPrerendered(part);
      release();
      await nextFrame();
      await userEvent.keyboard('{Enter}');

      expect(events).toEqual([event]);
    },
  );
});
