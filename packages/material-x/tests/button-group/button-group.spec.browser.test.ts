import { describe, expect, it } from 'vitest';
import { commands } from 'vitest/browser';
import '../../src/button-group/button-group.ts';
import '../../src/button-group/connected-button-group.ts';
import '../../src/button/button.ts';
import '../../src/button/switch-button.ts';
import { nextFrame, pixels, settleAnimations } from '../browser.ts';
import {
  GROUP_SIZE_CASES,
  type GroupSizeCase,
} from './button-group.spec.fixtures.ts';

function createGroup(
  tag: 'mx-button-group' | 'mx-connected-button-group',
  testCase: GroupSizeCase,
  count = 3,
): HTMLElement {
  const group = document.createElement(tag);

  if (testCase.attribute) {
    group.setAttribute('size', testCase.attribute);
  }

  for (let index = 0; index < count; index++) {
    const button = document.createElement('mx-button');
    button.textContent = `Button ${index}`;
    group.append(button);
  }

  document.body.append(group);
  return group;
}

const SWITCH_VALUES = ['one', 'two', 'three'] as const;

/** A connected group of switch buttons, which a group `value` selects. */
async function createSwitchGroup(
  testCase: GroupSizeCase,
): Promise<readonly [HTMLElement, readonly HTMLElement[]]> {
  const group = document.createElement('mx-connected-button-group');

  if (testCase.attribute) {
    group.setAttribute('size', testCase.attribute);
  }

  const switches = SWITCH_VALUES.map((value) => {
    const element = document.createElement('mx-switch-button');
    element.setAttribute('value', value);
    element.textContent = value;
    return element;
  });
  group.append(...switches);
  document.body.append(group);
  await nextFrame();

  return [group, switches];
}

function getImplementation(element: HTMLElement): HTMLElement {
  return element.shadowRoot!.querySelector<HTMLElement>('.host')!;
}

/**
 * The computed corner radii, in the order of `border-radius`: top-left,
 * top-right, bottom-right, bottom-left.
 */
async function readCorners(element: HTMLElement): Promise<readonly number[]> {
  await nextFrame();
  await settleAnimations(element);
  const style = getComputedStyle(getImplementation(element));

  return [
    style.borderTopLeftRadius,
    style.borderTopRightRadius,
    style.borderBottomRightRadius,
    style.borderBottomLeftRadius,
  ].map(pixels);
}

/**
 * The full shape: the group's reference in a package's value, and Material's
 * value in a token that the bridge resolves by name.
 */
const FULL_SHAPES: readonly string[] = ['var(--_shape-full)', 'full'];

/**
 * The radius a corner value draws on `element`. Full is half the button's own
 * rendered height, and any other value is a length.
 */
function radiusOf(value: string | number, element: HTMLElement): number {
  return FULL_SHAPES.includes(String(value))
    ? getImplementation(element).getBoundingClientRect().height / 2
    : pixels(value);
}

/** The radius a corner token of a package's state draws on `element`. */
async function expectedRadius(
  contract: string,
  state: string,
  token: string,
  element: HTMLElement,
): Promise<number> {
  const { values } = await commands.resolveTokenContract({
    contract,
    state,
    tokens: [token],
  });

  return radiusOf(values[token]!, element);
}

/**
 * The radius that a Material token, named by hand in the package, draws on
 * `element`. The row compares with the token and not with the package's value.
 */
async function namedRadius(
  token: string,
  element: HTMLElement,
): Promise<number> {
  const { values } = await commands.resolveMaterialTokens({ tokens: [token] });

  return radiusOf(values[token]!, element);
}

/** Holds a real pointer press on the element's centre. */
async function press(element: HTMLElement): Promise<void> {
  const rect = getImplementation(element).getBoundingClientRect();
  await commands.pointerPress(
    rect.left + rect.width / 2,
    rect.top + rect.height / 2,
  );
}

const POSITIONS = [
  { position: 'first', index: 0 },
  { position: 'middle', index: 1 },
  { position: 'last', index: 2 },
] as const;

describe.each(GROUP_SIZE_CASES)(
  'mx-button-group $name visual contract',
  (testCase) => {
    it('should render the tokenized between-space as the row gap', async () => {
      const expected = await commands.resolveTokenContract({
        contract: testCase.standardContract,
        state: 'default',
        tokens: ['between-space'],
      });
      const group = createGroup('mx-button-group', testCase);

      expect(getComputedStyle(group).columnGap).toBe(
        expected.values['between-space'],
      );
    });
  },
);

describe.each(GROUP_SIZE_CASES)(
  'mx-connected-button-group $name visual contract',
  (testCase) => {
    it('should render the tokenized inner-corner radius on a middle button', async () => {
      const expected = await commands.resolveTokenContract({
        contract: testCase.connectedContract,
        state: 'default',
        tokens: ['inner-corner.corner-size'],
      });
      const group = createGroup('mx-connected-button-group', testCase);
      await customElements.whenDefined('mx-button');
      await nextFrame();

      // A middle child has neither `group-first` nor `group-last`, so all four
      // corners resolve to the group's inner-corner size — an independent
      // geometry observation of the token the group applies to its children.
      const middle = group.children[1] as HTMLElement;
      const host = middle.shadowRoot!.querySelector<HTMLElement>('.host')!;

      expect(pixels(getComputedStyle(host).borderTopLeftRadius)).toBe(
        pixels(expected.values['inner-corner.corner-size'] as string),
      );
    });

    it.each(POSITIONS)(
      'should render a selected $position button as a pill',
      async ({ index }) => {
        const [group, switches] = await createSwitchGroup(testCase);
        group.setAttribute('value', SWITCH_VALUES[index]);
        const selected = switches[index]!;
        const contract = testCase.connectedContract;
        const inner = await expectedRadius(
          contract,
          'selected',
          'inner-corner.corner-size',
          selected,
        );
        const outer = await namedRadius(
          `md.comp.button-group.connected.${testCase.name}.container.shape`,
          selected,
        );
        const full =
          getImplementation(selected).getBoundingClientRect().height / 2;

        expect([inner, outer]).toEqual([full, full]);
        expect(await readCorners(selected)).toEqual([full, full, full, full]);
      },
    );

    it('should render the pressed inner corners on a pressed middle button', async () => {
      const [, switches] = await createSwitchGroup(testCase);
      const middle = switches[1]!;
      const expected = await expectedRadius(
        testCase.connectedContract,
        'pressed',
        'inner-corner.corner-size',
        middle,
      );

      await press(middle);
      try {
        expect(await readCorners(middle)).toEqual([
          expected,
          expected,
          expected,
          expected,
        ]);
      } finally {
        await commands.pointerRelease();
      }
    });

    it('should render the pressed inner corners on a selected middle button while pressed', async () => {
      const [group, switches] = await createSwitchGroup(testCase);
      group.setAttribute('value', SWITCH_VALUES[1]);
      const middle = switches[1]!;
      const expected = await expectedRadius(
        testCase.connectedContract,
        'pressed',
        'inner-corner.corner-size',
        middle,
      );

      await press(middle);
      try {
        expect(await readCorners(middle)).toEqual([
          expected,
          expected,
          expected,
          expected,
        ]);
      } finally {
        await commands.pointerRelease();
      }
    });

    it('should keep the resting inner corners on the neighbour of a selected button', async () => {
      const [group, switches] = await createSwitchGroup(testCase);
      group.setAttribute('value', SWITCH_VALUES[1]);
      const first = switches[0]!;
      const inner = await expectedRadius(
        testCase.connectedContract,
        'default',
        'inner-corner.corner-size',
        first,
      );

      const [, topRight, bottomRight] = await readCorners(first);

      expect([topRight, bottomRight]).toEqual([inner, inner]);
    });

    it('should render a selected first button as a pill in a square group', async () => {
      const [group, switches] = await createSwitchGroup(testCase);
      group.setAttribute('shape', 'square');
      group.setAttribute('value', SWITCH_VALUES[0]);
      const first = switches[0]!;
      const full = getImplementation(first).getBoundingClientRect().height / 2;

      expect(await readCorners(first)).toEqual([full, full, full, full]);
    });

    it('should render a selected button as a pill with the inner-corner override set', async () => {
      const [group, switches] = await createSwitchGroup(testCase);
      group.style.setProperty('--md-button-group-inner-corner-size', '2px');
      group.setAttribute('value', SWITCH_VALUES[1]);
      const middle = switches[1]!;
      const full = getImplementation(middle).getBoundingClientRect().height / 2;

      expect(await readCorners(middle)).toEqual([full, full, full, full]);
    });
  },
);

/** The middle button of a connected group with this public inner corner. */
async function createInnerMember(corner: string): Promise<HTMLElement> {
  const group = document.createElement('mx-connected-button-group');
  group.style.setProperty('--md-button-group-inner-corner-size', corner);
  const members = ['one', 'two', 'three'].map((label) => {
    const member = document.createElement('mx-button');
    member.textContent = label;

    return member;
  });
  group.append(...members);
  document.body.append(group);
  await nextFrame();

  return members[1]!;
}

describe('repo:RD-268: a long --md-button-group-inner-corner-size', () => {
  it.each(['9999px', 'calc(infinity * 1px)'])(
    'should draw full inner corners for %s',
    async (value) => {
      const member = await createInnerMember(value);

      expect(Math.min(...(await readCorners(member)))).toBeGreaterThan(
        member.shadowRoot!.querySelector<HTMLElement>('.host')!.offsetWidth,
      );
    },
  );
});

describe('repo:RD-268: a percentage in --md-button-group-inner-corner-size', () => {
  it.each(['50%', 'calc(10% + 4px)'])(
    'should draw inner corners of 0px for %s',
    async (value) => {
      expect(await readCorners(await createInnerMember(value))).toEqual([
        0, 0, 0, 0,
      ]);
    },
  );
});

describe('mx-connected-button-group corners with hidden members', () => {
  const testCase = GROUP_SIZE_CASES.find(({ name }) => name === 'small')!;

  function createMembers(...hidden: readonly number[]) {
    const group = document.createElement('mx-connected-button-group');
    const members = ['one', 'two', 'three', 'four'].map((label, index) => {
      const member = document.createElement('mx-button');
      member.textContent = label;
      member.hidden = hidden.includes(index);
      return member;
    });
    group.append(...members);

    return [group, members] as const;
  }

  /** The corners of the members from `first` to `last`, as they should be. */
  async function expectEnds(
    members: readonly HTMLElement[],
    first: number,
    last: number,
  ): Promise<void> {
    const read = async (token: string) =>
      await expectedRadius(
        testCase.connectedContract,
        'default',
        token,
        members[first]!,
      );
    const inner = await read('inner-corner.corner-size');
    const outer = await read('container.shape');
    const shown = members.slice(first, last + 1);

    expect(await Promise.all(shown.map(readCorners))).toEqual(
      shown.map((_, index) => {
        const start = index === 0 ? outer : inner;
        const end = index === shown.length - 1 ? outer : inner;

        return [start, end, end, start];
      }),
    );
  }

  it('should be outer on the first and the last shown member in the markup', async () => {
    const [group, members] = createMembers(0, 3);
    document.body.append(group);

    await expectEnds(members, 1, 2);
  });

  it('should move to the next members when the ends are hidden', async () => {
    const [group, members] = createMembers();
    document.body.append(group);
    await nextFrame();

    members[0]!.hidden = true;
    members[3]!.hidden = true;

    await expectEnds(members, 1, 2);
  });

  it('should move back when the ends are shown again', async () => {
    const [group, members] = createMembers(0, 3);
    document.body.append(group);
    await nextFrame();

    members[0]!.hidden = false;
    members[3]!.hidden = false;

    await expectEnds(members, 0, 3);
  });

  it('should be right in a group that was built while out', async () => {
    const [group, members] = createMembers(0, 3);
    await nextFrame();

    document.body.append(group);

    await expectEnds(members, 1, 2);
  });

  it('should be right in a group that was changed while out', async () => {
    const [group, members] = createMembers();
    document.body.append(group);
    await nextFrame();
    group.remove();
    members[0]!.hidden = true;
    members[3]!.hidden = true;
    await nextFrame();

    document.body.append(group);

    await expectEnds(members, 1, 2);
  });

  it('should all be outer on the only shown member', async () => {
    const [group, members] = createMembers(0, 2, 3);
    document.body.append(group);

    await expectEnds(members, 1, 1);
  });

  it("should pass over a hidden member that a page's display shows", async () => {
    const [group, members] = createMembers();
    members[0]!.style.display = 'contents';
    document.body.append(group);
    await nextFrame();

    members[0]!.hidden = true;

    await expectEnds(members, 1, 3);
  });
});
