/**
 * The switch's accessibility. The tree rows read Chromium's own tree by CDP,
 * and run in Chromium only. The rows of the platform's APIs run in every
 * engine.
 */
import { internals } from '@ydinjs/core/element.js';
import { afterEach, describe, expect, it } from 'vitest';
import { commands, server } from 'vitest/browser';
import '../../src/icon/icon.ts';
import '../../src/switch/switch.ts';
import type Switch from '../../src/switch/switch.ts';
import { nextFrame } from '../browser.ts';
import type { AccessibilityNode } from '../support/accessibility-commands.node.ts';

const isChromium = server.browser === 'chromium';

/** The markup in a named group, which the tree reads from. */
function createFixture(html: string): Switch {
  const wrap = document.createElement('div');
  wrap.id = 'wrap';
  wrap.setAttribute('role', 'group');
  wrap.setAttribute('aria-label', 'Wrap');
  wrap.innerHTML = html;
  document.body.append(wrap);

  return wrap.querySelector('mx-switch')!;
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

async function switchNode(): Promise<AccessibilityNode> {
  const [node] = find(await readTree(), 'switch');
  return node!;
}

const ICONS =
  '<mx-icon slot="selected-icon">check</mx-icon><mx-icon slot="unselected-icon">close</mx-icon>';

afterEach(() => {
  document.body.replaceChildren();
});

describe.runIf(isChromium)('mx-switch accessibility tree', () => {
  it.each([
    ['a host aria-label', `<mx-switch aria-label="Named">${ICONS}</mx-switch>`],
    [
      'a <label for>',
      `<label for="s">Named</label><mx-switch id="s">${ICONS}</mx-switch>`,
    ],
    [
      'a wrapping <label>',
      `<label>Named <mx-switch>${ICONS}</mx-switch></label>`,
    ],
    [
      'a host aria-labelledby',
      `<span id="ref">Named</span><mx-switch aria-labelledby="ref">${ICONS}</mx-switch>`,
    ],
  ])('should be one switch named by %s', async (_, html) => {
    createFixture(html);

    const switches = find(await readTree(), 'switch');

    expect(switches.map(({ name }) => name)).toStrictEqual(['Named']);
  });

  it('should have no node between the switch and its parent', async () => {
    createFixture(`<mx-switch aria-label="Named">${ICONS}</mx-switch>`);

    const path = pathTo(await readTree(), 'switch')!;

    expect(path.map(({ role }) => role)).toStrictEqual(['group', 'switch']);
  });

  it('should have no node inside the switch', async () => {
    createFixture(`<mx-switch aria-label="Named">${ICONS}</mx-switch>`);
    await nextFrame();

    const tree = await commands.readAccessibilityTree('#wrap', true);

    expect(find(tree, 'switch').map(({ children }) => children)).toStrictEqual([
      [],
    ]);
  });

  it('should keep its icons’ glyph names out of the tree', async () => {
    createFixture(`<mx-switch aria-label="Named">${ICONS}</mx-switch>`);
    await nextFrame();

    const tree = await commands.readAccessibilityTree('#wrap', true);
    const named = (node: AccessibilityNode): string[] => [
      ...(node.name === '' ? [] : [node.name]),
      ...node.children.flatMap(named),
    ];

    expect(find(tree, 'switch').flatMap(named)).toStrictEqual(['Named']);
  });

  it('should follow checked with its checked state', async () => {
    const element = createFixture('<mx-switch aria-label="Named"></mx-switch>');
    const states = [(await switchNode()).properties['checked']];

    element.checked = true;
    states.push((await switchNode()).properties['checked']);

    expect(states).toStrictEqual(['false', 'true']);
  });

  it('should be disabled while disabled', async () => {
    createFixture('<mx-switch aria-label="Named" disabled></mx-switch>');

    expect((await switchNode()).properties['disabled']).toBe(true);
  });

  it('should be disabled in a disabled fieldset', async () => {
    createFixture(
      '<fieldset disabled><mx-switch aria-label="Named"></mx-switch></fieldset>',
    );

    expect((await switchNode()).properties['disabled']).toBe(true);
  });

  it('should be invalid while error is set', async () => {
    createFixture('<mx-switch aria-label="Named" error></mx-switch>');

    expect((await switchNode()).properties['invalid']).toBe('true');
  });
});

describe('mx-switch accessibility through the platform', () => {
  it('should be a switch, unchecked until checked', () => {
    const element = createFixture('<mx-switch aria-label="Named"></mx-switch>');
    const states = [internals(element).ariaChecked];

    element.checked = true;
    states.push(internals(element).ariaChecked);
    element.checked = false;
    states.push(internals(element).ariaChecked);

    expect([internals(element).role, states]).toStrictEqual([
      'switch',
      ['false', 'true', 'false'],
    ]);
  });

  it('should be disabled through its internals while its own or a fieldset’s disabled is set', () => {
    const element = createFixture(
      '<fieldset><mx-switch aria-label="Named"></mx-switch></fieldset>',
    );
    const fieldset = element.parentElement as HTMLFieldSetElement;
    const states = [internals(element).ariaDisabled];

    element.disabled = true;
    states.push(internals(element).ariaDisabled);
    element.disabled = false;
    fieldset.disabled = true;
    states.push(internals(element).ariaDisabled);
    fieldset.disabled = false;
    states.push(internals(element).ariaDisabled);

    expect(states).toStrictEqual([null, 'true', 'true', null]);
  });

  it('should give its internals aria-invalid and aria-required', () => {
    const element = createFixture(
      '<mx-switch aria-label="Named" error required></mx-switch>',
    );

    expect([
      internals(element).ariaInvalid,
      internals(element).ariaRequired,
    ]).toStrictEqual(['true', 'true']);
  });

  it('should leave the host’s ARIA attributes to the consumer', () => {
    const element = createFixture(
      '<mx-switch aria-label="Named" checked disabled error required></mx-switch>',
    );

    expect(
      element.getAttributeNames().filter((name) => name.startsWith('aria-')),
    ).toStrictEqual(['aria-label']);
  });
});
