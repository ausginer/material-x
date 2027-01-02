/**
 * Content of any size in the `lead` and `trail` slots of `mx-text-field`,
 * `mx-multiline-text-field` and `mx-select`, such as an `mx-icon-button`
 * (#1400): it stands where an icon stands, and a field grows only for content
 * higher than its container. The three share the styles of their parts.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import '../../src/button/icon-button.ts';
import '../../src/icon/icon.ts';
import '../../src/select/select.ts';
import '../../src/text-field/multiline-text-field.ts';
import '../../src/text-field/text-field.ts';
import {
  centreOf,
  nextFrame,
  nextPaint,
  settleAnimations,
} from '../browser.ts';
import { enlargeText, restoreText } from '../enlarged-text.fixtures.ts';

type Tag = 'mx-text-field' | 'mx-multiline-text-field' | 'mx-select';
type Slot = 'lead' | 'trail';
type Field = HTMLElementTagNameMap[Tag];

/** Each slot of each field. An `mx-select` has the leading slot alone. */
const SLOTS = (
  [
    ['mx-text-field', 'lead'],
    ['mx-text-field', 'trail'],
    ['mx-multiline-text-field', 'lead'],
    ['mx-multiline-text-field', 'trail'],
    ['mx-select', 'lead'],
  ] as const
).flatMap(([tag, slot]) =>
  [false, true].map((outlined) => ({
    tag,
    slot,
    outlined,
    variant: outlined ? 'outlined' : 'filled',
  })),
);

const ICON = '<mx-icon>close</mx-icon>';
const BUTTON = `<mx-icon-button aria-label="Clear">${ICON}</mx-icon-button>`;
const BOX = '<div style="inline-size: 24px; block-size: 72px"></div>';

type FieldInit = Readonly<{
  tag: Tag;
  slot: Slot;
  outlined: boolean;
  style?: string;
}>;

async function renderField(
  { tag, slot, outlined, style = '' }: FieldInit,
  content: string,
): Promise<Field> {
  const field = document.createElement(tag);
  field.toggleAttribute('outlined', outlined);
  field.style.cssText = `inline-size: 300px; ${style}`;
  field.innerHTML = `
    <span slot="label">Name</span>
    ${content}
    ${tag === 'mx-select' ? '<mx-option>Ann</mx-option>' : ''}`;
  field.children[1]!.slot = slot;
  document.body.append(field);
  field.value = 'Ann';
  await nextPaint();
  await settleAnimations(field);

  return field;
}

type Places = Readonly<{
  /** The container's height. */
  height: number;
  top: number;
  bottom: number;
  middle: number;
  /** The top of the value's line. */
  value: number;
}>;

/** The box of an element. An `mx-icon-button` has no box of its own. */
function boxOf(element: Element): DOMRect {
  return (
    element.shadowRoot?.querySelector('button') ?? element
  ).getBoundingClientRect();
}

/** The places of the slot's content, from the container's top edge. */
function placesOf(field: Field, content = field.children[1]!): Places {
  const partOf = (selector: string) =>
    boxOf(field.shadowRoot!.querySelector(selector)!);
  const container = partOf('.notched-outline');
  const { top, bottom } = boxOf(content);

  return {
    height: container.height,
    top: top - container.top,
    bottom: bottom - container.top,
    middle: (top + bottom) / 2 - container.top,
    value: partOf('.input').top - container.top,
  };
}

async function expectButtonInIconPlace(init: FieldInit): Promise<void> {
  const button = placesOf(await renderField(init, BUTTON));
  const icon = placesOf(await renderField(init, ICON));

  expect(button.bottom - button.top, 'the height of the button').toBe(40);
  expect([button.middle, button.height]).toEqual([icon.middle, icon.height]);
}

describe.each(SLOTS)('$variant $tag with content in $slot (#1400)', (init) => {
  it('should have an icon in the middle of its container', async () => {
    const { middle, height } = placesOf(await renderField(init, ICON));

    expect(middle).toBe(height / 2);
  });

  it.each([
    ['its own height', ''],
    ['a container height of 40px', '--md-text-field-container-height: 40px'],
    ['a container height of 72px', '--md-text-field-container-height: 72px'],
  ])(
    'should have an icon button where an icon is, and be as high as with it, at %s',
    async (_, style) => {
      await expectButtonInIconPlace({ ...init, style });
    },
  );

  // Chromium alone enlarges the text here.
  describe.runIf(server.browser === 'chromium')('with enlarged text', () => {
    afterEach(restoreText);

    it('should have an icon button where an icon is, and be as high as with it, at 200%', async () => {
      await enlargeText(200);
      await expectButtonInIconPlace(init);
    });
  });

  it('should grow by a box higher than its container, and hold the whole box', async () => {
    const field = placesOf(await renderField(init, BOX));

    expect([field.height, field.top, field.bottom]).toEqual([72, 0, 72]);
  });

  it('should keep its value in place beside a box higher than its container', async () => {
    const field = placesOf(await renderField(init, BOX));
    const own = placesOf(await renderField(init, ICON));

    expect(field.value).toBe(own.value);
  });

  it('should hold a box higher than its container above its supporting text at a fixed height', async () => {
    const field = await renderField(
      { ...init, style: 'block-size: 56px' },
      BOX,
    );
    const support = document.createElement('span');
    support.slot = 'support';
    support.textContent = 'Support';
    field.append(support);
    await nextPaint();
    const { height, top, bottom } = placesOf(field);

    expect([height, top, bottom]).toEqual([72, 0, 72]);
    expect(placesOf(field, support).top).toBeGreaterThanOrEqual(height);
  });

  it('should have two icon buttons side by side where an icon is, and be as high as with it', async () => {
    const field = await renderField(init, BUTTON);
    const first = field.children[1]!;
    const second = first.cloneNode(true) as Element;
    first.after(second);
    await nextPaint();
    const icon = placesOf(await renderField(init, ICON));

    for (const button of [first, second]) {
      const { middle, height } = placesOf(field, button);

      expect([middle, height]).toEqual([icon.middle, icon.height]);
    }
    expect(boxOf(second).left).toBe(boxOf(first).right);
  });
});

describe.each(SLOTS.filter(({ tag }) => tag === 'mx-multiline-text-field'))(
  '$variant $tag 120px high with a box of 72px in $slot (#1400)',
  (init) => {
    it('should keep its height and start the box at its top edge', async () => {
      const style = '--md-text-field-container-height: 120px';
      const field = placesOf(await renderField({ ...init, style }, BOX));

      expect([field.height, field.top]).toEqual([120, 0]);
    });
  },
);

/** The room of a slot above and below its icon is no part of the icon. */
describe.each(SLOTS.filter(({ tag }) => tag !== 'mx-select'))(
  '$variant $tag pressed in the column of an icon in $slot (#1370)',
  (init) => {
    it.each([
      ['above', 'start', '9Ann'],
      ['below', 'end', 'Ann9'],
    ] as const)(
      'should put the caret by a press %s the icon at the %s',
      async (side, _, typed) => {
        const field = await renderField(init, ICON);
        const { top, bottom } = field
          .shadowRoot!.querySelector('.notched-outline')!
          .getBoundingClientRect();
        await commands.pointerPress(
          centreOf(field.children[1]!)[0],
          side === 'above' ? top + 3 : bottom - 3,
        );
        await commands.pointerRelease();
        await nextFrame();
        await userEvent.keyboard('9');

        expect(field.value).toBe(typed);
      },
    );
  },
);
