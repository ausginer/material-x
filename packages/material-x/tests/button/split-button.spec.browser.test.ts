import { describe, expect, it } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import '../../src/button/split-button.ts';
import { nextFrame, pixels, settleAnimations } from '../browser.ts';
import { focusFirst, TAB } from '../focus-indicator.ts';

const SIZES = ['xsmall', 'small', 'medium', 'large', 'xlarge'] as const;
type Size = (typeof SIZES)[number];

const PARTS = [
  { part: 'leading', index: 0 },
  { part: 'trailing', index: 1 },
] as const;
type Part = (typeof PARTS)[number]['part'];

/**
 * The offset of a closed split button's chevron from the trailing part's
 * centre, toward the leading part, in px.
 *
 * source: https://m3.material.io/components/split-button/specs, Measurements,
 *   "Menu icon offset when unselected": XS, S, M, L and XL at -1, -1, -2, -3
 *   and -6dp from center. Spec copy at release 2026-11-19_06-20-01.
 * reviewed: 2026-12-03
 * reason: no token of `md.comp.split-button.<size>` gives the offset.
 */
const MENU_ICON_OFFSET: Readonly<Record<Size, number>> = {
  xsmall: 1,
  small: 1,
  medium: 2,
  large: 3,
  xlarge: 6,
};

/**
 * Firefox's layout unit, 1/60px, the coarsest of the three engines. The
 * chevron's offset is the difference of two boxes' centres, and Firefox reads
 * it a fraction of a unit from the computed value (`5.99998` for 6). One unit
 * holds every such reading, and a 1px error still fails.
 */
const LAYOUT_UNIT = 1 / 60;

/** The chevron's offset within one layout unit of `expected`. */
function expectOffset(fixture: Fixture, expected: number): void {
  const offset = chevronOffset(fixture);

  expect(
    Math.abs(offset - expected),
    `offset: ${offset} against ${expected}`,
  ).toBeLessThanOrEqual(LAYOUT_UNIT);
}

type Fixture = Readonly<{
  split: HTMLElementTagNameMap['mx-split-button'];
  parts: Readonly<Record<Part, HTMLElement>>;
  chevron: HTMLElement;
}>;

async function create(
  size: Size,
  { dir = '', icon = false, disabled = false, shape = '' } = {},
): Promise<Fixture> {
  const split = document.createElement('mx-split-button');

  if (size !== 'small') {
    split.setAttribute('size', size);
  }

  split.dir = dir;
  split.toggleAttribute('disabled', disabled);

  if (shape) {
    split.setAttribute('shape', shape);
  }

  split.setAttribute('secondarylabel', 'More');

  if (icon) {
    const iconElement = document.createElement('mx-icon');
    iconElement.slot = 'icon';
    iconElement.textContent = 'save';
    split.append(iconElement);
  }

  split.append('Save');
  document.body.append(split);
  await nextFrame();

  const root = split.shadowRoot!;

  return {
    split,
    parts: {
      leading: root.querySelector<HTMLElement>('[part="leading"]')!,
      trailing: root.querySelector<HTMLElement>('[part="trailing"]')!,
    },
    chevron: root.querySelector<HTMLElement>('mx-icon')!,
  };
}

function boxOf(part: HTMLElement): HTMLElement {
  return part.shadowRoot!.querySelector<HTMLElement>('.host')!;
}

async function settle({ split, parts }: Fixture): Promise<void> {
  await nextFrame();
  await Promise.all(
    [split, parts.leading, parts.trailing].map(settleAnimations),
  );
}

async function tokens(
  size: Size,
  state: string,
  names: readonly string[],
): Promise<Readonly<Record<string, number>>> {
  const { values } = await commands.resolveTokenContract({
    contract: `split-button.${size}`,
    state,
    tokens: names,
  });

  return Object.fromEntries(names.map((name) => [name, pixels(values[name]!)]));
}

function paddings(part: HTMLElement): readonly number[] {
  const style = getComputedStyle(boxOf(part));

  return [style.paddingInlineStart, style.paddingInlineEnd].map(pixels);
}

/** The chevron's centre, from the trailing part's, toward the leading part. */
function chevronOffset({ split, parts, chevron }: Fixture): number {
  const part = boxOf(parts.trailing).getBoundingClientRect();
  const icon = chevron.getBoundingClientRect();
  const iconCentre = icon.left + icon.width / 2;
  const partCentre = part.left + part.width / 2;

  return split.matches(':dir(rtl)')
    ? iconCentre - partCentre
    : partCentre - iconCentre;
}

/** A part's radii as [top-left, top-right, bottom-right, bottom-left]. */
function corners(part: HTMLElement): readonly number[] {
  const style = getComputedStyle(boxOf(part));

  return [
    style.borderTopLeftRadius,
    style.borderTopRightRadius,
    style.borderBottomRightRadius,
    style.borderBottomLeftRadius,
  ].map(pixels);
}

/**
 * Derived: a full corner is half the part's rendered block size, which is
 * how the package resolves `shape.full`.
 */
function fullOf(part: HTMLElement): number {
  return boxOf(part).getBoundingClientRect().height / 2;
}

/** A part's radii in LTR, with `inner` toward the other part. */
function shapeOf(part: Part, inner: number, outer: number): readonly number[] {
  return part === 'leading'
    ? [outer, inner, inner, outer]
    : [inner, outer, outer, inner];
}

async function press(part: HTMLElement): Promise<void> {
  const { left, top, width, height } = boxOf(part).getBoundingClientRect();
  await commands.pointerPress(left + width / 2, top + height / 2);
}

/**
 * Keeps the press and moves the pointer below the split button, over neither
 * part, then confirms that the part is still pressed.
 */
async function leave(fixture: Fixture, part: Part): Promise<void> {
  const group = fixture.split.shadowRoot!.querySelector('.host')!;
  const { left, bottom } = group.getBoundingClientRect();
  await commands.pointerMove(left + 1, bottom + 16, 5);

  expect(fixture.parts[part].matches(':active'), 'pressed').toBe(true);
}

async function focus(fixture: Fixture, part: Part): Promise<void> {
  await focusFirst(fixture.split);

  if (part === 'trailing') {
    await userEvent.keyboard(TAB);
  }

  expect(boxOf(fixture.parts[part]).matches(':focus-visible')).toBe(true);
}

/**
 * Compares both parts' radii: `part`'s inner corners with `inner`, the other
 * part's with the resting size, and each part's outer corners with `outer`.
 */
async function expectCorners(
  size: Size,
  fixture: Fixture,
  part: Part | null,
  inner: number,
  outer: (element: HTMLElement) => number = fullOf,
): Promise<void> {
  await settle(fixture);
  const { 'inner-corner.corner-size': resting } = await tokens(
    size,
    'default',
    ['inner-corner.corner-size'],
  );

  for (const { part: each } of PARTS) {
    const element = fixture.parts[each];

    expect(corners(element), each).toEqual(
      shapeOf(each, each === part ? inner : resting!, outer(element)),
    );
  }
}

/**
 * The second reading of a pressed row, with the press held and the pointer
 * moved off the split button. A pointer press also hovers the part, and the
 * store's hovered and pressed inner corners are equal at every size, so only
 * this reading tells the pressed declaration from the hovered one. It does so
 * where the pointer's leaving ends the part's `:hover`: an engine that keeps a
 * pressed element hovered after the pointer leaves it reads the same either
 * way.
 */
async function expectHeldPress(
  size: Size,
  fixture: Fixture,
  part: Part,
  inner: number,
  outer?: (element: HTMLElement) => number,
): Promise<void> {
  await leave(fixture, part);
  await expectCorners(size, fixture, part, inner, outer);
}

describe('mx-split-button spaces and chevron', () => {
  describe.each(SIZES)('%s', (size) => {
    it.each([false, true])(
      'should pad the leading part with its tokens with an icon: %s',
      async (icon) => {
        const fixture = await create(size, { icon });
        const expected = await tokens(size, 'default', [
          'leading-button.leading-space',
          'leading-button.trailing-space',
        ]);

        expect(paddings(fixture.parts.leading)).toEqual([
          expected['leading-button.leading-space'],
          expected['leading-button.trailing-space'],
        ]);
      },
    );

    it.each(['ltr', 'rtl'])(
      'should offset the closed chevron toward the leading part in %s',
      async (dir) => {
        const fixture = await create(size, { dir });
        await settle(fixture);

        expectOffset(fixture, MENU_ICON_OFFSET[size]);
      },
    );

    it('should pad the open trailing part with its tokens', async () => {
      const fixture = await create(size);
      fixture.split.toggleAttribute('open', true);
      await settle(fixture);
      const expected = await tokens(size, 'default', [
        'trailing-button.leading-space',
        'trailing-button.trailing-space',
      ]);

      expect(paddings(fixture.parts.trailing)).toEqual([
        expected['trailing-button.leading-space'],
        expected['trailing-button.trailing-space'],
      ]);
    });

    it('should centre the open chevron', async () => {
      const fixture = await create(size);
      fixture.split.toggleAttribute('open', true);
      await settle(fixture);

      expectOffset(fixture, 0);
    });

    it('should draw the chevron at its icon size', async () => {
      const { chevron } = await create(size);
      const expected = await tokens(size, 'default', [
        'trailing-button.icon.size',
      ]);
      const { width, height } = chevron.getBoundingClientRect();

      expect([width, height]).toEqual([
        expected['trailing-button.icon.size'],
        expected['trailing-button.icon.size'],
      ]);
    });

    it.each([false, true])(
      'should size the trailing part as its spaces and icon with open: %s',
      async (open) => {
        const fixture = await create(size);
        fixture.split.toggleAttribute('open', open);
        await settle(fixture);
        const expected = await tokens(size, 'default', [
          'trailing-button.leading-space',
          'trailing-button.icon.size',
          'trailing-button.trailing-space',
        ]);

        // Derived: the part's inline size is its two spaces and its icon.
        expect(
          boxOf(fixture.parts.trailing).getBoundingClientRect().width,
        ).toBe(
          expected['trailing-button.leading-space']! +
            expected['trailing-button.icon.size']! +
            expected['trailing-button.trailing-space']!,
        );
      },
    );
  });
});

describe('mx-split-button corners', () => {
  describe.each(SIZES)('%s', (size) => {
    it('should give both parts their resting corners', async () => {
      const fixture = await create(size);
      const { 'inner-corner.corner-size': resting } = await tokens(
        size,
        'default',
        ['inner-corner.corner-size'],
      );

      await expectCorners(size, fixture, null, resting!);
    });

    describe.each(PARTS)('$part part', ({ part }) => {
      it('should take the hovered inner corners when hovered', async () => {
        const fixture = await create(size);
        const { 'inner-corner.corner-size': hovered } = await tokens(
          size,
          'hovered',
          ['inner-corner.corner-size'],
        );
        await userEvent.hover(boxOf(fixture.parts[part]));

        await expectCorners(size, fixture, part, hovered!);
      });

      it('should take the hovered inner corners with keyboard focus', async () => {
        const fixture = await create(size);
        // Material gives no focused inner corner: the page's States figures
        // (components/split-button/specs) draw a focused part's inner corners
        // as a hovered part's, so the row names the hovered token.
        const name = `md.comp.split-button.${size}.inner-corner.hovered.corner-size`;
        const { values } = await commands.resolveMaterialTokens({
          tokens: [name],
        });
        await focus(fixture, part);

        await expectCorners(size, fixture, part, pixels(values[name]!));
      });

      it('should take the pressed inner corners and keep its resting outer ones while pressed', async () => {
        const fixture = await create(size);
        const { 'inner-corner.corner-size': pressed } = await tokens(
          size,
          'pressed',
          ['inner-corner.corner-size'],
        );
        await press(fixture.parts[part]);

        try {
          await expectCorners(size, fixture, part, pressed!);
          await expectHeldPress(size, fixture, part, pressed!);
        } finally {
          await commands.pointerRelease();
        }
      });
    });

    it.each([false, true])(
      'should draw an open trailing part as a pill with hover: %s',
      async (hovered) => {
        const fixture = await create(size);
        fixture.split.toggleAttribute('open', true);

        if (hovered) {
          await userEvent.hover(boxOf(fixture.parts.trailing));
        }

        await expectCorners(
          size,
          fixture,
          'trailing',
          fullOf(fixture.parts.trailing),
        );
      },
    );

    it('should keep an open trailing part a pill while it is pressed', async () => {
      const fixture = await create(size);
      fixture.split.toggleAttribute('open', true);
      await press(fixture.parts.trailing);

      try {
        expect(fixture.parts.trailing.matches(':active'), 'pressed').toBe(true);
        expect(fixture.split.hasAttribute('open'), 'open').toBe(true);
        await expectCorners(
          size,
          fixture,
          'trailing',
          fullOf(fixture.parts.trailing),
        );
      } finally {
        await commands.pointerRelease();
      }
    });
  });

  describe.each(PARTS)('$part part of a disabled split button', ({ part }) => {
    it('should keep its resting corners when hovered', async () => {
      const fixture = await create('small', { disabled: true });
      // A disabled part's box takes no pointer events, so the page gives them
      // back through the documented parts, and the part can be hovered.
      const sheet = document.createElement('style');
      sheet.textContent = `
        mx-split-button::part(leading-impl),
        mx-split-button::part(trailing-impl) {
          pointer-events: auto;
        }
      `;
      document.body.append(sheet);
      const { 'inner-corner.corner-size': resting } = await tokens(
        'small',
        'default',
        ['inner-corner.corner-size'],
      );
      const { left, top, width, height } = boxOf(
        fixture.parts[part],
      ).getBoundingClientRect();
      await commands.pointerMove(left + width / 2, top + height / 2, 1);
      await settle(fixture);

      expect(fixture.parts[part].matches(':hover'), 'hovered').toBe(true);
      expect(corners(fixture.parts[part])).toEqual(
        shapeOf(part, resting!, fullOf(fixture.parts[part])),
      );
    });
  });
});

describe('mx-split-button square corners', () => {
  describe.each(SIZES)('%s', (size) => {
    /** The part's outer corners: the square button's for the size. */
    async function squareOuter(): Promise<(element: HTMLElement) => number> {
      const { values } = await commands.resolveTokenContract({
        contract: `button.size.${size}`,
        state: 'default',
        tokens: ['container.shape.square'],
      });
      const square = pixels(values['container.shape.square']!);

      return () => square;
    }

    describe.each(PARTS)('$part part', ({ part }) => {
      it('should keep the square outer corners at rest', async () => {
        const fixture = await create(size, { shape: 'square' });
        const outer = await squareOuter();
        const { 'inner-corner.corner-size': resting } = await tokens(
          size,
          'default',
          ['inner-corner.corner-size'],
        );
        await settle(fixture);
        const element = fixture.parts[part];

        expect(corners(element)).toEqual(
          shapeOf(part, resting!, outer(element)),
        );
      });

      it('should take the pressed inner corners and keep the square outer ones while pressed', async () => {
        const fixture = await create(size, { shape: 'square' });
        const outer = await squareOuter();
        const { 'inner-corner.corner-size': pressed } = await tokens(
          size,
          'pressed',
          ['inner-corner.corner-size'],
        );
        await press(fixture.parts[part]);

        try {
          await expectCorners(size, fixture, part, pressed!, outer);
          await expectHeldPress(size, fixture, part, pressed!, outer);
        } finally {
          await commands.pointerRelease();
        }
      });
    });

    it('should draw an open trailing part as a pill', async () => {
      const fixture = await create(size, { shape: 'square' });
      const square = await squareOuter();
      fixture.split.toggleAttribute('open', true);

      await expectCorners(
        size,
        fixture,
        'trailing',
        fullOf(fixture.parts.trailing),
        (element) =>
          element === fixture.parts.trailing
            ? fullOf(element)
            : square(element),
      );
    });

    it('should keep an open trailing part a pill while it is pressed', async () => {
      const fixture = await create(size, { shape: 'square' });
      const square = await squareOuter();
      fixture.split.toggleAttribute('open', true);
      await press(fixture.parts.trailing);

      try {
        expect(fixture.parts.trailing.matches(':active'), 'pressed').toBe(true);
        expect(fixture.split.hasAttribute('open'), 'open').toBe(true);
        await expectCorners(
          size,
          fixture,
          'trailing',
          fullOf(fixture.parts.trailing),
          (element) =>
            element === fixture.parts.trailing
              ? fullOf(element)
              : square(element),
        );
      } finally {
        await commands.pointerRelease();
      }
    });
  });
});
