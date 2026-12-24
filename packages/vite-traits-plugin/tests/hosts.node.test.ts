import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build as tsdown } from 'tsdown';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { viteTraitsPlugin } from '../src/plugin.ts';
import { FIXTURES } from './helpers.ts';
import { COMPOSITION, EXTERNAL, flattened, HOSTS, project } from './hosts.ts';

/**
 * A component whose parts are each in another file, through every host that the
 * plugin runs in (#976). The text that the plugin gives, its import specifiers
 * included, is one and the same in each host and on each system.
 */
let root: string;

beforeAll(async () => {
  root = await mkdtemp(join(fileURLToPath(FIXTURES), 'gen-hosts-'));
});

afterAll(async () => {
  await rm(root, { recursive: true, force: true });
});

/** The specifiers that module `code` imports values from, sorted. */
function specifiersOf(code: string): string[] {
  return [
    ...new Set(
      [...code.matchAll(/^import (?!type ).* from ['"]([^'"]+)['"]/gmu)].map(
        ([, name]) => name!,
      ),
    ),
  ].sort();
}

/** A trait's module, whose class has the static `names`. */
const trait = (name: string, before = '', member = ''): string =>
  `import { trait } from '${COMPOSITION}';
${before}
@trait
export class ${name} {
  static readonly names: readonly string[] = ['${name}'];
  ${member}
}
`;

const BASE = `export class Base {
  static readonly names: readonly string[] = ['Base'];
}
`;

describe.each(Object.entries(HOSTS))(
  'a component whose parts are in other files, with %s (#976)',
  (_, host) => {
    it('should compose a trait, a base and the trait of a list alias', async () => {
      const code = await flattened(
        host,
        await project(root, {
          'component.ts': `import { compose, type Composed } from '${COMPOSITION}';
import { Base } from './base.ts';
import type { List } from './lists.ts';
import type { Named } from './named.ts';

const B: Composed<typeof Base, [typeof Named, ...List]> = compose(Base);
export class C extends B {}
`,
          'base.ts': BASE,
          'named.ts': trait('Named'),
          'lists.ts':
            "import type { Listed } from './listed.ts';\nexport type List = readonly [typeof Listed];\n",
          'listed.ts': trait('Listed'),
        }),
      );

      expect(specifiersOf(code)).toEqual([
        './base.ts',
        './listed.ts',
        './named.ts',
        COMPOSITION,
      ]);
      expect(code).toMatch(
        /names = \[\.\.\.\(?Base\.names \?\? \[\]\)?, \.\.\.\w+, \.\.\.\w+\]/u,
      );
    });

    it("should compose core's Nameable, whose module reads another of core's", async () => {
      const code = await flattened(
        host,
        await project(root, {
          'component.ts': `import { compose, type Composed } from '${COMPOSITION}';
import { Nameable } from '@ydinjs/core/traits/nameable.js';
import { Base } from './base.ts';

const B: Composed<typeof Base, [typeof Nameable]> = compose(Base);
export class C extends B {}
`,
          'base.ts': 'export class Base extends HTMLElement {}\n',
        }),
      );

      expect(specifiersOf(code)).toEqual([
        './base.ts',
        '@ydinjs/core/attribute.js',
        COMPOSITION,
        '@ydinjs/core/traits/nameable.js',
      ]);
      expect(code).toContain('get name()');
    });
  },
);

describe("a trait that reads another module of the component's package (#976)", () => {
  it('should be linked to that module by a relative path in a rolldown build', async () => {
    const code = await flattened(
      HOSTS.rolldown,
      await project(root, {
        'component.ts': `import { compose, type Composed } from '${COMPOSITION}';
import type { Named } from './traits/named.ts';

class Base {}

const B: Composed<typeof Base, [typeof Named]> = compose(Base);
export class C extends B {}
`,
        'traits/named.ts': trait(
          'Named',
          "import { label } from '../shared/label.ts';\n",
          'read(): string { return label; }',
        ),
        'shared/label.ts': "export const label = 'label';\n",
      }),
    );

    expect(specifiersOf(code)).toContain('./shared/label.ts');
    expect(specifiersOf(code).filter((name) => name.startsWith('own'))).toEqual(
      [],
    );
  });
});

describe("a trait's declarations in a tsdown build (#976)", () => {
  it("should keep the doc in front of the trait's decorators", async () => {
    const dir = await project(root, {
      'component.ts': trait('Named').replace(
        '@trait',
        '/** A documented trait. */\n@trait',
      ),
    });
    await tsdown({
      config: false,
      cwd: dir,
      entry: join(dir, 'component.ts'),
      outDir: join(dir, 'out'),
      format: 'esm',
      platform: 'neutral',
      tsconfig: fileURLToPath(new URL('../tsconfig.json', import.meta.url)),
      dts: true,
      deps: { neverBundle: [...EXTERNAL] },
      plugins: viteTraitsPlugin(),
      logLevel: 'silent',
    });

    await expect(
      readFile(join(dir, 'out/component.d.ts'), 'utf8'),
    ).resolves.toContain(
      '/** A documented trait. */\nexport declare class Named',
    );
  });
});
