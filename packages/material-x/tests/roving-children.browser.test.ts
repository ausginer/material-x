import { describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import '../src/button-group/connected-button-group.ts';
import '../src/button/button.ts';
import '../src/button/icon-button.ts';
import '../src/button/link-button.ts';
import '../src/button/link-icon-button.ts';
import '../src/button/switch-button.ts';
import '../src/button/switch-icon-button.ts';
import '../src/carousel/carousel-button-item.ts';
import '../src/carousel/carousel-link-item.ts';
import '../src/carousel/carousel.ts';
import '../src/chip/assist-chip.ts';
import '../src/chip/chip-set.ts';
import '../src/chip/filter-chip.ts';
import '../src/chip/input-chip.ts';
import '../src/chip/suggestion-chip.ts';
import '../src/tabs/link-tab.ts';
import '../src/tabs/link-tabs.ts';
import '../src/tabs/tab.ts';
import '../src/tabs/tabs.ts';
import '../src/toolbar/docked-toolbar.ts';
import { nextFrame } from './browser.ts';
import { TAB } from './focus-indicator.ts';

// A parent with one tab stop doesn't observe its children. Each child reports
// its own `hidden` and `disabled`, and the parent then moves the tab stop
// (`repo:RD-207` property 4, `repo:RD-230` property 6).

type Family = Readonly<{ parent: string; child: string }>;

const BUTTONS_AND_CHIPS: readonly Family[] = [
  { parent: 'mx-carousel', child: 'mx-carousel-button-item' },
  { parent: 'mx-carousel', child: 'mx-carousel-link-item' },
  { parent: 'mx-docked-toolbar', child: 'mx-button' },
  { parent: 'mx-docked-toolbar', child: 'mx-icon-button' },
  { parent: 'mx-docked-toolbar', child: 'mx-link-button' },
  { parent: 'mx-docked-toolbar', child: 'mx-link-icon-button' },
  { parent: 'mx-connected-button-group', child: 'mx-switch-button' },
  { parent: 'mx-connected-button-group', child: 'mx-switch-icon-button' },
  { parent: 'mx-chip-set', child: 'mx-assist-chip' },
  { parent: 'mx-chip-set', child: 'mx-filter-chip' },
  { parent: 'mx-chip-set', child: 'mx-input-chip' },
  { parent: 'mx-chip-set', child: 'mx-suggestion-chip' },
];

// A tab has no `disabled`.
const TABS: readonly Family[] = [
  { parent: 'mx-tabs', child: 'mx-tab' },
  { parent: 'mx-link-tabs', child: 'mx-link-tab' },
];

const CASES: ReadonlyArray<Family & Readonly<{ attribute: string }>> = [
  ...[...BUTTONS_AND_CHIPS, ...TABS].map((family) => ({
    ...family,
    attribute: 'hidden',
  })),
  ...BUTTONS_AND_CHIPS.map((family) => ({ ...family, attribute: 'disabled' })),
];

/**
 * A parent with three children, and `enter`, which moves focus into it with Tab
 * from the control before it and returns the element that then has focus.
 */
async function mount({ parent: parentTag, child }: Family) {
  const before = document.createElement('button');
  const parent = document.createElement(parentTag);
  const children = ['a', 'b', 'c'].map((name) => {
    const element = document.createElement(child);
    element.setAttribute('aria-label', name);
    element.setAttribute('value', name);

    if (child.includes('link')) {
      element.setAttribute('href', `#${name}`);
    }

    element.textContent = name;
    return element;
  });

  parent.setAttribute('aria-label', 'Parent');
  parent.append(...children);
  document.body.append(before, parent);
  await nextFrame();

  return {
    parent,
    children,
    enter: async () => {
      before.focus();
      await userEvent.keyboard(TAB);
      return document.activeElement;
    },
  };
}

describe('a parent with one tab stop', () => {
  it.each(CASES)(
    'should be entered at the next $child of $parent while the first has $attribute, and at the first again after it',
    async (family) => {
      const { children, enter } = await mount(family);
      const entered = [await enter()];

      children[0]!.toggleAttribute(family.attribute, true);
      await nextFrame();
      entered.push(await enter());

      // Focus chose the second child, and would keep the tab stop there. A new
      // child in its place was never focused.
      children[1]!.replaceWith(children[1]!.cloneNode(true));
      await nextFrame();
      children[0]!.toggleAttribute(family.attribute, false);
      await nextFrame();
      entered.push(await enter());

      expect(entered).toEqual([children[0], children[1], children[0]]);
    },
  );

  it.each(CASES)(
    'should be entered at the next $child of $parent when the first got $attribute while the parent was out of the document',
    async (family) => {
      const { parent, children, enter } = await mount(family);

      parent.remove();
      children[0]!.toggleAttribute(family.attribute, true);
      await nextFrame();
      document.body.append(parent);
      await nextFrame();

      expect(await enter()).toBe(children[1]);
    },
  );
});
