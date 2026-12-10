// The architect's probe for `repo:RD-157`: what the trait flattener copies
// into a component's module from a trait member that calls an imported
// function, and when, against the macros' transform.
//
// A trait's method calls `stamp()`, imported from `./stamp.ts`. A component
// composes the trait. The build is Vite's, with `macros()` and the flattener,
// in either order of the two. Two recorders read the component's module: one
// right after the macros' `pre` transform, and one after every transform. The
// probe prints whether each reading holds the call and the import, and runs
// the built bundle.
//
// Run from `packages/macros`, after the builds of core, the flattener and the
// macros:
// node ../../.plan/call-macros-1/probes/trait-copy.ts
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { macros } from '@ydinjs/macros/vite';
import { viteTraitsPlugin } from '@ydinjs/vite-traits-plugin';
import type { Plugin } from 'vite';
import {
  buildWithVite,
  removeTree,
  writeTree,
} from '../../../packages/macros/tests/fixtures.ts';

const TREE = {
  'base.ts': `export class Base {
  static observedAttributes: readonly string[] = [];
}
`,
  'stamp.ts': `export function stamp(text: string): string {
  return \`[\${text}]\`;
}
`,
  'greeter.ts': `import { AnyElement } from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';
import { stamp } from './stamp.ts';

@trait
export class Greeter extends AnyElement {
  greet(name: string): string {
    return stamp(name);
  }
}
`,
  'component.ts': `import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import { Base } from './base.ts';
import type { Greeter } from './greeter.ts';

const ComponentBase: Composed<typeof Base, [typeof Greeter]> = compose(Base);

class Component extends ComponentBase {}

export const result: string = new Component().greet('component');
`,
};

/** Records the component module's text at the transform stage it runs in. */
function recorder(
  name: string,
  order: 'pre' | 'post',
  seen: Map<string, string>,
): Plugin {
  return {
    name,
    enforce: order,
    transform: {
      order,
      handler(code, id) {
        if (id.endsWith('/component.ts')) {
          seen.set(name, code);
        }

        return null;
      },
    },
  };
}

const describe = (code: string | undefined): string =>
  code === undefined
    ? 'not transformed'
    : `calls stamp: ${/\bstamp\(/u.test(code)}, imports stamp: ${/import\s*\{[^}]*\bstamp\b[^}]*\}/u.test(code)}`;

const dir = await writeTree(TREE);

try {
  for (const order of ['macros first', 'flattener first'] as const) {
    const seen = new Map<string, string>();
    // Placed right after the macros, the `pre` recorder runs after their
    // `pre` transform and before the flattener's, whose transform has the
    // default order.
    const expansion = [...macros(), recorder('after-macros', 'pre', seen)];
    const plugins =
      order === 'macros first'
        ? [...expansion, viteTraitsPlugin()]
        : [viteTraitsPlugin(), ...expansion];
    const code = await buildWithVite(dir, 'component.ts', [
      ...plugins,
      recorder('after-all', 'post', seen),
    ]);
    const out = join(dir, `out-${order.replace(' ', '-')}.js`);

    await writeFile(out, code);
    const { result } = (await import(pathToFileURL(out).href)) as {
      result: string;
    };

    console.log(`## ${order}`);
    console.log(
      `component.ts after the macros' transform: ${describe(seen.get('after-macros'))}`,
    );
    console.log(
      `component.ts after every transform: ${describe(seen.get('after-all'))}`,
    );
    console.log(`the bundle's result: ${JSON.stringify(result)}`);
    console.log('component.ts after every transform:');
    console.log(seen.get('after-all'));
  }
} finally {
  await removeTree(dir);
}
