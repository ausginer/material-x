import { mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { rolldown, type Plugin } from 'rolldown';
import { build as tsdown } from 'tsdown';
import { build as vite } from 'vite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { viteTraitsPlugin } from '../src/plugin.ts';
import { FIXTURES } from './helpers.ts';

/**
 * A key that two traits supply, or a trait and the component, in a `.ts`
 * component through each build. Rolldown refuses a TypeScript class that has
 * one key twice, and Vite removes the types before rolldown parses the module,
 * so only a build without Vite shows a member that was left in.
 */
const HEADER = `import { bound, compose, trait, type Composed } from '@ydinjs/core/traits/composition.js';

class Base {}

const Bound = bound<Base>();
`;

/** A component of `First` and, when it has members, `Second`. */
function component(first: string, second: string, own: string): string {
  const traits = Object.entries({ First: first, Second: second }).filter(
    ([, body]) => body,
  );

  return `${HEADER}${traits
    .map(([name, body]) => `\n@trait\nclass ${name} extends Bound {${body}}\n`)
    .join('')}
const FooBase: Composed<typeof Base, [${traits
    .map(([name]) => `typeof ${name}`)
    .join(', ')}]> = compose(Base);

export class Foo extends FooBase {${own}}
`;
}

const method = (text: string): string =>
  `describe(): string { return '${text}'; }`;
const pair = (text: string): string =>
  `get label(): string { return '${text}'; } set label(_value: string) {}`;

const CONFLICT = (key: string): string =>
  `traits First and Second both supply ${key}; Second's wins`;

type Answers = Readonly<{ describe?: string; label?: string; make?: string }>;

/** The built class, as a case's members give it. */
type FooClass = Readonly<{ make?: string | (() => string) }> &
  (new () => Readonly<{ describe?: () => string; label?: string }>);

/** The members of each source, what the class gives, and the warnings. */
const CASES: ReadonlyArray<
  readonly [
    name: string,
    source: string,
    answers: Answers,
    warnings: readonly string[],
  ]
> = [
  [
    "the component's method over a trait's",
    component(method('first'), '', method('own')),
    { describe: 'own' },
    [],
  ],
  [
    "the component's method over two traits'",
    component(method('first'), method('second'), method('own')),
    { describe: 'own' },
    [],
  ],
  [
    "the component's field over a trait's method",
    component(method('first'), '', "describe = (): string => 'own';"),
    { describe: 'own' },
    [],
  ],
  [
    "the trait's method under the component's method with no body",
    component(
      "describe?(): string { return 'first'; }",
      '',
      'describe?(): string;',
    ),
    { describe: 'first' },
    [],
  ],
  [
    "the trait's static method under the component's with no body",
    component(
      "static make?(): string { return 'first'; }",
      '',
      'static make?(): string;',
    ),
    { make: 'first' },
    [],
  ],
  [
    "the later trait's method",
    component(method('first'), method('second'), ''),
    { describe: 'second' },
    [CONFLICT('describe')],
  ],
  [
    "the later trait's static method",
    component(
      "static make(): string { return 'first'; }",
      "static make(): string { return 'second'; }",
      '',
    ),
    { make: 'second' },
    [CONFLICT('make')],
  ],
  [
    "the later trait's accessor pair",
    component(pair('first'), pair('second'), ''),
    { label: 'second' },
    [CONFLICT('label')],
  ],
  [
    "the later trait's method over a getter",
    component(
      "get describe(): () => string { return () => 'first'; }",
      method('second'),
      '',
    ),
    { describe: 'second' },
    [CONFLICT('describe')],
  ],
  [
    "the later trait's static method over a simple static",
    component(
      "static make: string = 'first';",
      "static make(): string { return 'second'; }",
      '',
    ),
    { make: 'second' },
    [CONFLICT('make')],
  ],
  [
    "the later trait's simple static over a static method",
    component(
      "static make(): string { return 'first'; }",
      "static make: string = 'second';",
      '',
    ),
    { make: 'second' },
    [CONFLICT('make')],
  ],
];

/**
 * The component's field with no value over a trait's member. With
 * `useDefineForClassFields` off, the field defines nothing.
 */
const NO_VALUE: ReadonlyArray<
  readonly [name: string, source: string, answers: Answers]
> = [
  [
    'method',
    component(method('first'), '', 'describe!: () => string;'),
    { describe: 'first' },
  ],
  [
    'accessor pair',
    component(pair('first'), '', 'label!: string;'),
    { label: 'first' },
  ],
  [
    'static method',
    component(
      "static make(): string { return 'first'; }",
      '',
      'static make: () => string;',
    ),
    { make: 'first' },
  ],
];

const EXTERNAL = [/^@ydinjs\//u];

let dir: string;

/** Collects the flattener's warnings of a build. */
function collector(warnings: string[]): Plugin {
  return {
    name: 'collector',
    onLog(_level, { message }) {
      const [, text] =
        /trait-flattener \(trait-member-conflict\): (.*)/u.exec(message) ?? [];
      if (text) {
        warnings.push(text);
      }

      // The host prints nothing.
      return false;
    },
  };
}

type Build = (
  input: string,
  outDir: string,
  plugins: Plugin[],
) => Promise<unknown>;

const BUILDS: Readonly<Record<string, Build>> = {
  rolldown: async (input, outDir, plugins) => {
    const bundle = await rolldown({
      input,
      external: EXTERNAL,
      plugins,
      logLevel: 'warn',
    });
    await bundle.write({ dir: outDir, format: 'es' });
    await bundle.close();
  },
  tsdown: (input, outDir, plugins) =>
    tsdown({
      config: false,
      entry: input,
      outDir,
      format: 'esm',
      platform: 'neutral',
      tsconfig: fileURLToPath(new URL('../tsconfig.json', import.meta.url)),
      dts: false,
      deps: { neverBundle: EXTERNAL },
      plugins,
      failOnWarn: false,
      // tsdown gives a plugin no warning at `silent`.
      logLevel: 'warn',
    }),
  vite: (input, outDir, plugins) =>
    vite({
      configFile: false,
      root: dir,
      logLevel: 'silent',
      plugins,
      build: {
        outDir,
        minify: false,
        lib: { entry: input, formats: ['es'], fileName: 'foo' },
        rolldownOptions: { external: EXTERNAL },
      },
    }),
};

beforeAll(async () => {
  dir = await mkdtemp(join(fileURLToPath(FIXTURES), 'gen-'));
  // Vite reads the nearest manifest for a library's file names.
  await writeFile(join(dir, 'package.json'), '{"type":"module"}');
});

afterAll(async () => {
  await rm(dir, { recursive: true, force: true });
});

/** Builds `source` in the new directory `name`, and reads the built class. */
async function buildAndRead(
  build: Build,
  name: string,
  source: string,
  compilerOptions?: Readonly<Record<string, unknown>>,
): Promise<Readonly<{ answers: Answers; warnings: readonly string[] }>> {
  const work = join(dir, name.replaceAll(/\W+/gu, '-'));
  const warnings: string[] = [];
  await mkdir(work);
  await writeFile(join(work, 'foo.ts'), source);
  if (compilerOptions) {
    // Vite reads the nearest configuration to the module.
    await writeFile(
      join(work, 'tsconfig.json'),
      JSON.stringify({ compilerOptions }),
    );
  }
  await build(join(work, 'foo.ts'), join(work, 'out'), [
    viteTraitsPlugin(),
    collector(warnings),
  ] as Plugin[]);
  const [file] = await readdir(join(work, 'out'));
  const { Foo } = (await import(
    pathToFileURL(join(work, 'out', file!)).href
  )) as { Foo: FooClass };
  const foo = new Foo();
  const { make } = Foo;

  return {
    answers: {
      describe: foo.describe?.(),
      label: foo.label,
      make: typeof make === 'function' ? make() : make,
    },
    warnings,
  };
}

describe.each(Object.entries(BUILDS))(
  'a shared key through %s',
  (host, build) => {
    it.each(CASES)(
      'should give %s',
      async (name, source, answers, expected) => {
        const built = await buildAndRead(build, `${host}-${name}`, source);

        expect(built.answers).toEqual(answers);
        expect(built.warnings).toEqual(expected);
      },
    );
  },
);

describe("a component's field with no value through vite", () => {
  it.each(NO_VALUE)(
    "should give the trait's %s with useDefineForClassFields off",
    async (name, source, answers) => {
      const built = await buildAndRead(
        BUILDS['vite']!,
        `no-value-${name}`,
        source,
        { target: 'esnext', useDefineForClassFields: false },
      );

      expect(built).toEqual({ answers, warnings: [] });
    },
  );
});
