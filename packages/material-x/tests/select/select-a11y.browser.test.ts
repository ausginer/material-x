/**
 * The select's accessibility. The tree rows read Chromium's own tree by CDP,
 * and run in Chromium only. The rows of the platform's APIs run in every
 * engine.
 */
import { internals } from '@ydinjs/core/element.js';
import { afterEach, describe, expect, it } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import type Option from '../../src/select/option.ts';
import '../../src/select/select.ts';
import type Select from '../../src/select/select.ts';
import { nextFrame } from '../browser.ts';
import type { AccessibilityNode } from '../support/accessibility-commands.node.ts';

const isChromium = server.browser === 'chromium';

type Fixture = Readonly<{
  wrap: HTMLElement;
  select: Select;
}>;

/**
 * A select of three options, the second selected and the third disabled, in a
 * named group, which the tree reads from.
 */
function createFixture(
  html = '<mx-select value="Banana"><span slot="label">Fruit</span></mx-select>',
): Fixture {
  const wrap = document.createElement('div');
  wrap.id = 'wrap';
  wrap.setAttribute('role', 'group');
  wrap.setAttribute('aria-label', 'Wrap');
  wrap.innerHTML = html;
  document.body.append(wrap);

  const select = wrap.querySelector('mx-select')!;
  select.append(
    ...['Apple', 'Banana', 'Cherry'].map((label) => {
      const option = document.createElement('mx-option');
      option.textContent = label;
      option.toggleAttribute('disabled', label === 'Cherry');
      return option;
    }),
  );

  return { wrap, select };
}

function optionNamed(select: Select, name: string): Option {
  return [...select.querySelectorAll('mx-option')].find(
    (option) => option.textContent === name,
  )!;
}

/** The nodes from `node` to the first one with `role`, both included. */
function pathTo(
  node: AccessibilityNode,
  role: string,
): AccessibilityNode[] | undefined {
  if (node.role === role) {
    return [node];
  }

  for (const child of node.children) {
    const path = pathTo(child, role);

    if (path) {
      return [node, ...path];
    }
  }

  return undefined;
}

function find(node: AccessibilityNode, role: string): AccessibilityNode[] {
  return [
    ...(node.role === role ? [node] : []),
    ...node.children.flatMap((child) => find(child, role)),
  ];
}

async function readTree(): Promise<AccessibilityNode> {
  await nextFrame();
  return await commands.readAccessibilityTree('#wrap');
}

async function combobox(): Promise<AccessibilityNode> {
  const [node] = find(await readTree(), 'combobox');
  return node!;
}

async function open(select: Select): Promise<void> {
  select.focus();
  await userEvent.keyboard('{ArrowDown}');
}

afterEach(() => {
  document.body.replaceChildren();
});

describe.runIf(isChromium)('mx-select accessibility tree', () => {
  it.each([
    [
      'a host aria-label',
      '<mx-select aria-label="Named" value="Banana"></mx-select>',
    ],
    [
      'a <label for>',
      '<label for="s">Named</label><mx-select id="s" value="Banana"></mx-select>',
    ],
    [
      'a wrapping <label>',
      '<label>Named <mx-select value="Banana"></mx-select></label>',
    ],
    [
      'the label slot',
      '<mx-select value="Banana"><span slot="label">Named</span></mx-select>',
    ],
  ])('should be one combobox named by %s', async (_, html) => {
    createFixture(html);

    const tree = await readTree();
    const comboboxes = find(tree, 'combobox');

    expect(comboboxes.map(({ name }) => name)).toEqual(['Named']);
  });

  it.each([
    ['a host aria-label', '<mx-select aria-label="Named"></mx-select>'],
    [
      'the label slot',
      '<mx-select><span slot="label">Named</span></mx-select>',
    ],
  ])(
    'should have no generic node between the combobox and its parent with %s',
    async (_, html) => {
      createFixture(html);

      const path = pathTo(await readTree(), 'combobox')!;

      expect(path.map(({ role }) => role)).toEqual(['group', 'combobox']);
    },
  );

  it('should take a host aria-label over the label slot', async () => {
    createFixture(
      '<mx-select aria-label="Host"><span slot="label">Slot</span></mx-select>',
    );

    expect((await combobox()).name).toBe('Host');
  });

  it('should take a host aria-labelledby over a host aria-label', async () => {
    createFixture(
      '<span id="ref">Referenced</span><mx-select aria-labelledby="ref" aria-label="Host"><span slot="label">Slot</span></mx-select>',
    );

    expect((await combobox()).name).toBe('Referenced');
  });

  it('should take the label slot over a <label>', async () => {
    createFixture(
      '<label for="s">Label</label><mx-select id="s"><span slot="label">Slot</span></mx-select>',
    );

    expect((await combobox()).name).toBe('Slot');
  });

  it('should have the selected option’s label as its value while closed', async () => {
    const { select } = createFixture();
    const support = document.createElement('span');
    support.slot = 'support';
    support.textContent = 'Support';
    select.append(support);

    expect((await combobox()).value).toBe('Banana');
  });

  it('should have the selected option’s label as its value while open', async () => {
    const { select } = createFixture();
    const support = document.createElement('span');
    support.slot = 'support';
    support.textContent = 'Support';
    select.append(support);

    await open(select);

    expect((await combobox()).value).toBe('Banana');
  });

  it('should be collapsed while closed', async () => {
    createFixture();

    expect((await combobox()).properties['expanded']).toBe(false);
  });

  it('should be expanded while open', async () => {
    const { select } = createFixture();

    await open(select);

    expect((await combobox()).properties['expanded']).toBe(true);
  });

  it('should have a listbox popup', async () => {
    createFixture();

    expect((await combobox()).properties['hasPopup']).toBe('listbox');
  });

  it('should have the active option as its active descendant while open', async () => {
    const { select } = createFixture();

    await open(select);

    expect((await combobox()).properties).toHaveProperty('activedescendant');
  });

  it('should have no active descendant while closed', async () => {
    createFixture();

    expect((await combobox()).properties).not.toHaveProperty(
      'activedescendant',
    );
  });

  it('should have a listbox below the combobox while open', async () => {
    const { select } = createFixture();

    await open(select);

    expect(
      pathTo(await combobox(), 'listbox')!.map(({ role }) => role),
    ).toEqual(['combobox', 'listbox']);
  });

  it('should have the options in the listbox, the selected one selected', async () => {
    const { select } = createFixture();

    await open(select);
    const [listbox] = find(await combobox(), 'listbox');

    expect(
      listbox!.children.map(({ role, name, properties }) => [
        role,
        name,
        properties['selected'],
      ]),
    ).toEqual([
      ['option', 'Apple', false],
      ['option', 'Banana', true],
      ['option', 'Cherry', false],
    ]);
  });

  it('should have a disabled option disabled', async () => {
    const { select } = createFixture();

    await open(select);
    const options = find(await combobox(), 'option');

    expect(options.map(({ properties }) => !!properties['disabled'])).toEqual([
      false,
      false,
      true,
    ]);
  });

  it('should be invalid while error is set', async () => {
    const { select } = createFixture();

    select.error = true;

    expect((await combobox()).properties['invalid']).toBe('true');
  });

  it('should be required while required is set', async () => {
    const { select } = createFixture();

    select.required = true;

    expect((await combobox()).properties['required']).toBe(true);
  });

  it('should be described by the support slot', async () => {
    const { select } = createFixture();
    const support = document.createElement('span');
    support.slot = 'support';
    support.textContent = 'Pick one';
    select.append(support);

    expect((await combobox()).description).toBe('Pick one');
  });

  it('should take a host aria-describedby over the support slot', async () => {
    const { select } = createFixture(
      '<span id="ref">Referenced</span><mx-select aria-describedby="ref"></mx-select>',
    );
    const support = document.createElement('span');
    support.slot = 'support';
    support.textContent = 'Pick one';
    select.append(support);

    expect((await combobox()).description).toBe('Referenced');
  });
});

describe('mx-select accessibility through the platform', () => {
  it('should be a combobox with a listbox popup', () => {
    const { select } = createFixture();

    expect([internals(select).role, internals(select).ariaHasPopup]).toEqual([
      'combobox',
      'listbox',
    ]);
  });

  it('should be expanded only while open', async () => {
    const { select } = createFixture();
    const states = [internals(select).ariaExpanded];

    await open(select);
    states.push(internals(select).ariaExpanded);
    await userEvent.keyboard('{Escape}');
    states.push(internals(select).ariaExpanded);

    expect(states).toEqual(['false', 'true', 'false']);
  });

  it('should reflect the active option as its active descendant while open', async () => {
    const { select } = createFixture();

    await open(select);

    expect(internals(select).ariaActiveDescendantElement).toBe(
      optionNamed(select, 'Banana'),
    );
  });

  it('should reflect no active descendant after closing', async () => {
    const { select } = createFixture();

    await open(select);
    await userEvent.keyboard('{Escape}');

    expect(internals(select).ariaActiveDescendantElement).toBeNull();
  });

  it('should reflect no active descendant once the active option leaves the open menu', async () => {
    const { select } = createFixture();

    await open(select);
    optionNamed(select, 'Banana').remove();
    await nextFrame();

    expect(internals(select).ariaActiveDescendantElement).toBeNull();
  });

  it('should be named by the element that replaces the label slot’s after it is rendered', async () => {
    const { select } = createFixture();
    await nextFrame();
    const label = document.createElement('span');
    label.slot = 'label';
    label.textContent = 'Berry';

    select.querySelector('[slot=label]')!.replaceWith(label);
    await nextFrame();

    expect(internals(select).ariaLabelledByElements).toEqual([label]);
  });

  it('should leave the host’s aria-invalid and aria-required to the consumer', () => {
    const { select } = createFixture();

    select.error = true;
    select.required = true;

    expect([
      select.hasAttribute('aria-invalid'),
      select.hasAttribute('aria-required'),
    ]).toEqual([false, false]);
  });

  it('should give its internals aria-invalid and aria-required', () => {
    const { select } = createFixture();

    select.error = true;
    select.required = true;

    expect([
      internals(select).ariaInvalid,
      internals(select).ariaRequired,
    ]).toEqual(['true', 'true']);
  });

  it('should hide the label’s and the supporting text’s wrappers', () => {
    const { select } = createFixture();
    const root = select.shadowRoot!;

    expect([
      root.querySelector('[part=label]')!.ariaHidden,
      root.querySelector('[part=support]')!.ariaHidden,
    ]).toEqual(['true', 'true']);
  });
});

/** The host's attributes that replace what the slots give the combobox. */
const REPLACING = [
  ['aria-label', 'label', 'ariaLabelledByElements'],
  ['aria-labelledby', 'label', 'ariaLabelledByElements'],
  ['aria-describedby', 'support', 'ariaDescribedByElements'],
] as const;

describe.each(REPLACING)(
  'mx-select whose host’s %s changes after it is rendered',
  (attribute, slot, references) => {
    /** A rendered select with a label and a supporting text, and the slot's element. */
    function createNamed(): Readonly<{ select: Select; slotted: Element }> {
      const { select } = createFixture(
        '<mx-select><span slot="label">Fruit</span><span slot="support">Pick one</span></mx-select>',
      );

      return { select, slotted: select.querySelector(`[slot=${slot}]`)! };
    }

    it('should lose the slot’s element once the attribute is set', () => {
      const { select } = createNamed();

      select.setAttribute(attribute, 'wrap');

      expect(internals(select)[references]).toBeNull();
    });

    it('should have the slot’s element again once the attribute is removed', () => {
      const { select, slotted } = createNamed();

      select.setAttribute(attribute, 'wrap');
      const replaced = internals(select)[references];
      select.removeAttribute(attribute);

      expect([replaced, internals(select)[references]]).toEqual([
        null,
        [slotted],
      ]);
    });

    it('should lose the slot’s element at once while it is out of the document', () => {
      const { select } = createNamed();
      select.remove();

      select.setAttribute(attribute, 'wrap');

      expect(internals(select)[references]).toBeNull();
    });

    it('should have the slot’s element again at once while it is out of the document', () => {
      const { select, slotted } = createNamed();
      select.setAttribute(attribute, 'wrap');
      select.remove();
      const replaced = internals(select)[references];

      select.removeAttribute(attribute);

      expect([replaced, internals(select)[references]]).toEqual([
        null,
        [slotted],
      ]);
    });
  },
);
