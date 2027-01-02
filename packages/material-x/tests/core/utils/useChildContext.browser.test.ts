/**
 * `repo:RD-204`: the protocol between a parent and its children, on elements
 * of the test's own. The rows of the package's links are the `parent-child*`
 * files'.
 */
import { ControlledElement } from '@ydinjs/core/element.js';
import { afterEach, describe, expect, it } from 'vitest';
import {
  type ChildContext,
  useChildContext,
} from '../../../src/core/utils/useChildContext.ts';
import {
  type Children,
  useChildren,
} from '../../../src/core/utils/useChildren.ts';
import { slotChanged } from '../../browser.ts';

type Values = { size: string; active: boolean };
type Actions = Readonly<{ label: () => string }>;
type Call = readonly [name: string, value: unknown, old: unknown];

const context: ChildContext<Values, Actions> = new WeakMap();

class TestChild extends ControlledElement {
  readonly calls: Call[] = [];
  readonly report: () => void;

  constructor() {
    super();
    this.report = useChildContext(
      this,
      context,
      {
        size: (value, old) => {
          this.calls.push(['size', value, old]);
        },
        active: (value, old) => {
          this.calls.push(['active', value, old]);
        },
      },
      { label: () => this.textContent },
    );
  }

  /** The handlers' calls since the last read. */
  take(): readonly Call[] {
    return this.calls.splice(0);
  }
}

class TestParent extends ControlledElement {
  readonly link: Children<Values, Actions, TestChild>;
  readonly changed: TestChild[] = [];
  /** The children at each `update`. */
  readonly updates: Array<readonly TestChild[]> = [];

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = '<slot></slot>';
    this.link = useChildren<Values, Actions, TestChild>(
      this,
      root.querySelector('slot')!,
      context,
      {
        change: (child) => {
          this.changed.push(child);
        },
        update: (children) => {
          this.updates.push([...children]);
        },
      },
    );
  }
}

customElements.define('test-context-child', TestChild);
customElements.define('test-context-parent', TestParent);

function createParent(...children: readonly Element[]): TestParent {
  const parent = new TestParent();
  parent.append(...children);
  document.body.append(parent);

  return parent;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('useChildContext', () => {
  it('should run the handler of a given value, with the value before it', () => {
    const child = new TestChild();
    const { link } = createParent(child);

    link.give({ size: 'small' });
    link.give({ size: 'large' });

    expect(child.take()).toEqual([
      ['size', 'small', undefined],
      ['size', 'large', 'small'],
    ]);
  });

  it('should not run a handler again for a value that did not change', () => {
    const child = new TestChild();
    const { link } = createParent(child);

    link.give({ size: 'small' });
    child.take();
    link.give({ size: 'small' });
    link.giveTo(child, { size: 'small' });

    expect(child.take()).toEqual([]);
  });

  it('should give a child that joins later the values that all children have', () => {
    const parent = createParent();
    parent.link.give({ size: 'small' });
    const child = new TestChild();

    parent.append(child);

    expect(child.take()).toEqual([['size', 'small', undefined]]);
  });

  it('should give a value for one child to that child alone', () => {
    const [first, second] = [new TestChild(), new TestChild()];
    const { link } = createParent(first, second);

    link.giveTo(second, { active: true });

    expect([first.take(), second.take()]).toEqual([
      [],
      [['active', true, undefined]],
    ]);
  });

  it('should give nothing to an element that the parent does not hold', () => {
    const child = new TestChild();
    const { link } = createParent();
    document.body.append(child);

    link.giveTo(child, { active: true });

    expect(child.take()).toEqual([]);
  });

  it('should give nothing to a child that another parent holds since', () => {
    const child = new TestChild();
    const first = createParent(child);
    const second = createParent();
    second.append(child);

    first.link.giveTo(child, { active: true });

    expect(child.take()).toEqual([]);
  });

  it('should withdraw every value that the parent gave, and no other, when the child leaves', async () => {
    const child = new TestChild();
    const { link } = createParent(child);
    link.give({ size: 'small' });
    child.take();

    child.remove();
    await slotChanged();

    expect(child.take()).toEqual([['size', undefined, 'small']]);
  });

  it('should withdraw the values of the first parent before the second gives its own', () => {
    const child = new TestChild();
    const first = createParent(child);
    const second = createParent();
    first.link.give({ size: 'small' });
    second.link.give({ size: 'small' });
    child.take();

    second.append(child);

    expect(child.take()).toEqual([
      ['size', undefined, 'small'],
      ['size', 'small', undefined],
    ]);
  });

  it('should run the release callback once per release, after the values are withdrawn and before the next parent gives its own', async () => {
    const calls: unknown[] = [];
    const child = new TestParent();
    useChildContext(
      child,
      context,
      {
        size: (value) => {
          calls.push(value);
        },
      },
      { label: () => '' },
      () => {
        calls.push('release');
      },
    );
    const first = createParent(child);
    const second = createParent();
    first.link.give({ size: 'small' });
    second.link.give({ size: 'large' });

    second.append(child);
    child.remove();
    await slotChanged();

    expect(calls).toEqual([
      'small',
      undefined,
      'release',
      'large',
      undefined,
      'release',
    ]);
  });

  it('should report a change to the parent that holds the child, and to no other', async () => {
    const child = new TestChild();
    const first = createParent(child);
    const second = createParent();

    child.report();
    second.append(child);
    child.report();
    child.remove();
    await slotChanged();
    child.report();

    expect([first.changed, second.changed]).toEqual([[child], [child]]);
  });

  it('should update the former parent of a moved child once (#1218)', async () => {
    const [moved, kept] = [new TestChild(), new TestChild()];
    const first = createParent(moved, kept);
    const second = createParent();
    await slotChanged();
    first.updates.length = 0;

    second.append(moved);
    await slotChanged();

    expect(first.updates).toEqual([[kept]]);
  });

  it('should answer a question of the parent', () => {
    const child = new TestChild();
    child.textContent = 'Apple';
    const { link } = createParent(child);

    expect(link.actionsOf(child).label()).toBe('Apple');
  });

  it('should say which values a child accepts', () => {
    const element = new TestParent();
    useChildContext(element, context, { size: () => {} }, { label: () => '' });
    const given = context.get(element)!;

    expect([given.accepts('size'), given.accepts('active')]).toEqual([
      true,
      false,
    ]);
  });
});
