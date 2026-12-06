// P-c: does Vite's dev server pick up an edited macro module? Starts a dev
// server over a project with its own macro, `@tag`, which writes a field.
// Then:
//
// 1. edits the macro module, `tag.macro.ts`, and asks for the using module
//    again;
// 2. edits a module that the macro module imports, `words.ts`, and asks again.
//
// 3. repeats 1 with a control whose `addWatchFile` does nothing.
//
// Each request goes through `server.transformRequest`, as a browser's would,
// after the watcher has seen the change.
//
// Run from the repository root, after `just build` in packages/macros:
//   node .plan/macros-1/probes/stage-a-p-c-dev-reload.ts
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createServer, type Plugin } from 'vite';
import { macros } from '../../../packages/macros/vite.js';

const PACKAGE = join(import.meta.dirname, '../../../packages/macros');

function macroSource(version: string): string {
  return `import { suffix } from './words.ts';

export const tag = {
  decorator(context) {
    context.insertAtBodyStart(\`\\n  tag = '${version}\${suffix}';\`);
  },
};
`;
}

/** The plugin as it is, and a control whose `addWatchFile` does nothing. */
function variants(): Record<string, Plugin> {
  const plugin = macros();
  const { handler } = plugin.transform as {
    handler: (this: object, code: string, id: string) => unknown;
  };

  return {
    'the plugin': macros(),
    'control, addWatchFile a no-op': {
      ...plugin,
      transform: {
        order: 'pre',
        handler(code: string, id: string) {
          const context = new Proxy(this, {
            get: (target, key) => {
              if (key === 'addWatchFile') {
                return () => {};
              }
              const value: unknown = Reflect.get(target, key);

              return typeof value === 'function' ? value.bind(target) : value;
            },
          });

          return handler.call(context, code, id);
        },
      },
    } as Plugin,
  };
}

for (const [label, plugin] of Object.entries(variants())) {
  console.log(`== ${label}`);
  let transforms = 0;
  const dir = await mkdtemp(join(PACKAGE, '.probe-c-'));
  const server = await createServer({
    configFile: false,
    root: dir,
    logLevel: 'silent',
    plugins: [
      plugin,
      {
        name: 'count-transforms',
        transform(_code: string, id: string) {
          if (id.endsWith('/main.ts')) {
            transforms += 1;
          }
        },
      },
    ],
    server: { port: 0, strictPort: false },
  });
  try {
    await writeFile(
      join(dir, 'tag.ts'),
      `export function tag(_value: unknown, _context: ClassMethodDecoratorContext): void {}\n`,
    );
    await writeFile(join(dir, 'words.ts'), `export const suffix = '-a';\n`);
    await writeFile(join(dir, 'tag.macro.ts'), macroSource('v1'));
    await writeFile(
      join(dir, 'main.ts'),
      `import { tag } from './tag.ts';

  export class Tagged {
    @tag
    method(): void {}
  }
  `,
    );
    await server.listen();

    /** The field that the served module holds. */
    const served = async (): Promise<string> => {
      const result = await server.transformRequest('/main.ts');

      const tag =
        /tag = ["']([^"']*)["']/u.exec(result?.code ?? '')?.[1] ?? '(none)';

      return `tag = '${tag}', main.ts transformed ${transforms} times so far`;
    };

    /** Edits a file and waits until the watcher has reported it. */
    const edit = async (name: string, text: string): Promise<void> => {
      const changed = new Promise<void>((resolve) => {
        const onChange = (file: string): void => {
          if (file.endsWith(name)) {
            server.watcher.off('change', onChange);
            resolve();
          }
        };
        server.watcher.on('change', onChange);
      });
      // The mtime must move, so that the plugin imports the module again.
      await new Promise((resolve) => setTimeout(resolve, 20));
      await writeFile(join(dir, name), text);
      await changed;
      // Lets the server's own change handlers run first.
      await new Promise((resolve) => setTimeout(resolve, 100));
    };

    console.log(`first request: ${await served()}`);
    console.log(`the same request again: ${await served()}`);
    await edit('tag.macro.ts', macroSource('v2'));
    console.log(`after editing tag.macro.ts to v2: ${await served()}`);
    await edit('words.ts', `export const suffix = '-b';\n`);
    console.log(
      `after editing words.ts, which the macro imports, to -b: ${await served()}`,
    );
  } finally {
    await server.close();
    await rm(dir, { recursive: true, force: true });
  }
}
