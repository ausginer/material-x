import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { FIXTURES } from './helpers.ts';
import { COMPOSITION, flattened, HOSTS, project } from './hosts.ts';

/**
 * Which names a module binds, for a trait or a base that reads a global
 * (#977). Only the names that a declaration binds count: a name in a type
 * annotation, a key of a destructuring or a default value reads a binding.
 */
let root: string;

beforeAll(async () => {
  root = await mkdtemp(join(fileURLToPath(FIXTURES), 'gen-globals-'));
});

afterAll(async () => {
  await rm(root, { recursive: true, force: true });
});

const COMPOSE = `import { compose, type Composed } from '${COMPOSITION}';\n`;
const NAMEABLE =
  "import { Nameable } from '@ydinjs/core/traits/nameable.js';\n";
const OWN_BASE = 'class B extends HTMLElement {}\n';

/** The composition of `trait` onto `base`, extended by the component. */
const composition = (base: string, trait = 'T'): string =>
  `const XBase: Composed<typeof ${base}, [typeof ${trait}]> = compose(${base});
export class X extends XBase {}
`;

/** A component on a base of its own with the trait of `trait.ts`. */
const component = (before = ''): string =>
  `${COMPOSE}import type { T } from './trait.ts';\n${before}${OWN_BASE}${composition('B')}`;

/** The module of a trait on `HTMLElement`, whose class has `body`. */
const trait = (body: string, before = ''): string =>
  `import { bound, trait, type Bound } from '${COMPOSITION}';
const TBase: Bound<HTMLElement> = bound();
${before}@trait
export class T extends TBase { ${body} }
`;

const READS_MAP = trait('make(): unknown { return new Map(); }');

describe.each([
  ['rolldown', HOSTS.rolldown],
  ["Vite's dev server", HOSTS["Vite's dev server"]],
] as const)('a global that a module names, with %s (#977)', (_, host) => {
  const build = async (
    files: Readonly<Record<string, string>>,
  ): Promise<string> => await flattened(host, await project(root, files));

  it('should be the base of a component with Nameable', async () => {
    const code = await build({
      'component.ts':
        COMPOSE + NAMEABLE + composition('HTMLElement', 'Nameable'),
    });

    expect(code).toContain('class X extends HTMLElement');
    expect(code).toContain('[...(HTMLElement.observedAttributes ?? []), ...');
  });

  it('should be the base for a trait with a private field and no static', async () => {
    const code = await build({
      'component.ts': `${COMPOSE}import type { T } from './trait.ts';\n${composition('HTMLElement')}`,
      'trait.ts': trait('#n = 1; get n(): number { return this.#n; }'),
    });

    expect(code).toMatch(/class X extends HTMLElement \{\s*#n_\w+ = 1;/u);
  });

  it("should be the base of the component's own class beside a variable of its type", async () => {
    const code = await build({
      'component.ts': `${COMPOSE}${NAMEABLE}export const C: typeof HTMLElement | null = null;\n${OWN_BASE}${composition('B', 'Nameable')}`,
    });

    expect(code).toContain('[...(B.observedAttributes ?? []), ...');
  });

  it("should be read by a trait whose module's annotations name it", async () => {
    const code = await build({
      'component.ts': component(),
      'trait.ts': trait(
        'make(x: unknown): unknown { return [cache, new Map(), x instanceof HTMLElement]; }',
        'const cache: Map<string, number> = new Map();\n',
      ),
    });

    expect(code).toContain('new Map(), x instanceof HTMLElement');
  });

  it.each([
    ['an annotation', 'export const cache: Map<string, number> | null = null;'],
    ['a key of a destructuring', 'export const { Map: other } = { Map: 1 };'],
    [
      'a default value of a destructuring',
      'export const { other = Map } = {} as { other?: unknown };',
    ],
  ])(
    "should be read by a trait whose component's module has it as %s",
    async (__, before) => {
      const code = await build({
        'component.ts': component(`${before}\n`),
        'trait.ts': READS_MAP,
      });

      expect(code).toContain('return new Map();');
    },
  );

  it.each([
    ['a variable', 'export const Map = 1;'],
    ['a variable of a destructuring', 'export const { m: Map } = { m: 1 };'],
  ])(
    "should be refused to a trait whose component's module binds it as %s",
    async (__, before) => {
      const built = build({
        'component.ts': component(`${before}\n`),
        'trait.ts': READS_MAP,
      });

      await expect(built).rejects.toThrow('trait-binding-shadowed');
    },
  );

  it("should not make a call's result a base for a trait with a static", async () => {
    const built = build({
      'component.ts': `${COMPOSE}${NAMEABLE}const make = (Base: typeof HTMLElement) => class extends Base {};
const M = make(HTMLElement);
${composition('M', 'Nameable')}`,
    });

    await expect(built).rejects.toThrow('static-kind');
  });
});
