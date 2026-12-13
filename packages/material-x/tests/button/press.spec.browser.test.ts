/**
 * `repo:RD-156`: a button's press moves its corners and, in a standard group,
 * the members' inline padding on the fast spatial spring. The rows control
 * time by pausing the press value's animation and setting its `currentTime`,
 * and never wait on the clock.
 *
 * The oracle is the closed form of `RD-106` point 1, written here with the
 * spring's stiffness and damping, and the Material tokens of the corners and
 * spaces. Its bound is S1's, a thousandth of the amplitude
 * (`.plan/spring-motion-1/checks/spring-readings.txt`).
 */
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { afterEach, describe, expect, it } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import '../../src/button-group/button-group.ts';
import '../../src/button-group/connected-button-group.ts';
import '../../src/button/button.ts';
import '../../src/button/icon-button.ts';
import '../../src/button/link-button.ts';
import '../../src/button/link-icon-button.ts';
import '../../src/button/split-button.ts';
import '../../src/button/switch-button.ts';
import '../../src/button/switch-icon-button.ts';
import { nextFrame, pixels, settleAnimations } from '../browser.ts';

const STIFFNESS = 800;
const DAMPING = 0.6;
/** S1's bound: a thousandth of the amplitude. */
const BOUND = 0.001;
/** What a corner or a width may lose to layout and serialization. */
const PIXEL = 0.5;

const SIZES = ['xsmall', 'small', 'medium', 'large', 'xlarge'] as const;
type Size = (typeof SIZES)[number];

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
  document.body.replaceChildren();
});

/**
 * The press value at `ms` after a change from `from` at `velocity` per second
 * toward `to`, on the spring.
 */
function oracle(from: number, velocity: number, to: number, ms: number) {
  const t = ms / 1000;
  const w = Math.sqrt(STIFFNESS);
  const wd = w * Math.sqrt(1 - DAMPING * DAMPING);
  const x0 = from - to;
  const b = (velocity + DAMPING * w * x0) / wd;

  return (
    to +
    Math.exp(-DAMPING * w * t) * (x0 * Math.cos(wd * t) + b * Math.sin(wd * t))
  );
}

function mount(html: string): HTMLElement {
  const template = document.createElement('template');
  template.innerHTML = html;
  const element = template.content.firstElementChild as HTMLElement;
  document.body.append(element);

  return element;
}

/** The element that draws a button: its `.host`. */
function implementationOf(button: Element): HTMLElement {
  return button.shadowRoot!.querySelector<HTMLElement>('.host')!;
}

/** The split button's part. */
function partOf(split: Element, part: 'lead' | 'tail'): HTMLElement {
  return split.shadowRoot!.querySelector<HTMLElement>(`.${part}`)!;
}

/**
 * The animations of the button's value `name`, oldest first. The press and
 * the squeezes move on the button's `.host` (`repo:RD-168` properties 2 and
 * 3).
 */
function springsOf(host: Element, name: string): Animation[] {
  return implementationOf(host)
    .getAnimations()
    .filter((animation) =>
      (animation.effect as KeyframeEffect)
        .getKeyframes()
        .some((keyframe) => name in keyframe),
    );
}

/** The newest animation of the button's press value. */
function pressOf(host: Element, name = '--_press'): Animation {
  const animation = springsOf(host, name).at(-1);

  expect(animation, `${host.localName}'s ${name} animation`).toBeDefined();

  return animation!;
}

function seek(animation: Animation, ms: number): void {
  animation.pause();
  animation.currentTime = ms;
}

function valueOf(element: Element, name: string): number {
  return Number.parseFloat(getComputedStyle(element).getPropertyValue(name));
}

/** The corners of the element, from the top left clockwise. */
function cornersOf(element: Element): number[] {
  const style = getComputedStyle(element);

  return [
    style.borderTopLeftRadius,
    style.borderTopRightRadius,
    style.borderBottomRightRadius,
    style.borderBottomLeftRadius,
  ].map(pixels);
}

async function pointerPress(element: Element): Promise<void> {
  const rect = element.getBoundingClientRect();
  await commands.pointerPress(
    rect.left + rect.width / 2,
    rect.top + rect.height / 2,
  );
}

/** A Material length in pixels, or a circle's: half the container's height. */
function lengthOf(value: string | number, height: string | number): number {
  const text = String(value);

  return (
    Number.parseFloat(text.endsWith('px') ? text : String(height)) /
    (text.endsWith('px') ? 1 : 2)
  );
}

/**
 * Finishes the CSS transitions of the element, which a hover starts, and
 * leaves the press's spring.
 */
function finishTransitions(element: Element): void {
  for (const animation of element.getAnimations()) {
    if (animation instanceof CSSTransition) {
      animation.finish();
    }
  }
}

async function tokens(
  names: readonly string[],
): Promise<Record<string, string | number>> {
  const { values } = await commands.resolveMaterialTokens({ tokens: names });

  return values;
}

function closeTo(actual: readonly number[], expected: readonly number[]) {
  expect(actual).toHaveLength(expected.length);
  actual.forEach((value, index) => {
    expect(value, `[${index}]`).toBeCloseTo(expected[index]!, 1);
  });
}

type Corners = Readonly<{
  /** The button, whose `.host`'s `--_press` moves. */
  host: HTMLElement;
  rest: readonly number[];
  pressed: readonly number[];
}>;

type ElementCase = Readonly<{
  name: string;
  /** Mounts the element at the size, and gives its corners. */
  corners: (size: Size) => Promise<Corners>;
}>;

const sizeAttribute = (size: Size) =>
  size === 'small' ? '' : ` size="${size}"`;

/** A button whose four corners are its shape's, at rest a circle's. */
function single(
  name: string,
  set: 'button' | 'icon-button',
  html: (size: Size) => string,
): ElementCase {
  return {
    name,
    corners: async (size) => {
      const host = mount(html(size));
      await nextFrame();
      const values = await tokens([
        `md.comp.${set}.${size}.container.height`,
        `md.comp.${set}.${size}.container.shape.round`,
        `md.comp.${set}.${size}.pressed.container.shape`,
      ]);
      const height = values[`md.comp.${set}.${size}.container.height`]!;
      const rest = lengthOf(
        values[`md.comp.${set}.${size}.container.shape.round`]!,
        height,
      );
      const pressed = lengthOf(
        values[`md.comp.${set}.${size}.pressed.container.shape`]!,
        height,
      );

      return {
        host,
        rest: [rest, rest, rest, rest],
        pressed: [pressed, pressed, pressed, pressed],
      };
    },
  };
}

/**
 * A split button's part: its outer corners are the full shape at rest and
 * pressed, and its inner ones the split button's. The pointer that presses a
 * part hovers it, so its inner corner at rest is the hovered one.
 */
function part(which: 'lead' | 'tail'): ElementCase {
  return {
    name: `mx-split-button’s ${which === 'lead' ? 'leading' : 'trailing'} part`,
    corners: async (size) => {
      const split = mount(
        `<mx-split-button${sizeAttribute(size)}>Label</mx-split-button>`,
      );
      await nextFrame();
      await settleAnimations(split);
      const host = partOf(split, which);
      const set = `md.comp.split-button.${size}`;
      const values = await tokens([
        `md.comp.button.${size}.container.height`,
        `${set}.inner-corner.hovered.corner-size`,
        `${set}.inner-corner.pressed.corner-size`,
      ]);
      const height = values[`md.comp.button.${size}.container.height`]!;
      const full = lengthOf('full', height);
      const inner = lengthOf(
        values[`${set}.inner-corner.hovered.corner-size`]!,
        height,
      );
      const innerPressed = lengthOf(
        values[`${set}.inner-corner.pressed.corner-size`]!,
        height,
      );
      const layout = (i: number) =>
        which === 'lead' ? [full, i, i, full] : [i, full, full, i];

      return { host, rest: layout(inner), pressed: layout(innerPressed) };
    },
  };
}

const ELEMENTS: readonly ElementCase[] = [
  single(
    'mx-button',
    'button',
    (size) => `<mx-button${sizeAttribute(size)}>Label</mx-button>`,
  ),
  single(
    'mx-link-button',
    'button',
    (size) =>
      `<mx-link-button href="#"${sizeAttribute(size)}>Label</mx-link-button>`,
  ),
  single(
    'mx-switch-button',
    'button',
    (size) =>
      `<mx-switch-button${sizeAttribute(size)}>Label</mx-switch-button>`,
  ),
  single(
    'mx-icon-button',
    'icon-button',
    (size) =>
      `<mx-icon-button aria-label="Add"${sizeAttribute(size)}>+</mx-icon-button>`,
  ),
  single(
    'mx-link-icon-button',
    'icon-button',
    (size) =>
      `<mx-link-icon-button href="#" aria-label="Add"${sizeAttribute(size)}>+</mx-link-icon-button>`,
  ),
  single(
    'mx-switch-icon-button',
    'icon-button',
    (size) =>
      `<mx-switch-icon-button aria-label="Add"${sizeAttribute(size)}>+</mx-switch-icon-button>`,
  ),
  part('lead'),
  part('tail'),
];

describe('repo:RD-156 property 4: the end values', () => {
  describe.each(ELEMENTS)('$name', ({ corners }) => {
    it.each(SIZES)(
      'should draw the resting corners at press 0 and the pressed ones at press 1, at %s',
      async (size) => {
        const { host, rest, pressed } = await corners(size);
        await pointerPress(implementationOf(host));
        finishTransitions(implementationOf(host));
        const press = pressOf(host);

        seek(press, 0);
        closeTo(cornersOf(implementationOf(host)), rest);

        seek(press, Number(press.effect!.getComputedTiming().endTime));
        expect(valueOf(implementationOf(host), '--_press')).toBe(1);
        closeTo(cornersOf(implementationOf(host)), pressed);
      },
    );
  });
});

/** The corner that the press value `press` mixes, from the resting one. */
const mix = (rest: number, pressed: number, press: number) =>
  rest + (pressed - rest) * press;

describe('repo:RD-156 properties 2 and 4: the course', () => {
  describe.each(
    ELEMENTS.filter(({ name }) =>
      ['mx-button', 'mx-icon-button'].includes(name),
    ),
  )('$name', ({ corners }) => {
    it.each([50, 139, 250])(
      'should be on the spring, and mix the corners by it, at %i ms',
      async (ms) => {
        const { host, rest, pressed } = await corners('small');
        await pointerPress(implementationOf(host));
        finishTransitions(implementationOf(host));
        const press = pressOf(host);
        seek(press, ms);
        const value = valueOf(implementationOf(host), '--_press');

        expect(Math.abs(value - oracle(0, 0, 1, ms))).toBeLessThan(BOUND);
        cornersOf(implementationOf(host)).forEach((corner, index) => {
          expect(
            Math.abs(corner - mix(rest[index]!, pressed[index]!, value)),
          ).toBeLessThan(PIXEL);
        });
      },
    );

    it('should peak at 1.0948 at 139 ms', async () => {
      const { host } = await corners('small');
      await pointerPress(implementationOf(host));
      seek(pressOf(host), 139);

      expect(
        Math.abs(valueOf(implementationOf(host), '--_press') - 1.0948),
      ).toBeLessThan(BOUND);
    });
  });
});

describe('repo:RD-156 property 2: a release mid-flight', () => {
  it('should continue from 1.0111 at +4.988 per second, with a continuous corner', async () => {
    const host = mount('<mx-button>Label</mx-button>');
    await nextFrame();
    const implementation = implementationOf(host);
    await pointerPress(implementation);
    const press = pressOf(host);
    seek(press, 100);
    const before = cornersOf(implementation);
    const at = valueOf(implementationOf(host), '--_press');

    expect(Math.abs(at - 1.0111)).toBeLessThan(BOUND);

    await commands.pointerRelease();
    const release = pressOf(host);

    expect(release).not.toBe(press);
    seek(release, 0);
    expect(
      Math.abs(valueOf(implementationOf(host), '--_press') - at),
    ).toBeLessThan(BOUND);
    cornersOf(implementation).forEach((corner, index) => {
      expect(Math.abs(corner - before[index]!)).toBeLessThan(PIXEL);
    });

    // The velocity: the course from the release is the spring's from 1.0111
    // at +4.988 per second toward 0.
    for (const ms of [5, 20, 60]) {
      seek(release, ms);
      expect(
        Math.abs(
          valueOf(implementationOf(host), '--_press') -
            oracle(1.0111, 4.988, 0, ms),
        ),
        `${ms} ms`,
      ).toBeLessThan(BOUND);
    }
  });
});

/** The CSS transition of the element's `property`. */
function transitionOf(element: Element, property: string) {
  return element
    .getAnimations()
    .find(
      (animation) =>
        animation instanceof CSSTransition &&
        animation.transitionProperty === property,
    ) as CSSTransition | undefined;
}

/**
 * Checks that a change of a resting value starts its transition while the
 * press is seeked, and that the corners are the mix of the transition's value
 * and the press value: the geometry itself has no transition.
 */
async function checkChangeWhilePressed(
  host: HTMLElement,
  change: () => void | Promise<void>,
  property: string,
): Promise<void> {
  const implementation = implementationOf(host);
  await pointerPress(implementation);
  const press = pressOf(host);
  seek(press, 100);
  await change();
  await nextFrame();
  const transition = transitionOf(implementation, property);

  expect(transition, `${property}'s transition`).toBeDefined();
  expect(transitionOf(implementation, 'border-radius')).toBeUndefined();
  transition!.pause();
  transition!.currentTime =
    Number(transition!.effect!.getComputedTiming().duration) / 2;

  const value = valueOf(implementationOf(host), '--_press');
  const style = getComputedStyle(implementation);
  const outer = mix(
    pixels(style.getPropertyValue('--_rest-outer-corner')),
    pixels(style.getPropertyValue('--_pressed-outer-corner')),
    value,
  );
  const inner = mix(
    pixels(style.getPropertyValue('--_rest-inner-corner')),
    pixels(style.getPropertyValue('--_pressed-inner-corner')),
    value,
  );
  const corners = cornersOf(implementation);

  expect(
    corners.every(
      (corner) =>
        Math.abs(corner - outer) < PIXEL || Math.abs(corner - inner) < PIXEL,
    ),
    `${corners.join(', ')} mix ${outer} or ${inner}`,
  ).toBe(true);
}

describe('repo:RD-156 property 6: a press and a change at rest', () => {
  it('should mix an mx-switch-button’s selection’s transition with the press', async () => {
    const host = mount('<mx-switch-button>Label</mx-switch-button>');
    await nextFrame();
    await checkChangeWhilePressed(
      host,
      () => {
        host.toggleAttribute('checked', true);
      },
      '--_rest-outer-corner',
    );
  });

  it('should mix a connected group member’s selection’s transition with the press', async () => {
    const group = mount(
      '<mx-connected-button-group><mx-switch-button value="a">A</mx-switch-button><mx-switch-button value="b">B</mx-switch-button><mx-switch-button value="c">C</mx-switch-button></mx-connected-button-group>',
    );
    await nextFrame();
    await settleAnimations(group);
    const middle = group.children[1] as HTMLElement;
    await checkChangeWhilePressed(
      middle,
      () => group.setAttribute('value', 'b'),
      '--_rest-inner-corner',
    );
  });

  it('should mix the split button’s trailing part’s opening with the press', async () => {
    const split = mount('<mx-split-button>Label</mx-split-button>');
    await nextFrame();
    await settleAnimations(split);
    await checkChangeWhilePressed(
      partOf(split, 'tail'),
      () => {
        split.toggleAttribute('open', true);
      },
      '--_rest-inner-corner',
    );
  });
});

/** Each side's inline padding of the group's members' `.host`s. */
function paddingsOf(group: Element): number[][] {
  return [...group.children].map((member) => {
    const style = getComputedStyle(implementationOf(member));

    return [pixels(style.paddingInlineStart), pixels(style.paddingInlineEnd)];
  });
}

/**
 * The members' extent: from the first member's box to the last's. The group's
 * own box is a block-level flex container, as wide as its containing block,
 * so the members' widths don't change it.
 */
function extentOf(group: Element): number {
  const boxes = [...group.children].map((member) =>
    implementationOf(member).getBoundingClientRect(),
  );

  return boxes.at(-1)!.right - boxes[0]!.left;
}

/** The rendered width of each of the group's members' `.host`s. */
function widthsOf(group: Element): number[] {
  return [...group.children].map(
    (member) => implementationOf(member).getBoundingClientRect().width,
  );
}

/** Every spring animation of the group's members. */
function groupSpringsOf(group: Element): Animation[] {
  return [...group.children].flatMap((member) =>
    ['--_press', '--_squeeze-before', '--_squeeze-after'].flatMap((name) =>
      springsOf(member, name).filter(
        (animation) => animation.playState !== 'finished',
      ),
    ),
  );
}

async function standardGroup(style = ''): Promise<HTMLElement> {
  const group = mount(
    `<mx-button-group style="${style}"><mx-button>One</mx-button><mx-button>Two</mx-button><mx-button>Three</mx-button></mx-button-group>`,
  );
  await nextFrame();
  await settleAnimations(group);

  return group;
}

/** The paddings that a press of member `index` settles to, by `factor`. */
function expectedPaddings(
  space: number,
  factor: number,
  index: number,
  count = 3,
): number[][] {
  return Array.from({ length: count }, (_, member) => {
    const start =
      member === index && member > 0
        ? space * (1 + factor)
        : member === index + 1
          ? space * (1 - factor)
          : space;
    const end =
      member === index && member < count - 1
        ? space * (1 + factor)
        : member === index - 1
          ? space * (1 - factor)
          : space;

    return [start, end];
  });
}

/**
 * The springs of the group's members that the dispatch of the next `type`
 * event starts, as `[member, property]`. A listener on the window in the
 * capture phase lists the springs before the event reaches the button, and
 * one in the bubble phase lists them after every listener of the target has
 * run. Both run in the event's task, before any frame or timer, so a spring
 * started in a later task isn't among them, whenever the row reads.
 */
function springsStartedBy(
  group: Element,
  type: 'pointerdown' | 'pointerup',
): Promise<Array<readonly [number, string]>> {
  const names = ['--_press', '--_squeeze-before', '--_squeeze-after'];
  const list = () =>
    [...group.children].flatMap((member, index) =>
      names.flatMap((name) =>
        springsOf(member, name).map(
          (animation) => [animation, index, name] as const,
        ),
      ),
    );

  return new Promise((resolve) => {
    let before: ReadonlySet<Animation> = new Set();
    const capture = () => {
      before = new Set(list().map(([animation]) => animation));
    };
    const bubble = () => {
      removeEventListener(type, capture, true);
      removeEventListener(type, bubble);
      resolve(
        list()
          .filter(([animation]) => !before.has(animation))
          .map(([, index, name]) => [index, name] as const),
      );
    };

    addEventListener(type, capture, true);
    addEventListener(type, bubble);
  });
}

describe('repo:RD-156 property 5: a standard group’s width', () => {
  const SPACES = [
    'md.comp.button.small.leading-space',
    'md.comp.button.small.trailing-space',
    'md.comp.button-group.standard.small.pressed.item.width.multiplier',
  ];

  async function space(): Promise<[number, number]> {
    const values = await tokens(SPACES);

    expect(values[SPACES[0]!]).toBe(values[SPACES[1]!]);

    return [
      Number.parseFloat(String(values[SPACES[0]!])),
      Number.parseFloat(String(values[SPACES[2]!])) / 100,
    ];
  }

  it.each([0, 1, 2])(
    'should settle a press on member %i at the multiplied spaces',
    async (index) => {
      const [length, factor] = await space();
      const group = await standardGroup();
      await pointerPress(implementationOf(group.children[index]!));
      await settleAnimations(group);

      paddingsOf(group)
        .flat()
        .forEach((padding, at) => {
          expect(padding, `padding ${at}`).toBeCloseTo(
            expectedPaddings(length, factor, index).flat()[at]!,
            1,
          );
        });
    },
  );

  // A padding computes whether or not it draws, so the rows above pass with
  // each `.host`'s width held. This row reads the widths that the paddings
  // draw.
  it.each([0, 1, 2])(
    'should widen member %i and narrow its neighbours by the multiplied spaces, and restore each width after the release',
    async (index) => {
      const [length, factor] = await space();
      const group = await standardGroup();
      const rest = widthsOf(group);
      await pointerPress(implementationOf(group.children[index]!));
      await settleAnimations(group);
      const pressed = widthsOf(group);
      await commands.pointerRelease();
      await settleAnimations(group);
      const released = widthsOf(group);
      const expected = expectedPaddings(length, factor, index).map(
        ([start, end], member) => rest[member]! + start! + end! - 2 * length,
      );

      expected.forEach((width, member) => {
        expect(
          Math.abs(pressed[member]! - width),
          `member ${member} pressed`,
        ).toBeLessThan(PIXEL);
        expect(
          Math.abs(released[member]! - rest[member]!),
          `member ${member} released`,
        ).toBeLessThan(PIXEL);
      });
    },
  );

  it('should settle a press by Space at the multiplied spaces', async () => {
    const [length, factor] = await space();
    const group = await standardGroup();
    implementationOf(group.children[1]!).focus();
    await userEvent.keyboard('[Space>]');
    await settleAnimations(group);
    const paddings = paddingsOf(group).flat();
    await userEvent.keyboard('[/Space]');

    paddings.forEach((padding, at) => {
      expect(padding, `padding ${at}`).toBeCloseTo(
        expectedPaddings(length, factor, 1).flat()[at]!,
        1,
      );
    });
  });

  it('should take the factor from --md-button-group-interaction-width-multiplier', async () => {
    const [length] = await space();
    const group = await standardGroup(
      '--md-button-group-interaction-width-multiplier: 0.3',
    );
    await pointerPress(implementationOf(group.children[1]!));
    await settleAnimations(group);

    paddingsOf(group)
      .flat()
      .forEach((padding, at) => {
        expect(padding, `padding ${at}`).toBeCloseTo(
          expectedPaddings(length, 0.3, 1).flat()[at]!,
          1,
        );
      });
  });

  it.each([50, 139, 250])(
    'should keep the members’ extent at %i ms of a press',
    async (ms) => {
      const group = await standardGroup();
      const rest = extentOf(group);
      await pointerPress(implementationOf(group.children[1]!));
      const springs = groupSpringsOf(group);

      expect(springs).toHaveLength(3);
      springs.forEach((animation) => seek(animation, ms));

      expect(Math.abs(extentOf(group) - rest)).toBeLessThan(PIXEL);
    },
  );

  it('should start the neighbours’ springs in the task of the member’s, for a press and for its release', async () => {
    const group = await standardGroup();
    const target = implementationOf(group.children[1]!);
    const pressed = springsStartedBy(group, 'pointerdown');
    await pointerPress(target);
    const onPress = await pressed;
    await settleAnimations(group);
    const released = springsStartedBy(group, 'pointerup');
    await commands.pointerRelease();
    const onRelease = await released;
    const expected = [
      [0, '--_squeeze-after'],
      [1, '--_press'],
      [2, '--_squeeze-before'],
    ];

    expect({ onPress, onRelease }).toEqual({
      onPress: expected,
      onRelease: expected,
    });
  });

  it.each([0, 50, 139])(
    'should keep the members’ extent at %i ms of a release at 100 ms',
    async (ms) => {
      const group = await standardGroup();
      const rest = extentOf(group);
      await pointerPress(implementationOf(group.children[1]!));
      groupSpringsOf(group).forEach((animation) => seek(animation, 100));
      await commands.pointerRelease();
      const springs = groupSpringsOf(group).filter(
        (animation) => animation.playState === 'running',
      );

      expect(springs).toHaveLength(3);
      springs.forEach((animation) => seek(animation, ms));

      expect(Math.abs(extentOf(group) - rest)).toBeLessThan(PIXEL);
    },
  );
});

/** A sheet that gives `--_press-stiffness` to the rule's elements. */
function stiffness(rule: string, value: number): CSSStyleSheet {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(`${rule} { --_press-stiffness: ${value}; }`);

  return sheet;
}

/** The duration of a press of the button. */
async function pressDuration(button: HTMLElement): Promise<number> {
  await pointerPress(implementationOf(button));
  const duration = Number(pressOf(button).effect!.getComputedTiming().duration);
  await commands.pointerRelease();

  return duration;
}

describe('repo:RD-156 property 2: the group’s spring', () => {
  // The member's own sheet gives other values, which the group's rule for
  // its slotted members overrides: a rule of the outer tree wins over the
  // member's `:host`. Without the group's tokens, the member reads its own.
  it('should take a standard group’s spring tokens for its member’s press, over the button’s own', async () => {
    const SPRING = [
      'md.comp.button-group.standard.small.pressed.item.width.motion.spring.stiffness',
      'md.comp.button-group.standard.small.pressed.item.width.motion.spring.dampening',
    ];
    const values = await tokens(SPRING);
    const group = await standardGroup();
    const plain = await pressDuration(group.children[0] as HTMLElement);
    const member = group.children[1] as HTMLElement;
    const own = new CSSStyleSheet();
    own.replaceSync(
      ':host { --_press-stiffness: 200; --_press-damping: 0.9; }',
    );
    member.shadowRoot!.adoptedStyleSheets = [
      ...member.shadowRoot!.adoptedStyleSheets,
      own,
    ];
    await nextFrame();
    const style = getComputedStyle(member);

    expect([
      Number(style.getPropertyValue('--_press-stiffness')),
      Number(style.getPropertyValue('--_press-damping')),
      await pressDuration(member),
    ]).toEqual([Number(values[SPRING[0]!]), Number(values[SPRING[1]!]), plain]);
  });

  it('should take a connected group member’s own stiffness', async () => {
    const lone = mount('<mx-button>Lone</mx-button>');
    lone.shadowRoot!.adoptedStyleSheets = [
      ...lone.shadowRoot!.adoptedStyleSheets,
      stiffness(':host', 200),
    ];
    await nextFrame();
    const expected = await pressDuration(lone);
    const group = mount(
      '<mx-connected-button-group><mx-button>A</mx-button><mx-button>B</mx-button></mx-connected-button-group>',
    );
    await nextFrame();
    const member = group.children[0] as HTMLElement;
    member.shadowRoot!.adoptedStyleSheets = [
      ...member.shadowRoot!.adoptedStyleSheets,
      stiffness(':host', 200),
    ];

    expect(await pressDuration(member)).toBe(expected);
  });
});

/** The value that the engine computes for a timing function. */
function canonicalEasing(easing: string): string {
  const probe = document.createElement('div');
  probe.style.transitionTimingFunction = easing;
  document.body.append(probe);
  const value = getComputedStyle(probe).transitionTimingFunction;
  probe.remove();

  return value;
}

/** Each transition of the element, as `[duration, easing]` by property. */
function transitionsOf(
  element: Element,
): Record<string, readonly [string, string]> {
  const style = getComputedStyle(element);
  const durations = style.transitionDuration.split(', ');
  const easings = style.transitionTimingFunction.split(/, (?![^(]*\))/u);

  return Object.fromEntries(
    style.transitionProperty
      .split(', ')
      .map(
        (property, index) =>
          [
            property,
            [
              durations[index % durations.length]!,
              easings[index % easings.length]!,
            ] as const,
          ] as const,
      ),
  );
}

describe('repo:RD-156 property 7: the colours', () => {
  it('should give the colours of .host and the slotted icon the fast effects spring', async () => {
    const button = mount(
      '<mx-button><span slot="icon">+</span>Label</mx-button>',
    );
    await nextFrame();
    const expected: readonly [string, string] = [
      `${Number.parseFloat(motionEffects['expressive.fast-effects.duration']) / 1000}s`,
      canonicalEasing(motionEffects['expressive.fast-effects']),
    ];
    const host = transitionsOf(implementationOf(button));
    const icon = transitionsOf(button.querySelector('[slot="icon"]')!);

    expect([host['background-color'], host['color'], icon['color']]).toEqual([
      expected,
      expected,
      expected,
    ]);
  });
});
