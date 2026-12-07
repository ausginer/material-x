// P-b: do the macros run before the trait flattener, in either order of the
// two plugins in Vite's plugin array? Builds, in Vite 8 and with each order:
//
// 1. a component with `@bind` on a public and a private method, composing a
//    trait with no constructor, and runs it;
// 2. a component composing a trait that has `@bind` on a public method, and
//    one on a private method, and reports what the build says;
// 3. a component with `@bind` composing a trait that has a constructor, where
//    only a binding field that the flattener reads gives `component-field`.
//
// Run from the repository root, after `just build` in packages/macros:
//   node .plan/macros-1/probes/stage-a-p-b-order.ts
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { build, type InlineConfig, type Rolldown } from 'vite';
import { macros } from '../../../packages/macros/vite.js';
import { viteTraitsPlugin } from '../../../packages/vite-traits-plugin/index.js';

const PACKAGE = join(import.meta.dirname, '../../../packages/macros');
const BIND = join(PACKAGE, 'bind.js');

const files: Record<string, string> = {
  'base.ts': `export class Base {
  static observedAttributes: readonly string[] = [];
}
`,
  'greeter.ts': `import { AnyElement } from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

@trait
export class Greeter extends AnyElement {
  greet(): string {
    return 'hello';
  }
}
`,
  'component.ts': `import { bind } from '${BIND}';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import { Base } from './base.ts';
import type { Greeter } from './greeter.ts';

const ComponentBase: Composed<typeof Base, [typeof Greeter]> = compose(Base);

class Component extends ComponentBase {
  name = 'component';

  @bind
  handle(): string {
    return \`\${this.greet()} from \${this.name}\`;
  }

  @bind #secret(): string {
    return this.name;
  }

  secret(): () => string {
    return this.#secret;
  }
}

const component = new Component();
const { handle } = component;
globalThis.result = [handle(), component.secret()()];
`,
  'bound-trait.ts': `import { bind } from '${BIND}';
import { AnyElement } from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

@trait
export class Bound extends AnyElement {
  @bind
  press(): string {
    return 'pressed';
  }
}
`,
  'bound-private-trait.ts': `import { bind } from '${BIND}';
import { AnyElement } from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

@trait
export class BoundPrivate extends AnyElement {
  @bind #press(): string {
    return 'pressed';
  }

  press(): string {
    return this.#press();
  }
}
`,
  'bound-consumer.ts': `import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import { Base } from './base.ts';
import type { Bound } from './bound-trait.ts';

const B: Composed<typeof Base, [typeof Bound]> = compose(Base);
class C extends B {}
globalThis.result = [new C().press()];
`,
  'bound-private-consumer.ts': `import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import { Base } from './base.ts';
import type { BoundPrivate } from './bound-private-trait.ts';

const B: Composed<typeof Base, [typeof BoundPrivate]> = compose(Base);
class C extends B {}
globalThis.result = [new C().press()];
`,
  'stateful.ts': `import { AnyElement } from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

@trait
export class Stateful extends AnyElement {
  constructor() {
    super();
  }
}
`,
  // Discriminates the order: the flattener reports \`component-field\` only
  // when it reads the component after the macros wrote the binding field.
  'field-consumer.ts': `import { bind } from '${BIND}';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import { Base } from './base.ts';
import type { Stateful } from './stateful.ts';

const B: Composed<typeof Base, [typeof Stateful]> = compose(Base);
class C extends B {
  @bind
  handle(): string {
    return 'handled';
  }
}
const { handle } = new C();
globalThis.result = [handle()];
`,
  // The trait module itself, as a build that imports it as a value reads it.
  'bound-trait-entry.ts': `import { Bound } from './bound-trait.ts';
globalThis.result = [typeof Bound];
`,
};

// Inside the package, so that `@ydinjs/core` resolves, and outside any
// `node_modules`, so that the fixtures are the own project.
const dir = await mkdtemp(join(PACKAGE, '.probe-b-'));
try {
  for (const [name, text] of Object.entries(files)) {
    // oxlint-disable-next-line no-await-in-loop
    await writeFile(join(dir, name), text);
  }

  const orders = {
    'macros first': () => [macros(), ...viteTraitsPlugin()],
    'flattener first': () => [...viteTraitsPlugin(), macros()],
    // The control: the macros' transform without \`order: 'pre'\`.
    'control, flattener first, no hook order': () => {
      const plugin = macros();
      const { handler } = plugin.transform as { handler: unknown };

      return [...viteTraitsPlugin(), { ...plugin, transform: handler }];
    },
  };

  for (const [order, plugins] of Object.entries(orders)) {
    console.log(`== ${order}`);
    for (const entry of [
      'component.ts',
      'bound-consumer.ts',
      'bound-private-consumer.ts',
      'bound-trait-entry.ts',
      'field-consumer.ts',
    ]) {
      const config: InlineConfig = {
        configFile: false,
        root: dir,
        logLevel: 'silent',
        plugins: plugins(),
        build: {
          write: false,
          minify: false,
          rolldownOptions: { input: join(dir, entry) },
        },
      };
      try {
        // oxlint-disable-next-line no-await-in-loop
        const result = (await build(config)) as Rolldown.RolldownOutput;
        const code = result.output
          .map((chunk) => ('code' in chunk ? chunk.code : ''))
          .join('\n');
        // oxlint-disable-next-line no-await-in-loop
        await import(
          `data:text/javascript,${encodeURIComponent(`${code}\n//${Math.random()}`)}`
        );
        console.log(
          `${entry}: built and ran;`,
          JSON.stringify((globalThis as { result?: unknown }).result),
          code.includes('@bind') ? '(the output holds @bind)' : '',
        );
      } catch (error) {
        const message = String((error as Error).message);
        const line = message
          .split('\n')
          .find(
            (text) =>
              /\[[a-z-]+\]|rror:/u.test(text) &&
              !text.startsWith('Build failed'),
          );
        console.log(`${entry}: failed: ${line?.trim() ?? message}`);
      }
    }
  }
} finally {
  await rm(dir, { recursive: true, force: true });
}
