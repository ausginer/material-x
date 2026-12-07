/**
 * The accessibility of `mx-checkbox` and `mx-radio`, whose host is the control
 * (`repo:RD-133` property 2). The tree rows read Chromium's own tree by CDP,
 * and run in Chromium only. The rows of the platform's APIs run in every
 * engine. `mx-switch`'s are in its own suite.
 */
import { internals } from '@ydinjs/core/element.js';
import { afterEach, describe, expect, it } from 'vitest';
import { commands, server } from 'vitest/browser';
import '../../../src/checkbox/checkbox.ts';
import type Checkbox from '../../../src/checkbox/checkbox.ts';
import '../../../src/radio/radio.ts';
import type Radio from '../../../src/radio/radio.ts';
import { nextFrame } from '../../browser.ts';
import type { AccessibilityNode } from '../../support/accessibility-commands.node.ts';

const isChromium = server.browser === 'chromium';

const CASES = [
  ['mx-checkbox', 'checkbox'],
  ['mx-radio', 'radio'],
] as const;

type CheckableHost = Checkbox | Radio;

/** The markup in a named group, which the tree reads from. */
function createFixture(html: string, tag: string): CheckableHost {
  const wrap = document.createElement('div');
  wrap.id = 'wrap';
  wrap.setAttribute('role', 'group');
  wrap.setAttribute('aria-label', 'Wrap');
  wrap.innerHTML = html;
  document.body.append(wrap);

  return wrap.querySelector<CheckableHost>(tag)!;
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

afterEach(() => {
  document.body.replaceChildren();
});

describe.runIf(isChromium).each(CASES)('%s accessibility tree', (tag, role) => {
  async function controlNode(): Promise<AccessibilityNode> {
    const [node] = find(await readTree(), role);
    return node!;
  }

  it.each([
    ['a host aria-label', `<${tag} aria-label="Named"></${tag}>`],
    ['a <label for>', `<label for="c">Named</label><${tag} id="c"></${tag}>`],
    ['a wrapping <label>', `<label>Named <${tag}></${tag}></label>`],
    [
      'a host aria-labelledby',
      `<span id="ref">Named</span><${tag} aria-labelledby="ref"></${tag}>`,
    ],
  ])(`should be one ${role} named by %s`, async (_, html) => {
    createFixture(html, tag);

    const nodes = find(await readTree(), role);

    expect(nodes.map(({ name }) => name)).toStrictEqual(['Named']);
  });

  it(`should have no node between the ${role} and its parent`, async () => {
    createFixture(`<${tag} aria-label="Named"></${tag}>`, tag);

    const path = pathTo(await readTree(), role)!;

    expect(path.map((node) => node.role)).toStrictEqual(['group', role]);
  });

  it(`should have no node inside the ${role}`, async () => {
    createFixture(`<${tag} aria-label="Named"></${tag}>`, tag);
    await nextFrame();

    const tree = await commands.readAccessibilityTree('#wrap', true);

    expect(find(tree, role).map(({ children }) => children)).toStrictEqual([
      [],
    ]);
  });

  it('should follow checked with its checked state', async () => {
    const element = createFixture(`<${tag} aria-label="Named"></${tag}>`, tag);
    const states = [(await controlNode()).properties['checked']];

    element.checked = true;
    states.push((await controlNode()).properties['checked']);

    expect(states).toStrictEqual(['false', 'true']);
  });

  it('should be disabled in a disabled fieldset', async () => {
    createFixture(
      `<fieldset disabled><${tag} aria-label="Named"></${tag}></fieldset>`,
      tag,
    );

    expect((await controlNode()).properties['disabled']).toBe(true);
  });

  it('should be invalid while error is set', async () => {
    createFixture(`<${tag} aria-label="Named" error></${tag}>`, tag);

    expect((await controlNode()).properties['invalid']).toBe('true');
  });
});

describe.runIf(isChromium)(
  'mx-checkbox mixed in the accessibility tree',
  () => {
    it('should be mixed while indeterminate, and follow checked once cleared', async () => {
      const element = createFixture(
        '<mx-checkbox aria-label="Named" indeterminate checked></mx-checkbox>',
        'mx-checkbox',
      ) as Checkbox;
      const read = async () => find(await readTree(), 'checkbox')[0]!;
      const states = [(await read()).properties['checked']];

      element.indeterminate = false;
      states.push((await read()).properties['checked']);

      expect(states).toStrictEqual(['mixed', 'true']);
    });
  },
);

describe.each(CASES)('%s accessibility through the platform', (tag, role) => {
  it(`should be a ${role}, unchecked until checked`, () => {
    const element = createFixture(`<${tag} aria-label="Named"></${tag}>`, tag);
    const states = [internals(element).ariaChecked];

    element.checked = true;
    states.push(internals(element).ariaChecked);
    element.checked = false;
    states.push(internals(element).ariaChecked);

    expect([internals(element).role, states]).toStrictEqual([
      role,
      ['false', 'true', 'false'],
    ]);
  });

  it('should be disabled through its internals while its own or a fieldset’s disabled is set', () => {
    const element = createFixture(
      `<fieldset><${tag} aria-label="Named"></${tag}></fieldset>`,
      tag,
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
      `<${tag} aria-label="Named" error required></${tag}>`,
      tag,
    );

    expect([
      internals(element).ariaInvalid,
      internals(element).ariaRequired,
    ]).toStrictEqual(['true', 'true']);
  });

  it('should leave the host’s ARIA attributes to the consumer', () => {
    const element = createFixture(
      `<${tag} aria-label="Named" checked disabled error required></${tag}>`,
      tag,
    );

    expect(
      element.getAttributeNames().filter((name) => name.startsWith('aria-')),
    ).toStrictEqual(['aria-label']);
  });

  it('should have no part impl', () => {
    const element = createFixture(`<${tag} aria-label="Named"></${tag}>`, tag);

    expect(element.shadowRoot!.querySelector('[part~="impl"]')).toBeNull();
  });

  it('should have no element in its shadow tree that takes focus or has a role', () => {
    const element = createFixture(`<${tag} aria-label="Named"></${tag}>`, tag);
    const elements = [...element.shadowRoot!.querySelectorAll('*')];

    expect(
      elements
        .filter(
          (child) =>
            child.hasAttribute('role') ||
            (child as HTMLElement).tabIndex >= 0 ||
            (child.closest('[aria-hidden="true"]') === null &&
              child.matches('button, input, a[href]')),
        )
        .map((child) => child.localName),
    ).toStrictEqual([]);
  });
});
