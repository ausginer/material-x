import { describe, expect, it } from 'vitest';
import {
  attributeModuleSpecifier,
  lowerAttributes,
} from '../src/attributes/lower.ts';
import {
  converterTableName,
  staticValueName,
} from '../src/composition/trait-module.ts';
import { parseModule } from '../src/syntax.ts';
import { transformTrait } from './helpers.ts';

const SOURCE = `import { Bool, Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import { AnyElement, attribute } from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';
import * as converters from './converters.ts';

type Size = 'small' | 'large';

@trait
export class Opened extends AnyElement {
  @attribute(Bool) accessor open!: boolean;
  /** The label. */
  @attribute(Str)
  accessor label!: string | null;
  @attribute(Str as ConverterOf<Size>) accessor size!: Size | null;
  @attribute(converters.Num) accessor count!: number | null;
}
`;

function lower(code: string): string {
  return (
    lowerAttributes(code, parseModule('lowered.ts', code))?.toString() ?? code
  );
}

describe('lowerAttributes', () => {
  it('should turn an accessor line into a getter and a setter through its converter', () => {
    expect(lower(SOURCE)).toContain(
      'get open() { return Bool.from(this.getAttribute("open")); }\n  set open(value) { __mxflat_setAttribute(this, "open", Bool.to(value)); }',
    );
  });

  it('should read a converter under a type assertion without the assertion', () => {
    expect(lower(SOURCE)).toContain(
      'get size() { return Str.from(this.getAttribute("size")); }',
    );
  });

  it('should read a member expression converter as it is written', () => {
    expect(lower(SOURCE)).toContain(
      'converters.Num.from(this.getAttribute("count"))',
    );
  });

  it("should keep an accessor's JSDoc in front of its getter", () => {
    expect(lower(SOURCE)).toContain(
      '/** The label. */\n  get label() { return Str.from(',
    );
  });

  it("should list the accessors' names in source order in a static observedAttributes", () => {
    expect(lower(SOURCE)).toContain(
      'export class Opened extends AnyElement {\n  static observedAttributes = ["open","label","size","count"];',
    );
  });

  it('should export the converter table in source order after the class', () => {
    expect(lower(SOURCE)).toMatch(
      new RegExp(
        `\\n\\}\\nexport const ${converterTableName('Opened')} = \\{ open: Bool, label: Str, size: Str, count: converters\\.Num \\};\\n$`,
        'u',
      ),
    );
  });

  it('should remove every @attribute decorator', () => {
    expect(lower(SOURCE)).not.toContain('@attribute');
  });

  it("should import core's setAttribute", () => {
    expect(lower(SOURCE)).toMatch(
      /^import \{ setAttribute as __mxflat_setAttribute \} from "@ydinjs\/core\/attribute\.js";/u,
    );
  });

  it('should leave a module that does not import attribute unchanged', () => {
    expect(
      lowerAttributes(
        'export const x = 1;',
        parseModule('plain.ts', 'export const x = 1;'),
      ),
    ).toBeNull();
  });

  it('should leave a module that imports attribute and decorates nothing unchanged', () => {
    const code =
      "import { attribute } from '@ydinjs/core/traits/attribute-traits.js';\n";

    expect(lowerAttributes(code, parseModule('unused.ts', code))).toBeNull();
  });
});

describe('lowerAttributes on each import form', () => {
  const SET_ATTRIBUTE =
    'import { setAttribute as __mxflat_setAttribute } from "@ydinjs/core/attribute.js";\n';
  const BOOL = "import { Bool } from '@ydinjs/core/attribute.js';\n";
  const TRAIT = "import { trait } from '@ydinjs/core/traits/composition.js';\n";
  const TABLE = `\nexport const ${converterTableName('Open')} = { open: Bool };`;
  const OBSERVED = '  static observedAttributes = ["open"];\n';
  const HOISTED = staticValueName('Open', 'observedAttributes');
  /** The lowered `open` accessor pair, the class's end and the table. */
  const PAIR = `  get open() { return Bool.from(this.getAttribute("open")); }\n  set open(value) { __mxflat_setAttribute(this, "open", Bool.to(value)); }\n}${TABLE}\n`;
  /** The trait module's transform of class `Open` after layer (b). */
  const built = (heritage: string): string =>
    `export const $open = Symbol("Open");\nconst ${HOISTED} = ["open"];\nexport class Open${heritage} {\n  static observedAttributes = ${HOISTED};\n  static [Symbol.hasInstance](o) {\n    return o != null && o[$open] === true;\n  }\n\n${PAIR}`;

  describe('an import with another name', () => {
    const source = `${BOOL}import { AnyElement, attribute } from '@ydinjs/core/traits/attribute-traits.js';\n${TRAIT}\n@trait\nexport class Open extends AnyElement {\n  @attribute(Bool) accessor open!: boolean;\n}\n`;

    it('should remove @attribute, keep @trait, and keep the import of another name', () => {
      expect(lower(source)).toBe(
        `${SET_ATTRIBUTE}${BOOL}import { AnyElement } from '@ydinjs/core/traits/attribute-traits.js';\n${TRAIT}\n@trait\nexport class Open extends AnyElement {\n${OBSERVED}${PAIR}`,
      );
    });

    it('should put the method after observedAttributes in the trait module', () => {
      expect(transformTrait('inline.ts', source)).toBe(
        `${SET_ATTRIBUTE}${BOOL}import { AnyElement } from '@ydinjs/core/traits/attribute-traits.js';\n\n\n${built(' extends AnyElement')}\nexport { ${HOISTED} };\n`,
      );
    });
  });

  describe('an import left with an inline type', () => {
    const source = `${BOOL}import { attribute, type Props } from '@ydinjs/core/traits/attribute-traits.js';\n${TRAIT}\n@trait\nexport class Open {\n  @attribute(Bool) accessor open!: boolean;\n}\n`;

    it('should remove the import whole', () => {
      expect(lower(source)).toBe(
        `${SET_ATTRIBUTE}${BOOL}\n${TRAIT}\n@trait\nexport class Open {\n${OBSERVED}${PAIR}`,
      );
    });
  });

  describe('aliased imports', () => {
    const source = `${BOOL}import { attribute as attr } from '@ydinjs/core/traits/attribute-traits.js';\nimport { trait as brand } from '@ydinjs/core/traits/composition.js';\n\n@brand\nexport class Open {\n  @attr(Bool) accessor open!: boolean;\n}\n`;

    it('should lower the aliased decorator and keep the aliased @trait', () => {
      expect(lower(source)).toBe(
        `${SET_ATTRIBUTE}${BOOL}\nimport { trait as brand } from '@ydinjs/core/traits/composition.js';\n\n@brand\nexport class Open {\n${OBSERVED}${PAIR}`,
      );
    });

    it('should put the method after observedAttributes in the trait module', () => {
      expect(transformTrait('alias.ts', source)).toBe(
        `${SET_ATTRIBUTE}${BOOL}\n\n\n${built('')}\nexport { ${HOISTED} };\n`,
      );
    });
  });

  describe('export before the decorator', () => {
    const source = `${BOOL}import { attribute } from '@ydinjs/core/traits/attribute-traits.js';\n${TRAIT}\nexport @trait class Open {\n  @attribute(Bool) accessor open!: boolean;\n}\n`;

    it('should put the table after the statement', () => {
      expect(lower(source)).toBe(
        `${SET_ATTRIBUTE}${BOOL}\n${TRAIT}\nexport @trait class Open {\n${OBSERVED}${PAIR}`,
      );
    });
  });
});

describe('attributeModuleSpecifier', () => {
  it("should name core's attribute module beside a package entry", () => {
    expect(
      attributeModuleSpecifier('@ydinjs/core/traits/attribute-traits.js'),
    ).toBe('@ydinjs/core/attribute.js');
  });

  it("should name core's attribute module from core's own traits", () => {
    expect(attributeModuleSpecifier('./attribute-traits.ts')).toBe(
      '../attribute.ts',
    );
  });

  it("should name core's attribute module from a path into core's source", () => {
    expect(
      attributeModuleSpecifier('../../src/traits/attribute-traits.ts'),
    ).toBe('../../src/attribute.ts');
  });
});
