/**
 * A page's own element that wraps a component and forwards its slots to it.
 * A forwarded slot is an assigned node of the component's slot also while
 * nothing fills it.
 */
import { internals } from '@ydinjs/core/element.js';
import { describe, expect, it } from 'vitest';
import { commands, server } from 'vitest/browser';
import '../src/chip/assist-chip.ts';
import '../src/chip/filter-chip.ts';
import '../src/chip/input-chip.ts';
import '../src/chip/suggestion-chip.ts';
import '../src/dialog/dialog.ts';
import '../src/list/list-button-item.ts';
import '../src/list/list-item.ts';
import '../src/list/list-link-item.ts';
import '../src/menu/menu-item.ts';
import '../src/navigation/navigation-rail.ts';
import '../src/search/search-bar.ts';
import '../src/search/search-view.ts';
import '../src/select/option.ts';
import '../src/select/select.ts';
import '../src/snackbar/snackbar.ts';
import '../src/switch/switch.ts';
import '../src/tabs/link-tab.ts';
import '../src/tabs/tab.ts';
import '../src/text-field/multiline-text-field.ts';
import '../src/text-field/text-field.ts';
import '../src/tooltip/rich-tooltip.ts';
import '../src/top-app-bar/top-app-bar.ts';
import { nextFrame } from './browser.ts';
import type { AccessibilityNode } from './support/accessibility-commands.node.ts';

/** The state of a slot without a name. */
const DEFAULT = 'default';

const FIELD_SLOTS = [
  'counter',
  'label',
  'lead',
  'prefix',
  'suffix',
  'support',
  'trail',
] as const;
const ITEM_SLOTS = [
  'actions',
  DEFAULT,
  'lead',
  'overline',
  'support',
  'trail',
] as const;

/** Each element that marks its slots, with the slots that it marks. */
const MARKED = [
  ['mx-assist-chip', ['icon']],
  ['mx-dialog', ['actions', 'close', DEFAULT, 'headline', 'icon']],
  ['mx-filter-chip', ['icon']],
  ['mx-input-chip', ['avatar', 'icon']],
  ['mx-link-tab', ['badge', DEFAULT, 'icon']],
  ['mx-list-button-item', ITEM_SLOTS],
  ['mx-list-item', ITEM_SLOTS],
  ['mx-list-link-item', ITEM_SLOTS],
  ['mx-menu-item', [DEFAULT, 'lead', 'support', 'trail']],
  ['mx-multiline-text-field', FIELD_SLOTS],
  ['mx-navigation-rail', [DEFAULT, 'fab', 'menu']],
  ['mx-option', [DEFAULT, 'lead', 'trail']],
  ['mx-rich-tooltip', ['action', 'subhead', 'supporting-text']],
  ['mx-search-bar', [DEFAULT, 'icon', 'trail']],
  ['mx-search-view', [DEFAULT, 'lead', 'trail']],
  ['mx-select', [DEFAULT, 'label', 'lead', 'support']],
  ['mx-snackbar', ['action', 'close', DEFAULT]],
  ['mx-suggestion-chip', ['icon']],
  ['mx-switch', ['selected-icon', 'unselected-icon']],
  ['mx-tab', ['badge', DEFAULT, 'icon']],
  ['mx-text-field', FIELD_SLOTS],
  ['mx-top-app-bar', [DEFAULT, 'lead', 'trail']],
] as const;

const FIELD_TAGS = [
  'mx-text-field',
  'mx-multiline-text-field',
  'mx-select',
] as const;

type Tag = (typeof MARKED)[number][0];

type Fixture = Readonly<{
  /** The page's outermost element, which takes the page's content. */
  wrapper: HTMLElement;
  element: HTMLElement;
}>;

function setSlot(element: Element, slot: string): void {
  if (slot !== DEFAULT) {
    element.slot = slot;
  }
}

/** Content of the page for `slot`. */
function createContent(slot: string): HTMLElement {
  const content = document.createElement('span');
  content.textContent = 'Named';
  setSlot(content, slot);

  return content;
}

/**
 * An element of `tag` inside `depth` wrappers, each of which forwards
 * `slots` to the next one. The outermost wrapper's slots have `fallback` as
 * their fallback content.
 */
function createWrapped(
  tag: Tag,
  slots: readonly string[],
  {
    depth = 1,
    fallback = '',
    outlined = false,
  }: Readonly<{ depth?: number; fallback?: string; outlined?: boolean }> = {},
): Fixture {
  const element = document.createElement(tag);
  element.toggleAttribute('outlined', outlined);
  let wrapper: HTMLElement = element;

  for (let level = 1; level <= depth; level += 1) {
    const forwarded = slots.map((name) => {
      const slot = document.createElement('slot');
      slot.name = name === DEFAULT ? '' : name;
      setSlot(slot, name);
      slot.textContent = level === depth ? fallback : '';

      return slot;
    });
    wrapper.append(...forwarded);
    const outer = document.createElement('div');
    outer.attachShadow({ mode: 'open' }).append(wrapper);
    wrapper = outer;
  }

  return { wrapper, element };
}

/** The slots of `slots` that `element` has marked as having content. */
function markedOf(element: HTMLElement, slots: readonly string[]): string[] {
  return slots.filter((slot) => element.matches(`:state(has-${slot})`));
}

function inputOf(field: HTMLElement): HTMLElement {
  return field.shadowRoot!.querySelector<HTMLElement>('.input')!;
}

/** The field's height, and the place of the value's line in the field. */
function readLayout(
  field: HTMLElement,
): Readonly<{ height: number; start: number; line: readonly number[] }> {
  const box = field.getBoundingClientRect();
  const line = inputOf(field).getBoundingClientRect();

  return {
    height: box.height,
    start: line.left - box.left,
    line: [line.top - box.top, line.bottom - box.top],
  };
}

describe.each(MARKED)(
  '%s in a wrapper that forwards its slots',
  (tag, slots) => {
    it('should mark no slot while the forwarded slots are empty', async () => {
      const { wrapper, element } = createWrapped(tag, slots);
      document.body.append(wrapper);
      await nextFrame();

      expect(markedOf(element, slots)).toEqual([]);
    });

    it('should mark each slot while the forwarded slots have content', async () => {
      const { wrapper, element } = createWrapped(tag, slots);
      wrapper.append(...slots.map(createContent));
      document.body.append(wrapper);
      await nextFrame();

      expect(markedOf(element, slots)).toEqual(slots);
    });
  },
);

describe.each(FIELD_TAGS)('%s in a wrapper', (tag) => {
  describe.each([
    ['filled', false],
    ['outlined', true],
  ] as const)('%s', (_, outlined) => {
    it.each(['label', 'lead', 'support'])(
      'should have the layout of a field without %s while the forwarded slot is empty',
      async (slot) => {
        const plain = createWrapped(tag, [], { outlined });
        const forwarded = createWrapped(tag, [slot], { outlined });
        document.body.append(plain.wrapper, forwarded.wrapper);
        await nextFrame();

        expect(readLayout(forwarded.element)).toEqual(
          readLayout(plain.element),
        );
      },
    );
  });

  it.each([1, 2])(
    'should follow a label that is added and removed through %i wrappers',
    async (depth) => {
      const { wrapper, element } = createWrapped(tag, ['label'], { depth });
      const label = createContent('label');
      document.body.append(wrapper);
      await nextFrame();
      const lines = [readLayout(element).line];

      wrapper.append(label);
      await nextFrame();
      lines.push(readLayout(element).line);

      label.remove();
      await nextFrame();
      lines.push(readLayout(element).line);

      expect(lines).toEqual([
        [16, 40],
        [24, 48],
        [16, 40],
      ]);
    },
  );

  it('should follow fallback text that the forwarded slot gets and loses', async () => {
    const { wrapper, element } = createWrapped(tag, ['label']);
    const forwarded = element.querySelector('slot')!;
    document.body.append(wrapper);
    await nextFrame();
    const lines = [readLayout(element).line];

    forwarded.textContent = 'Named';
    await nextFrame();
    lines.push(readLayout(element).line);

    forwarded.textContent = '';
    await nextFrame();
    lines.push(readLayout(element).line);

    expect(lines).toEqual([
      [16, 40],
      [24, 48],
      [16, 40],
    ]);
  });
});

/** The first text field or combobox in the tree of `node`. */
function findControl(node: AccessibilityNode): AccessibilityNode | undefined {
  if (['textbox', 'combobox'].includes(node.role)) {
    return node;
  }

  for (const child of node.children) {
    const found = findControl(child);

    if (found) {
      return found;
    }
  }

  return undefined;
}

describe.each(FIELD_TAGS)('%s with a label that a wrapper forwards', (tag) => {
  const WAYS = [
    ['an element', ''],
    ['fallback text alone', 'Named'],
  ] as const;

  async function render(fallback: string): Promise<HTMLElement> {
    const { wrapper, element } = createWrapped(tag, ['label'], { fallback });
    wrapper.id = 'wrapper';

    if (!fallback) {
      wrapper.append(createContent('label'));
    }

    document.body.append(wrapper);
    await nextFrame();

    return element;
  }

  it.each(WAYS)(
    'should have the line below the label with %s',
    async (_, fallback) => {
      expect(readLayout(await render(fallback)).line).toEqual([24, 48]);
    },
  );

  // The command reads Chromium's own tree.
  it.runIf(server.browser === 'chromium').each(WAYS)(
    'should name the control with %s',
    async (_, fallback) => {
      await render(fallback);

      expect(
        findControl(await commands.readAccessibilityTree('#wrapper'))?.name,
      ).toBe('Named');
    },
  );
});

describe.each(['mx-text-field', 'mx-multiline-text-field'] as const)(
  '%s ARIA in a wrapper',
  (tag) => {
    it.each([
      ['label', 'aria-labelledby'],
      ['support', 'aria-describedby'],
      ['counter', 'aria-describedby'],
    ])(
      'should give the input a reference to %s only while the forwarded slot has content',
      async (slot, attribute) => {
        const { wrapper, element } = createWrapped(tag, [slot]);
        const content = createContent(slot);
        document.body.append(wrapper);
        await nextFrame();
        const values = [inputOf(element).getAttribute(attribute)];

        wrapper.append(content);
        await nextFrame();
        values.push(inputOf(element).getAttribute(attribute));

        content.remove();
        await nextFrame();
        values.push(inputOf(element).getAttribute(attribute));

        expect(values).toEqual([null, slot, null]);
      },
    );
  },
);

describe('mx-select ARIA in a wrapper', () => {
  it.each([
    ['label', 'ariaLabelledByElements'],
    ['support', 'ariaDescribedByElements'],
  ] as const)(
    'should refer to the forwarded %s slot only while it has content',
    async (slot, property) => {
      const { wrapper, element } = createWrapped('mx-select', [slot]);
      const content = createContent(slot);
      const innards = internals(element as HTMLElementTagNameMap['mx-select']);
      document.body.append(wrapper);
      await nextFrame();
      const values = [innards[property]];

      wrapper.append(content);
      await nextFrame();
      values.push(innards[property]);

      content.remove();
      await nextFrame();
      values.push(innards[property]);

      expect(values).toEqual([null, [element.querySelector('slot')], null]);
    },
  );
});

describe.each(['mx-list-button-item', 'mx-list-link-item'] as const)(
  '%s in a wrapper that forwards actions',
  (tag) => {
    /** Presses the item's own padding, and counts the item's clicks. */
    async function pressPadding(
      contents: readonly HTMLElement[],
    ): Promise<number> {
      const { wrapper, element } = createWrapped(tag, ['actions']);
      let clicks = 0;
      element.append('Label');
      element.style.display = 'block';
      element.style.paddingInlineEnd = '40px';
      element.addEventListener('click', (event) => {
        event.preventDefault();
        clicks += 1;
      });
      wrapper.style.inlineSize = '360px';
      wrapper.append(...contents);
      document.body.append(wrapper);
      await nextFrame();

      const { right, top, height } = element.getBoundingClientRect();
      await commands.pointerPress(right - 10, top + height / 2);
      await commands.pointerRelease();

      return clicks;
    }

    it('should fire its click on a press on its padding while actions is empty', async () => {
      expect(await pressPadding([])).toBe(1);
    });

    it('should fire no click on a press on its padding while actions has content', async () => {
      expect(await pressPadding([createContent('actions')])).toBe(0);
    });
  },
);
