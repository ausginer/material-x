import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { linkLocal } from '../src/composition/lower.ts';
import { converterTableName } from '../src/composition/trait-module.ts';
import {
  fixtureId,
  materialize,
  transform,
  type Materialized,
} from './helpers.ts';

const CONVERTERS =
  "import { converters } from '@ydinjs/core/traits/attribute-traits.js';\n";

/** Transforms a module that exists only in memory, beside the fixtures. */
async function run(code: string): Promise<string> {
  const id = fixtureId('virtual-converters.ts');

  return (await transform(id, { files: { [id]: code } })).code;
}

/** The local name a link to `className`'s table from `specifier` gets. */
function tableLink(specifier: string, className: string): string {
  return linkLocal({ specifier, exportName: converterTableName(className) });
}

describe('converters(Trait)', () => {
  it('should link a trait declared in the module to its table by name', async () => {
    const code = await run(
      `${CONVERTERS}import { Bool } from '@ydinjs/core/attribute.js';\nimport { AnyElement, attribute } from '@ydinjs/core/traits/attribute-traits.js';\nimport { trait } from '@ydinjs/core/traits/composition.js';\n\n@trait\nexport class Open extends AnyElement {\n  @attribute(Bool) accessor open!: boolean;\n}\n\nexport const table = converters(Open);\n`,
    );

    expect(code).toContain(
      `export const table = ${converterTableName('Open')};`,
    );
  });

  it("should link an imported source trait to its module's table", async () => {
    const code = await run(
      `${CONVERTERS}import { Checkable } from './checkable.ts';\n\nexport const table = converters(Checkable);\n`,
    );
    const local = tableLink('./checkable.ts', 'Checkable');

    expect([
      code.includes(
        `import { ${converterTableName('Checkable')} as ${local} } from "./checkable.ts";`,
      ),
      code.includes(`export const table = ${local};`),
    ]).toEqual([true, true]);
  });

  it("should link a trait of another package's built JavaScript through the package's specifier", async () => {
    const code = await run(
      `${CONVERTERS}import { Openable } from '@fixture/forwarding/openable.mjs';\n\nexport const table = converters(Openable);\n`,
    );
    const local = tableLink('@fixture/forwarding/openable.mjs', 'Openable');

    expect(code).toContain(
      `import { ${converterTableName('Openable')} as ${local} } from "@fixture/forwarding/openable.mjs";`,
    );
  });

  it('should link an aliased import of converters', async () => {
    const code = await run(
      "import { converters as tableOf } from '@ydinjs/core/traits/attribute-traits.js';\nimport { Checkable } from './checkable.ts';\n\nexport const table = tableOf(Checkable);\n",
    );

    expect(code).toContain(
      `export const table = ${tableLink('./checkable.ts', 'Checkable')};`,
    );
  });

  it('should remove the imports that only the calls read', async () => {
    const code = await run(
      `${CONVERTERS}import { Checkable } from './checkable.ts';\n\nexport const table = converters(Checkable);\n`,
    );

    expect([
      code.includes('converters }'),
      code.includes('{ Checkable }'),
    ]).toEqual([false, false]);
  });

  it('should keep the import of a trait that the module reads otherwise', async () => {
    const code = await run(
      `${CONVERTERS}import { Checkable } from './checkable.ts';\n\nexport const table = converters(Checkable);\nexport const is = (o: unknown): boolean => o instanceof Checkable;\n`,
    );

    expect(code).toContain("import { Checkable } from './checkable.ts';");
  });

  it('should link one table read twice through one import', async () => {
    const code = await run(
      `${CONVERTERS}import { Checkable } from './checkable.ts';\n\nexport const a = converters(Checkable);\nexport const b = converters(Checkable);\n`,
    );

    expect(code.match(/from "\.\/checkable\.ts"/gu)).toHaveLength(1);
  });
});

describe('converters(Trait) at runtime', () => {
  let gen: Materialized;
  let tables: Readonly<{
    tables: Readonly<Record<string, unknown>>;
    expected: Readonly<Record<string, unknown>>;
  }>;

  beforeAll(async () => {
    gen = await materialize({
      transformed: ['tables.ts', 'checkable.ts', 'nameable.ts'],
      packages: ['forwarding'],
      exported: ['checkable.ts', 'nameable.ts'],
    });
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    tables = (await import(gen.url('tables.ts'))) as typeof tables;
  });

  afterAll(async () => {
    await gen.dispose();
  });

  it("should give each trait's converters in source order, from source and from built JavaScript", () => {
    expect(
      Object.entries(tables.tables).map(
        ([key, converter]) =>
          [key, converter === tables.expected[key]] as const,
      ),
    ).toEqual(Object.keys(tables.expected).map((key) => [key, true]));
  });

  it('should keep no call of converters in the module', () => {
    expect(gen.code['tables.ts']).not.toContain('converters(');
  });
});
