/**
 * Each rule, run by the installed oxlint on code that it reports and on code
 * that it accepts, so an oxlint that stops loading the plugin fails here.
 */
import { describe, expect, it } from 'vitest';
import { lint, only } from './support/lint.ts';

describe('host-first', () => {
  it("should report a call on anything but the component's own host", async () => {
    await expect(
      lint(
        only('host-first'),
        `internals(option).states.add('active');
use(element, {});
useConnected(item, () => {});
useCore();
`,
      ),
    ).resolves.toEqual([
      'host-first@1',
      'host-first@2',
      'host-first@3',
      'host-first@4',
    ]);
  });

  it('should accept `this`, `host` and a call of another name', async () => {
    await expect(
      lint(
        only('host-first'),
        `useConnected(host, () => {});
use(host, {});
user(option);
class Button { constructor() { internals(this); useCore(this); } }
`,
      ),
    ).resolves.toEqual([]);
  });
});

describe('no-use-this', () => {
  it('should report `use` on `this`', async () => {
    await expect(
      lint(only('no-use-this'), `class A { constructor() { use(this, {}); } }`),
    ).resolves.toEqual(['no-use-this@1']);
  });

  it("should accept `use` on a hook's host and a named hook on `this`", async () => {
    await expect(
      lint(
        only('no-use-this'),
        `use(host, {});
class A { constructor() { useConnected(this, () => {}); } }
`,
      ),
    ).resolves.toEqual([]);
  });
});

describe('no-mutation-observer', () => {
  it('should report the constructor and the hook', async () => {
    await expect(
      lint(
        only('no-mutation-observer'),
        `new MutationObserver(() => {});
useMutationObserver(host, () => {}, {});
`,
      ),
    ).resolves.toEqual(['no-mutation-observer@1', 'no-mutation-observer@2']);
  });

  it('should accept another observer', async () => {
    await expect(
      lint(
        only('no-mutation-observer'),
        `new ResizeObserver(() => {});
useResizeObserver(host, () => {});
`,
      ),
    ).resolves.toEqual([]);
  });
});

describe('no-alias', () => {
  it('should report a `const` that a private field initializes', async () => {
    await expect(
      lint(
        only('no-alias'),
        `class A {
  #input = null;
  read() {
    const input = this.#input;
    return input;
  }
}
`,
      ),
    ).resolves.toEqual(['no-alias@4']);
  });

  it('should accept a `let`, a public member and a call on a private field', async () => {
    await expect(
      lint(
        only('no-alias'),
        `class A {
  #input = null;
  read() {
    let input = this.#input;
    const value = this.value;
    const root = this.#input.getRootNode();
    return [input, value, root];
  }
}
`,
      ),
    ).resolves.toEqual([]);
  });

  it('should report a private field assigned from a local variable', async () => {
    await expect(
      lint(
        only('no-alias'),
        `class A {
  #input;
  constructor() {
    const input = find();
    this.#input = input;
    const read = () => { this.#input = input; };
  }
}
`,
      ),
    ).resolves.toEqual(['no-alias@5', 'no-alias@6']);
  });

  it("should accept a private field assigned from a call, a parameter or a module's constant", async () => {
    await expect(
      lint(
        only('no-alias'),
        `const NONE = {};
export class A {
  #input;
  constructor(input) {
    this.#input = find();
    this.#input = input;
    this.#input = NONE;
  }
}
`,
      ),
    ).resolves.toEqual([]);
  });

  it('should report a statement that destructures a parameter', async () => {
    await expect(
      lint(
        only('no-alias'),
        `function onKey(event) {
  const { key } = event;
  return key;
}
const first = (entries) => {
  const [entry] = entries;
  return entry;
};
`,
      ),
    ).resolves.toEqual(['no-alias@2', 'no-alias@6']);
  });

  it('should accept a destructured parameter list, a call and a local variable', async () => {
    await expect(
      lint(
        only('no-alias'),
        `const onKey = ({ key }) => key;
function read(host) {
  const { width } = host.getBoundingClientRect();
  const box = host.getBoundingClientRect();
  const { height } = box;
  return [width, height];
}
`,
      ),
    ).resolves.toEqual([]);
  });
});

describe('bind-overload', () => {
  it('should report a `this: void` overload without `@bind` right below it', async () => {
    await expect(
      lint(
        only('bind-overload'),
        `class A {
  none(this: void): number;
  none(): number { return 0; }

  other(this: void): number;
  @once other(): number { return 0; }

  #hidden(this: void): number;
  #hidden(): number { return 0; }

  overloaded(this: void): number;
  overloaded(this: void, x: number): number;
  overloaded(x?: number): number { return x ?? 0; }

  separated(this: void): number;
  separated(x: number): number;
  @bind separated(x?: number): number { return x ?? 0; }

  qualified(this: void): number;
  @macros.bind qualified(): number { return 0; }
}
`,
      ),
    ).resolves.toEqual([
      'bind-overload@3',
      'bind-overload@6',
      'bind-overload@9',
      'bind-overload@13',
      'bind-overload@16',
      'bind-overload@20',
    ]);
  });

  it('should accept `@bind` right below the `this: void` overloads', async () => {
    await expect(
      lint(
        only('bind-overload'),
        `class A {
  one(this: void): number;
  @bind one(): number { return 0; }

  two(this: void): number;
  two(this: void, x: number): number;
  @bind @once two(x?: number): number { return x ?? 0; }

  last(x: number): number;
  last(this: void): number;
  @bind last(x?: number): number { return x ?? 0; }

  plain(x: number): number;
  plain(x?: number): number { return x ?? 0; }
}
`,
      ),
    ).resolves.toEqual([]);
  });
});

describe('no-added-nodes', () => {
  it('should report each adding call and assignment', async () => {
    await expect(
      lint(
        only('no-added-nodes'),
        `document.createElement('div');
node.append('a');
node.appendChild(node);
node.prepend('a');
node.insertBefore(node, null);
node.insertAdjacentElement('afterend', node);
node.insertAdjacentHTML('afterend', '<i></i>');
node.insertAdjacentText('afterend', 'a');
node.replaceChildren();
node.replaceWith('a');
node.before('a');
node.after('a');
node.cloneNode(true);
document.importNode(node, true);
root.innerHTML = '<i></i>';
node.outerHTML = '<i></i>';
`,
      ),
    ).resolves.toEqual(
      Array.from({ length: 16 }, (_, index) => `no-added-nodes@${index + 1}`),
    );
  });

  it('should accept a read of the same names and a call that adds no node', async () => {
    await expect(
      lint(
        only('no-added-nodes'),
        `const html = root.innerHTML;
root.textContent = html;
root.querySelector('div');
append('a');
`,
      ),
    ).resolves.toEqual([]);
  });
});

describe('jsdoc-form', () => {
  it('should report an `@example` tag at its line', async () => {
    await expect(
      lint(
        only('jsdoc-form'),
        `/**
 * Text.
 *
 * @example
 * f();
 */
export const a = 1;
/** Text. @example f(); */
export const b = 1;
`,
      ),
    ).resolves.toEqual(['jsdoc-form@4', 'jsdoc-form@8']);
  });

  it("should report an `@` at a line's start and after a space in an example's code", async () => {
    await expect(
      lint(
        only('jsdoc-form'),
        `/**
 * \`\`\`ts
 * class Menu {
 *   @bind
 *   open() {} // through @bind
 * }
 * \`\`\`
 */
export const a = 1;
`,
      ),
    ).resolves.toEqual(['jsdoc-form@4', 'jsdoc-form@5']);
  });

  it("should report a constructor's JSDoc that starts with a tag", async () => {
    await expect(
      lint(
        only('jsdoc-form'),
        `class A {
  /**
   * @param a - A value.
   */
  constructor(a) {}
}
class B {
  /** @internal */
  constructor() {}
}
`,
      ),
    ).resolves.toEqual(['jsdoc-form@5', 'jsdoc-form@9']);
  });

  it('should accept a fenced example, and another tag outside it', async () => {
    await expect(
      lint(
        only('jsdoc-form'),
        `/**
 * Text.
 *
 * \`\`\`ts
 * f('a@b'); // \`@bind\` (@c)
 * \`\`\`
 *
 * @param a - A value, as \`@example\` or @examples.
 */
export const f = (a) => a;
`,
      ),
    ).resolves.toEqual([]);
  });

  it("should accept a comment that isn't a JSDoc", async () => {
    await expect(
      lint(
        only('jsdoc-form'),
        `// @example
/*
 * @example
 * \`\`\`ts
 * @bind
 * \`\`\`
 */
class A {
  /* @param a - A value. */
  constructor(a) {}
}
`,
      ),
    ).resolves.toEqual([]);
  });

  it('should accept a constructor with a sentence first or with no JSDoc', async () => {
    await expect(
      lint(
        only('jsdoc-form'),
        `class A {
  /**
   * Makes a value.
   *
   * @param a - A value.
   */
  constructor(a) {}
  /** @internal */
  read() {}
}
class B {
  constructor() {}
}
`,
      ),
    ).resolves.toEqual([]);
  });
});

describe('a suppression', () => {
  it('should accept the next line alone, with its reason', async () => {
    await expect(
      lint(
        only('host-first'),
        `// oxlint-disable-next-line ydin/host-first -- the option has no accessor
internals(option);
internals(option);
`,
      ),
    ).resolves.toEqual(['host-first@3']);
  });
});
