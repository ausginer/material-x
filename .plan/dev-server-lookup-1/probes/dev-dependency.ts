// The architect's probe for a dependency's macro on Vite's dev server: whether
// `macros()` finds the macro of an allowed package under `node_modules` when
// the dev server serves a module that uses it, as Vite's build finds it.
//
// Two dependencies, each a decorator macro that writes `origin` into the class
// it decorates: `dependency/mark.js`, which `allow` names, and
// `@ydinjs/macros/bind.js`, the package's own `@bind`, copied under
// `node_modules` as an npm consumer installs it. For each, the probe prints:
// what Vite's build gives; what the dev server serves, with the optimizer of
// dependencies as configured by default; and the same with the package in
// `optimizeDeps.exclude`. A probe plugin's transform also prints the id that
// the dev server's `this.resolve` gives for the specifier, which is the id
// whose `.macro` sibling the lookup reads.
//
// Run from `packages/macros`, after its build (`bind.js` and `bind.macro.js`):
// node ../../.plan/dev-server-lookup-1/probes/dev-dependency.ts
import { join, relative } from 'node:path';
import { createServer, type InlineConfig, type Plugin } from 'vite';
import { macros } from '../../../packages/macros/src/vite.ts';
import {
  buildWithVite,
  PACKAGE,
  removeTree,
  writeTree,
} from '../../../packages/macros/tests/fixtures.ts';

const own = 'node_modules/@ydinjs/macros';
const dir = await writeTree({
  'node_modules/dependency/package.json': JSON.stringify({
    name: 'dependency',
    type: 'module',
  }),
  'node_modules/dependency/mark.js': 'export function mark() {}\n',
  'node_modules/dependency/mark.macro.js': `export const mark = {
  decorator(context) {
    context.insertAtBodyStart('\\n  origin = "dependency";');
  },
};
`,
  [`${own}/package.json`]: { copy: join(PACKAGE, 'package.json') },
  [`${own}/bind.js`]: { copy: join(PACKAGE, 'bind.js') },
  [`${own}/bind.d.ts`]: { copy: join(PACKAGE, 'bind.d.ts') },
  [`${own}/bind.macro.js`]: { copy: join(PACKAGE, 'bind.macro.js') },
  'dependency.ts': `import { mark } from 'dependency/mark.js';
export class A {
  @mark m() {}
}
`,
  'own.ts': `import { bind } from '@ydinjs/macros/bind.js';
export class A {
  @bind m() {}
}
`,
});

const cases = [
  {
    entry: 'dependency.ts',
    specifier: 'dependency/mark.js',
    pkg: 'dependency',
    expanded: 'origin = "dependency"',
  },
  {
    entry: 'own.ts',
    specifier: '@ydinjs/macros/bind.js',
    pkg: '@ydinjs/macros',
    expanded: 'm = this.m.bind(this)',
  },
] as const;

const plugins = () => [macros({ allow: ['dependency'] })];

/** What `this.resolve` gives in the dev server's transform, by importer. */
function resolution(specifier: string, seen: string[]): Plugin {
  return {
    name: 'probe-resolution',
    async transform(_code, id) {
      if (id.endsWith('.ts')) {
        const resolved = await this.resolve(specifier, id, { skipSelf: true });
        seen.push(resolved ? relative(dir, resolved.id) : 'null');
      }

      return null;
    },
  };
}

async function serve(
  entry: string,
  specifier: string,
  config: InlineConfig,
): Promise<string> {
  const seen: string[] = [];
  const server = await createServer({
    root: dir,
    configFile: false,
    logLevel: 'silent',
    plugins: [...plugins(), resolution(specifier, seen)],
    server: { middlewareMode: true },
    ...config,
  });

  try {
    const code = (await server.transformRequest(`/${entry}`))?.code ?? '';
    const decorator = /^\s*@\w+/mu.test(code) ? 'kept' : 'removed';

    return `resolves to ${seen.join(', ')}; decorator ${decorator}; ${
      code.includes(expanded(entry)) ? 'expanded' : 'NOT expanded'
    }`;
  } finally {
    await server.close();
  }
}

const expanded = (entry: string) =>
  cases.find((c) => c.entry === entry)!.expanded;

try {
  for (const { entry, specifier, pkg } of cases) {
    const built = await buildWithVite(dir, entry, plugins());
    console.log(`${entry}, ${specifier}`);
    console.log(
      `  vite build: ${built.includes(expanded(entry)) ? 'expanded' : 'NOT expanded'}`,
    );
    console.log(
      `  dev server, default optimizer: ${await serve(entry, specifier, {})}`,
    );
    console.log(
      `  dev server, optimizeDeps.exclude ['${pkg}']: ${await serve(
        entry,
        specifier,
        {
          optimizeDeps: { exclude: [pkg] },
        },
      )}`,
    );
  }
} finally {
  await removeTree(dir);
}
