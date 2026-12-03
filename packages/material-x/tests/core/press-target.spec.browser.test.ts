import { describe, expect, it } from 'vitest';
import '../../src/button-group/connected-button-group.ts';
import '../../src/button/button.ts';
import { nextFrame } from '../browser.ts';
import { boxOf, CASES, render, type Case } from '../press-target.fixtures.ts';

/*
 * The press target's box (`repo:RD-95` property 2): at least the control's
 * box and at least 48px in each axis, centred on the control's box. In a
 * connected group, its inline size is the member's (property 4).
 */

/**
 * The press target's least size in each axis, in px.
 *
 * source: `repo:RD-95` property 2, on the spec pages' measurements tables,
 *   the switch's and the checkbox's, which give a 48dp target.
 * reviewed: 2026-12-03
 * reason: no token of the store gives a target size for these controls.
 */
const PRESS_TARGET_SIZE = 48;

type Box = Readonly<{
  width: number;
  height: number;
  centreX: number;
  centreY: number;
}>;

function measure(element: Element): Box {
  const { left, top, width, height } = element.getBoundingClientRect();

  return {
    width,
    height,
    centreX: left + width / 2,
    centreY: top + height / 2,
  };
}

/**
 * The coarsest layout unit of the three engines, Firefox's 1/60px. A text
 * button's box is a fractional width, and the engine rounds the target's
 * insets to its layout unit, so the two can differ by one unit.
 */
const LAYOUT_UNIT = 1 / 60;

/** Each of the box's measures is within one layout unit of the expected. */
function expectBox(actual: Box, expected: Box): void {
  for (const key of ['width', 'height', 'centreX', 'centreY'] as const) {
    expect(
      Math.abs(actual[key] - expected[key]),
      `${key}: ${actual[key]} against ${expected[key]}`,
    ).toBeLessThanOrEqual(LAYOUT_UNIT);
  }
}

function targetOf(element: HTMLElement): HTMLElement {
  return element.shadowRoot!.querySelector<HTMLElement>('.press-target')!;
}

/** The target's box for a control's box, with or without inline extension. */
function expectedTarget(box: Box, extendsInline = true): Box {
  return {
    width: extendsInline ? Math.max(box.width, PRESS_TARGET_SIZE) : box.width,
    height: Math.max(box.height, PRESS_TARGET_SIZE),
    centreX: box.centreX,
    centreY: box.centreY,
  };
}

describe('press target box', () => {
  it.each(CASES.map((test): [string, Case] => [test.name, test]))(
    '%s: should be the larger of its box and 48px in each axis, centred on its box',
    (_, test) => {
      const element = render(test);

      expectBox(
        measure(targetOf(element)),
        expectedTarget(measure(boxOf(element, test.kind))),
      );
    },
  );

  // The button's block size is at most its size's container height, so the
  // 64px override is read at `large`.
  describe.each([
    ['24px', null],
    ['64px', 'large'],
  ] as const)('with --md-button-container-height at %s', (height, size) => {
    function create(): HTMLElement {
      const button = document.createElement('mx-button');

      if (size) {
        button.setAttribute('size', size);
      }

      button.textContent = 'G';
      button.style.setProperty('--md-button-container-height', height);
      button.style.margin = '24px';
      document.body.append(button);

      return button;
    }

    it('should draw its box at that height', () => {
      expect(measure(boxOf(create(), 'button')).height).toBe(
        parseFloat(height),
      );
    });

    it('should stay centred and be the larger of 48px and the box', () => {
      const button = create();

      expectBox(
        measure(targetOf(button)),
        expectedTarget(measure(boxOf(button, 'button'))),
      );
    });
  });

  it('should be as wide as each member in a connected group', async () => {
    const group = document.createElement('mx-connected-button-group');
    group.setAttribute('size', 'xsmall');
    group.style.margin = '24px';

    for (const text of ['A', 'B']) {
      const button = document.createElement('mx-button');
      button.textContent = text;
      group.append(button);
    }

    document.body.append(group);
    await nextFrame();
    const members = [...group.children] as HTMLElement[];

    for (const member of members) {
      expectBox(
        measure(targetOf(member)),
        expectedTarget(measure(boxOf(member, 'button')), false),
      );
    }
  });
});
