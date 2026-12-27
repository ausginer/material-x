import { describe, expect, it } from 'vitest';
import {
  converterTableName,
  staticValueName,
} from '../src/composition/trait-module.ts';
import { transformTrait } from './helpers.ts';

const SOURCE = `import { trait } from '@ydinjs/core/traits/composition.js';

const targets = new WeakMap<object, number>();

@trait
export class Counted {
  static readonly tags: readonly string[] = ['counted'];

  get count(): number {
    return targets.get(this) ?? 0;
  }
}
`;

describe('transformTraitModule', () => {
  it('should hoist the brand into an exported symbol named after the class', () => {
    expect(transformTrait('counted.ts', SOURCE)).toContain(
      'export const $counted = Symbol("Counted");',
    );
  });

  it('should replace @trait with a static Symbol.hasInstance method', () => {
    expect(transformTrait('counted.ts', SOURCE)).toContain(
      'static [Symbol.hasInstance](o) {\n    return o != null && o[$counted] === true;\n  }',
    );
  });

  it("should remove trait's import once nothing else uses it", () => {
    expect(transformTrait('counted.ts', SOURCE)).not.toContain(
      'import { trait }',
    );
  });

  it('should make an object with the brand, and only one, an instance', async () => {
    const code = transformTrait('counted.ts', SOURCE)
      .replace('new WeakMap<object, number>()', 'new WeakMap()')
      .replace(': readonly string[]', '')
      .replace('static readonly', 'static')
      .replace('(): number', '()');
    const module = (await import(
      `data:text/javascript,${encodeURIComponent(code)}`
    )) as { Counted: abstract new () => object; $counted: symbol };

    expect([
      { [module.$counted]: true } instanceof module.Counted,
      {} instanceof module.Counted,
      (null as unknown) instanceof module.Counted,
    ]).toEqual([true, false, false]);
  });

  it("should hoist a static's value into an exported constant", () => {
    const name = staticValueName('Counted', 'tags');
    const code = transformTrait('counted.ts', SOURCE);

    expect([
      code.includes(`const ${name} = ['counted'];`),
      code.includes(`static readonly tags: readonly string[] = ${name};`),
    ]).toEqual([true, true]);
  });

  it("should export a built module's constant under its own name when a shared chunk shortens it", () => {
    const name = staticValueName('Made', 'make');
    const built = `const $made = Symbol("Made");
const ${name} = "pa";
var Made = class {
  static [Symbol.hasInstance](o) {
    return o != null && o[$made] === true;
  }
  static make = "pa";
};

export { Made as n, ${name} as r, $made as t };
`;

    expect(transformTrait('chunk.js', built)).toBe(
      `${built}\nexport { $made, ${name} };\n`,
    );
  });

  it('should change nothing in a built module that renames the constant and exports it under its own name', () => {
    const built = `const $made = Symbol("Made");
const a = "pa";
var Made = class {
  static [Symbol.hasInstance](o) {
    return o != null && o[$made] === true;
  }
  static make = "pa";
};

export { Made, a as ${staticValueName('Made', 'make')}, $made };
`;

    expect(transformTrait('built.js', built)).toBe(built);
  });

  it('should export a private binding a member reads under its build-only name', () => {
    expect(transformTrait('counted.ts', SOURCE)).toMatch(
      /export \{ [^}]*targets as __mxflat_targets_\w+, targets/u,
    );
  });

  it('should change nothing in an already transformed module', () => {
    const once = transformTrait('counted.ts', SOURCE);

    expect(transformTrait('counted-again.ts', once)).toBe(once);
  });

  it("should keep a trait's instance members in a library build", () => {
    expect(transformTrait('counted.ts', SOURCE)).toContain('get count()');
  });

  it("should delete a trait's instance members in an application build", () => {
    expect(transformTrait('counted.ts', SOURCE, true)).not.toContain(
      'get count()',
    );
  });
});

describe('transformTraitModule on a trait with private members and a constructor', () => {
  const STATEFUL = `import { trait } from '@ydinjs/core/traits/composition.js';

const step = 2;
const limit = 3;

@trait
export class Stepped {
  #count = step;
  constructor() {
    super();
    this.#count += limit;
  }
  #bump() {
    this.#count += 1;
  }
  get count() {
    this.#bump();
    return this.#count;
  }
}
`;

  it('should export the private bindings that an initializer and the constructor read', () => {
    expect(transformTrait('stepped.ts', STATEFUL)).toMatch(
      /export \{ step as __mxflat_step_\w+, step, limit as __mxflat_limit_\w+, limit \};/u,
    );
  });

  it('should delete the private members and the constructor in an application build', () => {
    const code = transformTrait('stepped.ts', STATEFUL, true);

    expect([code.includes('#'), code.includes('constructor')]).toEqual([
      false,
      false,
    ]);
  });

  it('should keep instanceof correct once they are deleted', async () => {
    const module = (await import(
      `data:text/javascript,${encodeURIComponent(transformTrait('stepped.ts', STATEFUL, true))}`
    )) as { Stepped: abstract new () => object; $stepped: symbol };

    expect([
      { [module.$stepped]: true } instanceof module.Stepped,
      {} instanceof module.Stepped,
    ]).toEqual([true, false]);
  });
});

describe('transformTraitModule on each form of @trait', () => {
  const IMPORT =
    "import { trait } from '@ydinjs/core/traits/composition.js';\n";
  const BODY = " {\n  get name(): string {\n    return 'named';\n  }\n}\n";
  const METHOD =
    '  static [Symbol.hasInstance](o) {\n    return o != null && o[$named] === true;\n  }\n';
  const BRAND = 'export const $named = Symbol("Named");\n';
  /** The transformed class `Named`, after its `declaration` keywords. */
  const named = (declaration: string): string =>
    `${BRAND}${declaration} Named {\n${METHOD}\n  get name(): string {\n    return 'named';\n  }\n}\n`;

  it('should transform @trait above an exported class', () => {
    expect(
      transformTrait(
        'above.ts',
        `${IMPORT}\n@trait\nexport class Named${BODY}`,
      ),
    ).toBe(`\n\n${named('export class')}`);
  });

  it('should transform @trait after export', () => {
    expect(
      transformTrait('after.ts', `${IMPORT}\nexport @trait class Named${BODY}`),
    ).toBe(`\n\n${named('export class')}`);
  });

  it('should transform @trait above a class that is not exported', () => {
    expect(
      transformTrait('local.ts', `${IMPORT}\n@trait\nclass Named${BODY}`),
    ).toBe(`\n\n${named('class')}`);
  });

  it("should put the method after a layer (b) trait's observedAttributes", () => {
    const source = `${IMPORT}import { AnyElement, attribute } from '@ydinjs/core/traits/attribute-traits.js';\nimport { Bool } from '@ydinjs/core/attribute.js';\n\n@trait\nexport class Open extends AnyElement {\n  @attribute(Bool) accessor open!: boolean;\n}\n`;
    const hoisted = staticValueName('Open', 'observedAttributes');

    expect(transformTrait('open.ts', source)).toBe(
      [
        'import { setAttribute as __mxflat_setAttribute } from "@ydinjs/core/attribute.js";',
        '',
        "import { AnyElement } from '@ydinjs/core/traits/attribute-traits.js';",
        "import { Bool } from '@ydinjs/core/attribute.js';",
        '',
        'export const $open = Symbol("Open");',
        `const ${hoisted} = ["open"];`,
        'export class Open extends AnyElement {',
        `  static observedAttributes = ${hoisted};`,
        '  static [Symbol.hasInstance](o) {',
        '    return o != null && o[$open] === true;',
        '  }',
        '',
        '  get open() { return Bool.from(this.getAttribute("open")); }',
        '  set open(value) { __mxflat_setAttribute(this, "open", Bool.to(value)); }',
        '}',
        `export const ${converterTableName('Open')} = { open: Bool };`,
        '',
        `export { ${hoisted} };`,
        '',
      ].join('\n'),
    );
  });

  it('should transform @trait imported under an alias', () => {
    expect(
      transformTrait(
        'alias.ts',
        `import { trait as brand } from '@ydinjs/core/traits/composition.js';\n\n@brand\nexport class Named${BODY}`,
      ),
    ).toBe(`\n\n${named('export class')}`);
  });

  it("should keep the import of another name from trait's module", () => {
    expect(
      transformTrait(
        'kept.ts',
        `import { bound, trait } from '@ydinjs/core/traits/composition.js';\n\nconst AnyObject = bound();\n\n@trait\nexport class Named extends AnyObject${BODY}`,
      ),
    ).toBe(
      `import { bound } from '@ydinjs/core/traits/composition.js';\n\nconst AnyObject = bound();\n\n${named('export class').replace('class Named', 'class Named extends AnyObject')}`,
    );
  });

  it("should remove trait's import when only an inline type is left in it", () => {
    expect(
      transformTrait(
        'typed.ts',
        `import { trait, type Composed } from '@ydinjs/core/traits/composition.js';\n\n@trait\nexport class Named${BODY}`,
      ),
    ).toBe(`\n\n${named('export class')}`);
  });

  it('should keep an import of an inline type that it did not touch', () => {
    expect(
      transformTrait(
        'untouched.ts',
        `${IMPORT}import { type Props } from './props.ts';\n\n@trait\nexport class Named${BODY}`,
      ),
    ).toBe(
      `\nimport { type Props } from './props.ts';\n\n${named('export class')}`,
    );
  });
});

describe('the brand of a built trait module', () => {
  const method =
    '  static [Symbol.hasInstance](o) {\n    return o != null && o[$linked] === true;\n  }';

  /** A built trait module with `declaration` and `extra`, in an application build. */
  const transformBuilt = (declaration: string, extra = ''): string =>
    transformTrait(
      'built.js',
      `${declaration}\nvar Linked = class {\n${method}\n  get href() {\n    return 'linked-member';\n  }\n};\n${extra}export { $linked, Linked };\n`,
      true,
    );

  it('should recognize a var brand that nothing assigns again', () => {
    expect(transformBuilt('var $linked = Symbol("Linked");')).not.toContain(
      'linked-member',
    );
  });

  it('should not recognize a brand that a destructuring assigns again', () => {
    expect(
      transformBuilt(
        'let $linked = Symbol("Linked");',
        '[$linked] = [Symbol("Other")];\n',
      ),
    ).toContain('linked-member');
  });

  it('should not recognize a brand that a for-of assigns again', () => {
    expect(
      transformBuilt(
        'let $linked = Symbol("Linked");',
        'for ($linked of [Symbol("Other")]) {}\n',
      ),
    ).toContain('linked-member');
  });

  it('should not recognize a brand that a var in a block declares again', () => {
    expect(
      transformBuilt(
        'var $linked = Symbol("Linked");',
        'if (globalThis.other) {\n  var $linked = Symbol("Other");\n}\n',
      ),
    ).toContain('linked-member');
  });

  it("should not recognize a brand that a for-of's var declares again", () => {
    expect(
      transformBuilt(
        'var $linked = Symbol("Linked");',
        'for (var $linked of [Symbol("Other")]) {}\n',
      ),
    ).toContain('linked-member');
  });

  it('should not recognize a brand that the module declares twice', () => {
    expect(
      transformBuilt(
        'var $linked = Symbol("Linked");',
        'var $linked = Symbol("Other");\n',
      ),
    ).toContain('linked-member');
  });
});
