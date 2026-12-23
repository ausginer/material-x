import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rolldown, watch, type Plugin as RolldownPlugin } from 'rolldown';
import {
  build as viteBuild,
  createServer,
  type Rolldown,
  type ViteDevServer,
} from 'vite';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { constructHTMLTemplate } from '../src/index.ts';

/**
 * Templates that include other files with `<!--#include "path"-->`, through the
 * plugin in rolldown, in Vite's build and on its dev server.
 */
const HOST = "import template from './host.tpl.html';\nexport { template };\n";

let root: string;
let count = 0;

/** Writes `files` into a fresh directory and returns its path. */
async function tree(files: Readonly<Record<string, string>>): Promise<string> {
  count += 1;
  const dir = join(root, `case-${count}`);
  await Promise.all(
    Object.entries(files).map(async ([name, text]) => {
      const file = join(dir, name);
      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, text);
    }),
  );

  return dir;
}

/** The markup that a compiled template module sets. */
function markup(code: string | undefined): string {
  const literal = /tpl\.innerHTML = (".*");/u.exec(code ?? '')?.[1];
  if (literal === undefined) {
    throw new Error(`not a compiled template: ${code}`);
  }

  return JSON.parse(literal) as string;
}

/** The markup of each template that a build of `host.ts` compiles, by file. */
async function build(dir: string): Promise<Readonly<Record<string, string>>> {
  const templates: Record<string, string> = {};
  const recorder: RolldownPlugin = {
    name: 'recorder',
    transform(code, id) {
      const file = id.slice(dir.length + 1).split('?', 1)[0]!;
      if (file.endsWith('.tpl.html')) {
        templates[file] = markup(code);
      }

      return null;
    },
  };
  const bundle = await rolldown({
    input: join(dir, 'host.ts'),
    cwd: dir,
    plugins: [constructHTMLTemplate(), recorder],
    logLevel: 'silent',
  });
  await bundle.generate({ format: 'es' });
  await bundle.close();

  return templates;
}

beforeAll(async () => {
  root = await mkdtemp(
    join(fileURLToPath(new URL('./', import.meta.url)), 'gen-includes-'),
  );
});

afterAll(async () => {
  await rm(root, { recursive: true, force: true });
});

describe('an include in a template', () => {
  it("should be replaced by the file's markup", async () => {
    const dir = await tree({
      'host.ts': HOST,
      'host.tpl.html':
        '<div>\n  <span></span>\n  <!--#include "./a.tpl.html"-->\n</div>\n',
      'a.tpl.html': '<i class="a"></i>\n',
    });

    await expect(build(dir)).resolves.toEqual({
      'host.tpl.html': '<div><span></span><i class=a></i></div>',
    });
  });

  it('should resolve a nested include against the file that holds it', async () => {
    const dir = await tree({
      'host.ts': HOST,
      'host.tpl.html': '<div><!--#include "./lib/a/a.tpl.html"--></div>\n',
      'lib/a/a.tpl.html': '<i><!--#include "../b/b.tpl.html"--></i>\n',
      'lib/b/b.tpl.html': '<b></b>\n',
    });

    await expect(build(dir)).resolves.toEqual({
      'host.tpl.html': '<div><i><b></b></i></div>',
    });
  });

  it('should be replaced in each template that includes the file', async () => {
    const dir = await tree({
      'host.ts': `${HOST}import other from './other.tpl.html';\nexport { other };\n`,
      'host.tpl.html': '<div><!--#include "./a.tpl.html"--></div>\n',
      'other.tpl.html': '<section><!--#include "./a.tpl.html"--></section>\n',
      'a.tpl.html': '<i></i>\n',
    });

    await expect(build(dir)).resolves.toEqual({
      'host.tpl.html': '<div><i></i></div>',
      'other.tpl.html': '<section><i></i></section>',
    });
  });

  it('should be replaced at each place that includes one file, directly and through another', async () => {
    const dir = await tree({
      'host.ts': HOST,
      'host.tpl.html':
        '<div><!--#include "./a.tpl.html"--><!--#include "./b.tpl.html"--><!--#include "./a.tpl.html"--></div>\n',
      'a.tpl.html': '<i></i>\n',
      'b.tpl.html': '<b><!--#include "./a.tpl.html"--></b>\n',
    });

    await expect(build(dir)).resolves.toEqual({
      'host.tpl.html': '<div><i></i><b><i></i></b><i></i></div>',
    });
  });

  it('should leave every other comment to the minifier, which drops it', async () => {
    const dir = await tree({
      'host.ts': HOST,
      'host.tpl.html': '<div><!-- #include "./a.tpl.html" --><i></i></div>\n',
    });

    await expect(build(dir)).resolves.toEqual({
      'host.tpl.html': '<div><i></i></div>',
    });
  });

  it("should be replaced in Vite's application build", async () => {
    const dir = await tree({
      'host.ts': `${HOST}globalThis.template = template;\n`,
      'host.tpl.html': '<div><!--#include "./a.tpl.html"--></div>\n',
      'a.tpl.html': '<i class="a"></i>\n',
    });
    const result = (await viteBuild({
      configFile: false,
      root: dir,
      logLevel: 'silent',
      plugins: [constructHTMLTemplate()],
      build: {
        write: false,
        minify: false,
        rolldownOptions: { input: join(dir, 'host.ts') },
      },
    })) as Rolldown.RolldownOutput;
    const code = result.output
      .map((chunk) => ('code' in chunk ? chunk.code : ''))
      .join('\n');

    expect(markup(code)).toBe('<div><i class=a></i></div>');
  });
});

describe('build errors of includes', () => {
  it.each([
    [
      "a file that doesn't exist",
      { 'host.tpl.html': '<div><!--#include "./none.tpl.html"--></div>\n' },
      'host.tpl.html',
      'the include of "./none.tpl.html" can\'t be read',
    ],
    [
      "a file that doesn't exist, in an included file",
      {
        'host.tpl.html': '<div><!--#include "./lib/a.tpl.html"--></div>\n',
        'lib/a.tpl.html': '<i><!--#include "./none.tpl.html"--></i>\n',
      },
      'lib/a.tpl.html',
      'the include of "./none.tpl.html" can\'t be read',
    ],
    [
      'a file that includes itself',
      { 'host.tpl.html': '<div><!--#include "./host.tpl.html"--></div>\n' },
      'host.tpl.html',
      'the include of "./host.tpl.html" is a cycle',
    ],
    [
      'a file that includes itself through another',
      {
        'host.tpl.html': '<div><!--#include "./lib/a.tpl.html"--></div>\n',
        'lib/a.tpl.html': '<i><!--#include "../host.tpl.html"--></i>\n',
      },
      'lib/a.tpl.html',
      'the include of "../host.tpl.html" is a cycle',
    ],
    ...[
      '<!--#inclued "./a.tpl.html"-->',
      '<!--#include "./a.tpl.html" -->',
      '<!--#include ./a.tpl.html-->',
      '<!--#include ""-->',
      '<!--#ripple-->',
    ].map(
      (comment) =>
        [
          `the comment ${comment}`,
          {
            'host.tpl.html': `<div>${comment}<i></i></div>\n`,
            'a.tpl.html': '<i></i>\n',
          },
          'host.tpl.html',
          `${comment} isn't an include`,
        ] as const,
    ),
    [
      'a comment that never ends',
      { 'host.tpl.html': '<div><!--#include "./a.tpl.html"' },
      'host.tpl.html',
      '<!--#include "./a.tpl.html" isn\'t an include',
    ],
  ] as const)(
    'should fail for %s, and name the file and the path',
    async (_, files, file, message) => {
      const dir = await tree({ 'host.ts': HOST, ...files });

      await expect(build(dir)).rejects.toThrow(
        `${join(dir, file)}: ${message}`,
      );
    },
  );
});

const NESTED = {
  'host.ts': HOST,
  'host.tpl.html': '<button><!--#include "./lib/a.tpl.html"--></button>\n',
  'lib/a.tpl.html': '<i><!--#include "./b.tpl.html"--></i>\n',
  'lib/b.tpl.html': '<b></b>\n',
} as const;

const WAIT = { timeout: 10_000, interval: 100 } as const;

/** The time of a row that waits for more than one rebuild. */
const REBUILDS = 50_000;

describe('an include on the dev server', () => {
  let server: ViteDevServer;
  let dir: string;

  beforeAll(async () => {
    dir = await tree(NESTED);
    server = await createServer({
      configFile: false,
      root: dir,
      logLevel: 'silent',
      plugins: [constructHTMLTemplate()],
      server: { hmr: false },
    });
  });

  afterAll(async () => {
    await server.close();
  });

  /** The markup of `host.ts`'s template, as the server serves it now. */
  async function served(): Promise<string> {
    const { client } = server.environments;
    const host = await client.transformRequest('/host.ts');
    const url = /from "([^"]+tpl\.html[^"]*)"/u.exec(host?.code ?? '')?.[1];

    return markup((await client.transformRequest(url!))?.code);
  }

  /**
   * Writes `text` to the file `name` of `lib` once the server watches the file.
   * The watcher goes through the root after `createServer` returns, and a write
   * before it reaches the file gives no event. It lists a file in the same step
   * that starts to watch it. The `ready` event can come before that step.
   */
  async function change(name: string, text: string): Promise<void> {
    const lib = join(dir, 'lib');
    await vi.waitFor(() => {
      expect(server.watcher.getWatched()[lib]).toContain(name);
    }, WAIT);
    await writeFile(join(lib, name), text);
  }

  it("should be replaced by the file's markup", async () => {
    await expect(served()).resolves.toBe('<button><i><b></b></i></button>');
  });

  it(
    'should be replaced again after an included file changes, directly and through another',
    async () => {
      await served();
      await change('b.tpl.html', '<b class="new"></b>\n');
      await vi.waitFor(async () => {
        expect(await served()).toBe(
          '<button><i><b class=new></b></i></button>',
        );
      }, WAIT);

      await change('a.tpl.html', '<u></u>\n');
      await vi.waitFor(async () => {
        expect(await served()).toBe('<button><u></u></button>');
      }, WAIT);
    },
    REBUILDS,
  );
});

describe('an include in watch mode', () => {
  it(
    'should be replaced again after an included file changes, directly and through another',
    async () => {
      const dir = await tree(NESTED);
      const file = join(dir, 'out/host.js');
      const built = async () => markup(await readFile(file, 'utf8'));
      const watcher = watch({
        input: join(dir, 'host.ts'),
        cwd: dir,
        plugins: [constructHTMLTemplate()],
        logLevel: 'silent',
        output: { dir: join(dir, 'out') },
      });

      try {
        await vi.waitFor(async () => {
          expect(await built()).toBe('<button><i><b></b></i></button>');
        }, WAIT);

        await writeFile(join(dir, 'lib/b.tpl.html'), '<b class="new"></b>\n');
        await vi.waitFor(async () => {
          expect(await built()).toBe(
            '<button><i><b class=new></b></i></button>',
          );
        }, WAIT);

        await writeFile(join(dir, 'lib/a.tpl.html'), '<u></u>\n');
        await vi.waitFor(async () => {
          expect(await built()).toBe('<button><u></u></button>');
        }, WAIT);
      } finally {
        await watcher.close();
      }
    },
    REBUILDS,
  );
});
