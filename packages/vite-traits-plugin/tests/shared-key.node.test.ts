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

describe.each(Object.entries(BUILDS))(
  'a shared key through %s',
  (host, build) => {
    it.each(CASES)(
      'should give %s',
      async (name, source, answers, expected) => {
        const work = join(dir, `${host}-${name.replaceAll(/\W+/gu, '-')}`);
        const warnings: string[] = [];
        await mkdir(work);
        await writeFile(join(work, 'foo.ts'), source);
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

        expect({
          describe: foo.describe?.(),
          label: foo.label,
          make: typeof make === 'function' ? make() : make,
        }).toEqual(answers);
        expect(warnings).toEqual(expected);
      },
    );
  },
);
