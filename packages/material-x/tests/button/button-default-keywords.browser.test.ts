import { afterEach, describe, expect, it } from 'vitest';
import '../../src/button-group/button-group.ts';
import '../../src/button-group/connected-button-group.ts';
import '../../src/button/button.ts';
import '../../src/button/icon-button.ts';
import '../../src/button/link-button.ts';
import '../../src/button/link-icon-button.ts';
import '../../src/button/split-button.ts';
import '../../src/button/switch-button.ts';
import '../../src/button/switch-icon-button.ts';
import { slotChanged } from '../browser.ts';

// The default look of the button family's colour, size and shape has a
// keyword, which draws what the attribute's absence draws, and which wins over
// a group's value as any other value of the button's own does (#802).

const ELEMENTS = [
  'mx-button',
  'mx-icon-button',
  'mx-link-button',
  'mx-link-icon-button',
  'mx-split-button',
  'mx-switch-button',
  'mx-switch-icon-button',
] as const;

const GROUPS = ['mx-button-group', 'mx-connected-button-group'] as const;

/** Each default's keyword, and a group's value other than the default. */
const KEYWORDS = [
  { attr: 'color', keyword: 'filled', group: 'tonal' },
  { attr: 'size', keyword: 'small', group: 'large' },
  { attr: 'shape', keyword: 'round', group: 'square' },
] as const;

afterEach(() => {
  document.body.replaceChildren();
});

/** Creates the element with `attributes`, a label and, for a link, an `href`. */
function createElement(
  name: string,
  attributes: Readonly<Record<string, string>> = {},
): HTMLElement {
  const element = document.createElement(name);

  for (const [attr, value] of Object.entries(attributes)) {
    element.setAttribute(attr, value);
  }

  if (name.startsWith('mx-link')) {
    element.setAttribute('href', '#button-default-keywords');
  }

  element.textContent = name.includes('icon') ? 'add' : 'Button';

  return element;
}

/**
 * The containers of the element: its native element, or a split button's two
 * inner buttons' native elements.
 */
function getContainers(element: HTMLElement): readonly HTMLElement[] {
  const root = element.shadowRoot!;
  const inner = root.querySelectorAll<HTMLElement>('.lead, .tail');
  const hosts = inner.length > 0 ? [...inner] : [element];

  return hosts.map((host) =>
    host.shadowRoot!.querySelector<HTMLElement>('.host')!,
  );
}

/** The background colour, the height and the corner radii of each container. */
function readLook(element: HTMLElement) {
  return getContainers(element).map((container) => {
    const style = getComputedStyle(container);

    return [
      style.backgroundColor,
      style.height,
      style.borderStartStartRadius,
      style.borderStartEndRadius,
      style.borderEndStartRadius,
      style.borderEndEndRadius,
    ];
  });
}

describe.each(ELEMENTS)('%s', (name) => {
  it.each(KEYWORDS)(
    'should look as without $attr with $attr="$keyword" (#802)',
    ({ attr, keyword }) => {
      const withKeyword = createElement(name, { [attr]: keyword });
      const without = createElement(name);
      document.body.append(withKeyword, without);

      expect(readLook(withKeyword)).toEqual(readLook(without));
    },
  );
});

describe.each(GROUPS)('mx-button in %s', (groupName) => {
  it.each(KEYWORDS)(
    'should look as an mx-button without $attr outside a group with $attr="$keyword" in a group with $group (#802)',
    async ({ attr, keyword, group: groupValue }) => {
      const group = document.createElement(groupName);
      group.setAttribute(attr, groupValue);
      const button = createElement('mx-button', { [attr]: keyword });
      group.append(button);
      const alone = createElement('mx-button');
      document.body.append(group, alone);
      await slotChanged();

      expect(readLook(button)).toEqual(readLook(alone));
    },
  );
});
