import { afterEach, describe, expect, it } from 'vitest';
import { commands } from 'vitest/browser';
import '../../src/button-group/button-group.ts';
import '../../src/button-group/connected-button-group.ts';
import '../../src/button/button.ts';
import '../../src/button/icon-button.ts';
import '../../src/button/split-button.ts';
import '../../src/icon/icon.ts';
import { nextFrame } from '../browser.ts';

/*
 * A group member's press target (`repo:RD-95` property 4): in a connected
 * group, whose members stand 2px apart, it is extended along the block axis
 * only, and in a standard group, whose between-space keeps the members apart,
 * along both.
 */

let listeners = new AbortController();

afterEach(async () => {
  listeners.abort();
  listeners = new AbortController();
  await commands.pointerRelease().catch(() => {});
});

/** Three `xsmall` narrow icon buttons, 28px by 32px, in a group. */
async function createGroup(
  tag: 'mx-button-group' | 'mx-connected-button-group',
): Promise<readonly HTMLElement[]> {
  const group = document.createElement(tag);
  group.setAttribute('size', 'xsmall');
  group.style.margin = '24px';

  for (const name of ['a', 'b', 'c']) {
    const button = document.createElement('mx-icon-button');
    button.setAttribute('width', 'narrow');
    button.setAttribute('aria-label', name);
    const icon = document.createElement('mx-icon');
    icon.textContent = 'add';
    button.append(icon);
    group.append(button);
  }

  document.body.append(group);
  await nextFrame();

  return [...group.children] as HTMLElement[];
}

/** An `xsmall` split button's leading and trailing parts. */
async function createSplitButton(): Promise<readonly HTMLElement[]> {
  const splitButton = document.createElement('mx-split-button');
  splitButton.setAttribute('size', 'xsmall');
  splitButton.textContent = 'Save';
  splitButton.style.margin = '24px';
  document.body.append(splitButton);
  await nextFrame();

  return ['leading', 'trailing'].map((part) =>
    splitButton.shadowRoot!.querySelector<HTMLElement>(`[part="${part}"]`)!,
  );
}

function boxOf(member: HTMLElement): DOMRect {
  return member.shadowRoot!.querySelector('.host')!.getBoundingClientRect();
}

/** A press at a viewport point, and the indexes of the members it clicks. */
async function pressAt(
  members: readonly HTMLElement[],
  x: number,
  y: number,
): Promise<readonly number[]> {
  const clicked: number[] = [];

  members.forEach((member, index) => {
    member.addEventListener(
      'click',
      () => {
        clicked.push(index);
      },
      { signal: listeners.signal },
    );
  });

  await commands.pointerPress(x, y);
  await commands.pointerRelease();
  await nextFrame();

  return clicked;
}

const CONNECTED = [
  [
    'three narrow icon buttons',
    () => createGroup('mx-connected-button-group'),
    [0, 1, 2],
  ],
  ['a split button', createSplitButton, [0, 1]],
] as const;

describe.each(CONNECTED)(
  'a connected button group of %s, xsmall',
  (_, create, indexes) => {
    describe.each(indexes)('its member %i', (index) => {
      it("should be activated by a press 1px inside its box's inline-start edge", async () => {
        const members = await create();
        const box = boxOf(members[index]!);

        expect(
          await pressAt(members, box.left + 1, box.top + box.height / 2),
        ).toStrictEqual([index]);
      });

      it("should be activated by a press 1px inside its box's inline-end edge", async () => {
        const members = await create();
        const box = boxOf(members[index]!);

        expect(
          await pressAt(members, box.right - 1, box.top + box.height / 2),
        ).toStrictEqual([index]);
      });

      it('should be activated by a press 7px above its box', async () => {
        const members = await create();
        const box = boxOf(members[index]!);

        expect(
          await pressAt(members, box.left + box.width / 2, box.top - 7),
        ).toStrictEqual([index]);
      });
    });
  },
);

describe.each([0, 1, 2])(
  'a standard button group of three narrow icon buttons, xsmall, its member %i',
  (index) => {
    it.each([
      ['7px outside its inline-start edge', (box: DOMRect) => box.left - 7],
      ['7px outside its inline-end edge', (box: DOMRect) => box.right + 7],
      [
        "1px inside its box's inline-start edge",
        (box: DOMRect) => box.left + 1,
      ],
      ["1px inside its box's inline-end edge", (box: DOMRect) => box.right - 1],
    ])('should be activated by a press %s', async (_, x) => {
      const members = await createGroup('mx-button-group');
      const box = boxOf(members[index]!);

      expect(
        await pressAt(members, x(box), box.top + box.height / 2),
      ).toStrictEqual([index]);
    });
  },
);
