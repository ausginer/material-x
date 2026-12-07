import { cp, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { viteTraitsPlugin } from '@ydinjs/vite-traits-plugin';
import { rolldown, type Plugin as RolldownPlugin } from 'rolldown';
import {
  build as viteBuild,
  createServer,
  type Rolldown,
  type ViteDevServer,
} from 'vite';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { constructHTMLTemplate } from '../src/index.ts';

/**
 * A template composed with its parts, through the two plugins: the traits
 * plugin rewrites the template's import to its variant, and this package
 * composes and compiles the variant.
 */
const IMPORTS = `import { definePart, withParts } from '@ydinjs/core/parts.js';\n`;

let root: string;
let count = 0;

/** Writes `files` into a fresh directory and returns its path. */
async function tree(files: Readonly<Record<string, string>>): Promise<string> {
  count += 1;
  const dir = join(root, `case-${count}`);
  await write(dir, files);

  return dir;
}

async function write(
  dir: string,
  files: Readonly<Record<string, string>>,
): Promise<void> {
  await Promise.all(
    Object.entries(files).map(async ([name, text]) => {
      const file = join(dir, name);
      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, text);
    }),
  );
}

/** A part's module: `$<name>` is the part `name`, with `subParts`. */
function part(name: string, subParts: readonly string[] = []): string {
  const locals = subParts.map((sub) => `$${sub}`);

  return `${IMPORTS}${subParts.map((sub) => `import { $${sub} } from './${sub}.ts';\n`).join('')}import template from './${name}.tpl.html';\n\nexport const $${name} = definePart('${name}', template${subParts.length > 0 ? `, [${locals.join(', ')}]` : ''});\n`;
}

/** A class's module that lists `parts` over the templates `templates`. */
function host(
  parts: readonly string[],
  templates: readonly string[] = ['host'],
): string {
  return `${IMPORTS}${parts.map((name) => `import { $${name} } from './${name}.ts';\n`).join('')}${templates.map((name) => `import ${name.replaceAll('-', '_')} from './${name}.tpl.html';\n`).join('')}\n@withParts(${parts.map((name) => `$${name}`).join(', ')})\nexport class Host {\n  static templates = [${templates.map((name) => name.replaceAll('-', '_')).join(', ')}];\n}\n`;
}

/** What a build of `entry` passed to the transforms after the two plugins. */
async function build(
  dir: string,
  entry = 'host.ts',
): Promise<Map<string, string>> {
  const seen = new Map<string, string>();
  const recorder: RolldownPlugin = {
    name: 'recorder',
    transform(code, id) {
      seen.set(id.slice(dir.length + 1), code);

      return null;
    },
  };
  const bundle = await rolldown({
    input: join(dir, entry),
    cwd: dir,
    plugins: [...viteTraitsPlugin(), constructHTMLTemplate(), recorder],
    external: [/^@ydinjs\//u],
    logLevel: 'silent',
  });
  await bundle.generate({ format: 'es' });
  await bundle.close();

  return seen;
}

/** The markup that a compiled template module sets. */
function markup(code: string | undefined): string {
  const literal = /tpl\.innerHTML = (".*");/u.exec(code ?? '')?.[1];
  if (literal === undefined) {
    throw new Error(`not a compiled template: ${code}`);
  }

  return JSON.parse(literal) as string;
}

/** The compiled template module of a build whose id starts with `name`. */
function template(seen: ReadonlyMap<string, string>, name: string): string {
  const ids = [...seen.keys()].filter((id) => id.startsWith(name));
  if (ids.length !== 1) {
    throw new Error(
      `${name}: ${ids.length} modules, ${[...seen.keys()].join(', ')}`,
    );
  }

  return markup(seen.get(ids[0]!));
}

beforeAll(async () => {
  root = await mkdtemp(
    join(fileURLToPath(new URL('./', import.meta.url)), 'gen-parts-'),
  );
});

afterAll(async () => {
  await rm(root, { recursive: true, force: true });
});

describe('a composed template', () => {
  it("should hold the part's markup at its marker", async () => {
    const dir = await tree({
      'a.ts': part('a'),
      'a.tpl.html': '<i class="a"></i>\n',
      'host.tpl.html': '<div>\n  <span></span>\n  <!--#a-->\n</div>\n',
      'host.ts': host(['a']),
    });

    expect(template(await build(dir), 'host.tpl.html?')).toBe(
      '<div><span></span><i class=a></i></div>',
    );
  });

  it("should fill a sub-part's marker in its parent's markup only", async () => {
    const dir = await tree({
      'a.ts': part('a', ['b']),
      'a.tpl.html': '<i class="a"><!--#b--></i>\n',
      'b.ts': part('b'),
      'b.tpl.html': '<b></b>\n',
      'host.tpl.html': '<div><!--#a--><!--#b--></div>\n',
      'host.ts': host(['a']),
    });

    expect(template(await build(dir), 'host.tpl.html?')).toBe(
      '<div><i class=a><b></b></i></div>',
    );
  });

  it('should fill each marker of a sub-part that two parts share', async () => {
    const dir = await tree({
      'a.ts': part('a', ['c']),
      'a.tpl.html': '<i><!--#c--></i>\n',
      'b.ts': part('b', ['c']),
      'b.tpl.html': '<b><!--#c--></b>\n',
      'c.ts': part('c', ['d']),
      'c.tpl.html': '<u><!--#d--></u>\n',
      'd.ts': part('d'),
      'd.tpl.html': '<s></s>\n',
      'host.tpl.html': '<div><!--#a--><!--#b--></div>\n',
      'host.ts': host(['a', 'b']),
    });

    expect(template(await build(dir), 'host.tpl.html?')).toBe(
      '<div><i><u><s></s></u></i><b><u><s></s></u></b></div>',
    );
  });

  it('should fill the markers of a part that the class and one of its parts both list', async () => {
    const dir = await tree({
      'a.ts': part('a', ['c']),
      'a.tpl.html': '<i><!--#c--></i>\n',
      'c.ts': part('c'),
      'c.tpl.html': '<u></u>\n',
      'host.tpl.html': '<div><!--#a--><!--#c--></div>\n',
      'host.ts': host(['a', 'c']),
    });

    expect(template(await build(dir), 'host.tpl.html?')).toBe(
      '<div><i><u></u></i><u></u></div>',
    );
  });

  it('should drop the marker of an unlisted part and every other comment', async () => {
    const dir = await tree({
      'a.ts': part('a'),
      'a.tpl.html': '<i></i>\n',
      'host.tpl.html': '<div><!--#z--><!-- a note --><!--#a--></div>\n',
      'host.ts': host(['a']),
    });

    expect(template(await build(dir), 'host.tpl.html?')).toBe(
      '<div><i></i></div>',
    );
  });

  it("should fill a part in each of the module's templates that marks it", async () => {
    const dir = await tree({
      'a.ts': part('a'),
      'a.tpl.html': '<i></i>\n',
      'host.tpl.html': '<div><!--#a--></div>\n',
      'other.tpl.html': '<section><!--#a--></section>\n',
      'host.ts': host(['a'], ['host', 'other']),
    });
    const seen = await build(dir);

    expect([
      template(seen, 'host.tpl.html?'),
      template(seen, 'other.tpl.html?'),
    ]).toEqual(['<div><i></i></div>', '<section><i></i></section>']);
  });

  it('should import a template with no marker of the parts as it is', async () => {
    const dir = await tree({
      'a.ts': part('a'),
      'a.tpl.html': '<i></i>\n',
      'host.tpl.html': '<div><!--#a--></div>\n',
      'plain.tpl.html': '<p></p>\n',
      'host.ts': host(['a'], ['host', 'plain']),
    });
    const seen = await build(dir);

    expect(seen.get('host.ts')).toContain("from './plain.tpl.html';");
  });

  it('should give the same specifier and text from two copies at two paths', async () => {
    const files = {
      'a.ts': part('a'),
      'a.tpl.html': '<i></i>\n',
      'host.tpl.html': '<div><!--#a--></div>\n',
      'host.ts': host(['a']),
    };
    const first = await tree(files);
    const second = join(await tree({}), 'nested', 'deeper');
    await cp(first, second, { recursive: true });
    const [one, two] = await Promise.all([build(first), build(second)]);
    const variant = (seen: ReadonlyMap<string, string>): string =>
      [...seen.keys()].find((id) => id.startsWith('host.tpl.html?'))!;

    expect([one.get('host.ts'), variant(one), one.get(variant(one))]).toEqual([
      two.get('host.ts'),
      variant(two),
      two.get(variant(two)),
    ]);
  });
});

describe("a composed template in Vite's application build", () => {
  it("should hold the part's markup", async () => {
    const dir = await tree({
      'a.ts': part('a'),
      'a.tpl.html': '<i class="a"></i>\n',
      'host.tpl.html': '<div><!--#a--></div>\n',
      'host.ts': `${host(['a'])}globalThis.host = Host;\n`,
    });
    const result = (await viteBuild({
      configFile: false,
      root: dir,
      logLevel: 'silent',
      plugins: [viteTraitsPlugin(), constructHTMLTemplate()],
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

describe('a composed template on the dev server', () => {
  let server: ViteDevServer;
  let dir: string;

  beforeAll(async () => {
    // The parts lie two levels away, so the variant's path climbs with a
    // bare `..` segment, which the server's URL normalization mustn't take.
    dir = await tree({
      'lib/parts/ripple.ts': part('ripple'),
      'lib/parts/ripple.tpl.html': '<div class="ripple"></div>\n',
      'lib/parts/wave.ts': part('wave'),
      'lib/parts/wave.tpl.html': '<span class="wave"></span>\n',
      'app/host/host.tpl.html': '<button><!--#ripple--></button>\n',
      'app/host/host.ts': host(['ripple']).replace(
        './ripple.ts',
        '../../lib/parts/ripple.ts',
      ),
    });
    server = await createServer({
      configFile: false,
      root: dir,
      logLevel: 'silent',
      plugins: [viteTraitsPlugin(), constructHTMLTemplate()],
      server: { hmr: false },
    });
  });

  afterAll(async () => {
    await server.close();
  });

  /** The markup of `host.ts`'s template, as the server serves it now. */
  async function served(): Promise<string> {
    const { environments } = server;
    const hostModule =
      await environments.client.transformRequest('/app/host/host.ts');
    const url = /from "([^"]+tpl\.html[^"]*)"/u.exec(
      hostModule?.code ?? '',
    )?.[1];
    const tpl = await environments.client.transformRequest(url!);

    return markup(tpl?.code);
  }

  it('should serve the composed template', async () => {
    expect(await served()).toBe('<button><div class=ripple></div></button>');
  });

  it("should serve a part's changed markup without a restart", async () => {
    await writeFile(
      join(dir, 'lib/parts/ripple.tpl.html'),
      '<div class="ripple changed"></div>\n',
    );

    await vi.waitFor(
      async () => {
        expect(await served()).toBe(
          '<button><div class="ripple changed"></div></button>',
        );
      },
      { timeout: 10_000, interval: 100 },
    );
  });

  it("should serve a part's new sub-part without a restart", async () => {
    await write(dir, {
      'lib/parts/ripple.tpl.html': '<div class="ripple"><!--#wave--></div>\n',
      'lib/parts/ripple.ts': part('ripple', ['wave']),
    });

    await vi.waitFor(
      async () => {
        expect(await served()).toBe(
          '<button><div class=ripple><span class=wave></span></div></button>',
        );
      },
      { timeout: 10_000, interval: 100 },
    );
  });
});
