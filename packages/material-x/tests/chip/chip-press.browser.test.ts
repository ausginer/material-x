/**
 * `repo:RD-287` property 5: what moves the corners of a filter chip and of an
 * input chip. A press moves them, by a pointer or by `Space` held, and the
 * input chip's remove button isn't the chip's press. A change of the corners at
 * rest is a transition, which joins a press without a jump, and the first frame
 * has the corners at rest.
 *
 * The rows with the values of Material's tokens are in
 * `chip.spec.browser.test.ts`, and those under reduced motion in
 * `tests/reduced-motion.browser.test.ts`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import '../../src/chip/filter-chip.ts';
import '../../src/chip/input-chip.ts';
import {
  centreOf,
  nextFrame,
  nextPaint,
  settleAnimations,
  slotChanged,
} from '../browser.ts';
import {
  cornersOf,
  pressesOf,
  pressOf,
  seek,
  targetOf,
  transitionOf,
} from '../list/list-item-press.fixtures.ts';

const AVATAR = '<span slot="avatar"></span>';

/** Each chip whose press moves its corners. */
const CHIPS = [
  ['a filter chip', '<mx-filter-chip>Label</mx-filter-chip>'],
  ['a selected filter chip', '<mx-filter-chip selected>Label</mx-filter-chip>'],
  [
    'an input chip',
    '<mx-input-chip removelabel="Remove">A longer label</mx-input-chip>',
  ],
  [
    'an input chip with an avatar',
    `<mx-input-chip removelabel="Remove">${AVATAR}A longer label</mx-input-chip>`,
  ],
] as const;

/** The input chips whose remove button is pressed. */
const REMOVABLE_CHIPS = [
  [
    'an input chip',
    '<mx-input-chip removelabel="Remove">A longer label</mx-input-chip>',
  ],
  [
    'a remove-only input chip',
    '<mx-input-chip removeonly removelabel="Remove">A longer label</mx-input-chip>',
  ],
] as const;

type ChipElement = HTMLElement & { disabled: boolean };

/** Inserts `html`, whose chip hasn't drawn a frame yet. */
function insert(html: string): ChipElement {
  const fixture = document.createElement('div');
  fixture.style.cssText = 'padding: 40px';
  fixture.innerHTML = html;
  document.body.append(fixture);

  return fixture.firstElementChild as ChipElement;
}

async function mountChip(html: string): Promise<ChipElement> {
  const chip = insert(html);
  await slotChanged();
  await nextFrame();
  await settleAnimations(chip);

  return chip;
}

/** The element that draws the chip's container: the button, or the input chip's host. */
function boxOf(chip: HTMLElement): HTMLElement {
  return chip.shadowRoot!.querySelector<HTMLElement>('.host') ?? chip;
}

/** The chip's button: the filter chip's only one, the input chip's primary one. */
function buttonOf(chip: HTMLElement): HTMLElement {
  return chip.shadowRoot!.querySelector<HTMLElement>('[part="impl"]')!;
}

function removeButtonOf(chip: HTMLElement): HTMLElement {
  return chip.shadowRoot!.querySelector<HTMLElement>('[part="remove"]')!;
}

/** Holds the pointer on the chip's button, outside the remove button's target. */
async function pressButton(chip: HTMLElement): Promise<void> {
  const { left, top, height } = buttonOf(chip).getBoundingClientRect();
  await commands.pointerPress(left + 16, top + height / 2);
}

/** The corner of the chip's box, once its animations have ended. */
async function settledCornerOf(chip: HTMLElement): Promise<number> {
  await settleAnimations(chip);

  return cornersOf(boxOf(chip))[0]!;
}

afterEach(async () => {
  await userEvent.keyboard('{/ }');
  await commands.pointerRelease().catch(() => {});
  document.body.replaceChildren();
});

describe.each(CHIPS)('the press of %s', (_, html) => {
  it('should move the corners while Space is held, and back at its release', async () => {
    const chip = await mountChip(html);
    const rest = await settledCornerOf(chip);

    buttonOf(chip).focus();
    await userEvent.keyboard('{ >}');
    const pressed = {
      target: targetOf(boxOf(chip)),
      corner: await settledCornerOf(chip),
    };
    await userEvent.keyboard('{/ }');

    expect(pressed.target).toBe(1);
    expect(pressed.corner).toBeLessThan(rest - 1);
    await expect(settledCornerOf(chip)).resolves.toBe(rest);
  });

  it('should start no press at Enter', async () => {
    const chip = await mountChip(html);

    buttonOf(chip).focus();
    await userEvent.keyboard('{Enter>}');
    const target = targetOf(boxOf(chip));
    await userEvent.keyboard('{/Enter}');

    expect([target, targetOf(boxOf(chip))]).toEqual([null, null]);
  });

  it('should hold the press while the pointer is held off the chip, until its release', async () => {
    const chip = await mountChip(html);

    await pressButton(chip);
    await commands.pointerMove(5, 5, 4);
    await nextFrame();
    const held = targetOf(boxOf(chip));
    await commands.pointerRelease();
    await nextFrame();

    expect([held, targetOf(boxOf(chip))]).toEqual([1, 0]);
  });

  it('should start no press while disabled', async () => {
    const chip = await mountChip(html);
    chip.disabled = true;
    await nextFrame();

    await pressButton(chip);

    expect(targetOf(boxOf(chip))).toBeNull();
  });

  it('should end the press when the chip becomes disabled', async () => {
    const chip = await mountChip(html);

    await pressButton(chip);
    const held = targetOf(boxOf(chip));
    chip.disabled = true;

    expect([held, targetOf(boxOf(chip))]).toEqual([1, 0]);
  });

  // The frames show that the press moves an element that has a box: Firefox
  // doesn't update an animation of one without a box at each frame
  // (`repo:RD-168` property 1).
  it('should draw corners between the two ends in successive frames', async () => {
    const chip = await mountChip(html);
    const box = boxOf(chip);
    const rest = await settledCornerOf(chip);
    const drawn = new Set<number>();

    await pressButton(chip);
    const press = pressOf(box);

    // The press may end before the chip has drawn enough frames of it on a busy
    // machine, so it runs at a tenth of its speed.
    press.updatePlaybackRate(0.1);
    await press.ready;

    for (let frame = 0; frame < 12; frame += 1) {
      // oxlint-disable-next-line no-await-in-loop -- one frame after another
      await nextFrame();
      drawn.add(cornersOf(box)[0]!);
    }

    const pressed = await settledCornerOf(chip);

    expect(
      [...drawn].filter((corner) => corner < rest && corner > pressed).length,
    ).toBeGreaterThan(3);
  });
});

describe.each(REMOVABLE_CHIPS)('the remove button of %s', (_, html) => {
  it('should start no press of the chip while the pointer is held on it', async () => {
    const chip = await mountChip(html);
    const rest = cornersOf(chip);

    await commands.pointerPress(...centreOf(removeButtonOf(chip)));
    await nextFrame();

    expect([pressesOf(chip), cornersOf(chip)]).toEqual([[], rest]);
  });

  it('should start no press of the chip while Space is held on it', async () => {
    const chip = await mountChip(html);
    const rest = cornersOf(chip);

    removeButtonOf(chip).focus();
    await userEvent.keyboard('{ >}');
    await nextFrame();

    expect([pressesOf(chip), cornersOf(chip)]).toEqual([[], rest]);
  });
});

describe('a press that selects a filter chip', () => {
  /** A filter chip whose page toggles `selected` at its `change`. */
  async function mountToggled(attributes: string) {
    const chip = await mountChip(
      `<mx-filter-chip ${attributes}>Label</mx-filter-chip>`,
    );
    chip.addEventListener('change', () => {
      chip.toggleAttribute('selected');
    });

    return chip;
  }

  /** What a change of `selected` changes at once. */
  function lookOf(chip: HTMLElement) {
    const box = boxOf(chip);
    const { backgroundColor, color, borderTopWidth } = getComputedStyle(box);

    return {
      width: box.getBoundingClientRect().width,
      check: chip.shadowRoot!.querySelector('.check')!.getClientRects().length,
      backgroundColor,
      color,
      borderTopWidth,
    };
  }

  it.each([
    ['unselected', ''],
    ['selected', 'selected'],
  ])(
    'should move the corners from where the press left them to the new ones at rest, from %s',
    async (_, attributes) => {
      const chip = await mountToggled(attributes);
      const box = boxOf(chip);
      await pressButton(chip);
      // In the middle of the press, where a jump of the corner at rest shows.
      seek(pressOf(box), 60);
      const before = cornersOf(box)[0]!;

      await commands.pointerRelease();
      await nextFrame();
      const roundness = transitionOf(box, '--_roundness');
      expect(roundness, 'the transition at rest').toBeDefined();
      const motion = [pressOf(box), roundness!];

      for (const animation of motion) {
        seek(animation, 0);
      }

      const start = cornersOf(box)[0]!;

      for (const animation of motion) {
        seek(animation, 60);
      }

      const middle = cornersOf(box)[0]!;
      const end = await settledCornerOf(chip);

      expect(Math.abs(start - before)).toBeLessThan(0.1);
      expect([middle, end]).not.toContain(start);
      expect(Math.abs(middle - end)).toBeGreaterThan(0.1);
    },
  );

  it.each([
    ['unselected', ''],
    ['selected', 'selected'],
  ])(
    'should draw the final colors, checkmark and width in the next frame, from %s',
    async (_, attributes) => {
      const chip = await mountToggled(attributes);
      const before = lookOf(chip);

      await pressButton(chip);
      await commands.pointerRelease();
      await nextFrame();
      const next = lookOf(chip);
      await settleAnimations(chip);

      expect(next).not.toEqual(before);
      expect(next).toEqual(lookOf(chip));
    },
  );
});

describe('the first frame', () => {
  it.each([
    [
      'a selected filter chip',
      '<mx-filter-chip selected>Label</mx-filter-chip>',
    ],
    [
      'an input chip with an avatar',
      `<mx-input-chip removelabel="Remove">${AVATAR}Label</mx-input-chip>`,
    ],
  ])(
    'should draw the corners of %s at rest, with no running animation',
    async (_, html) => {
      const chip = insert(html);
      const box = boxOf(chip);

      await nextFrame();
      const first = { corners: cornersOf(box), motion: box.getAnimations() };
      await nextPaint();
      const second = { corners: cornersOf(box), motion: box.getAnimations() };
      const half = box.getBoundingClientRect().height / 2;
      const atRest = { corners: [half, half, half, half], motion: [] };

      expect([first, second]).toEqual([atRest, atRest]);
    },
  );
});
