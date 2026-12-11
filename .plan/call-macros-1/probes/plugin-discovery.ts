// The architect's probe for `repo:RD-157`: whether one plugin can find another
// plugin of the same build, and the value that it exposes as `api`, in Vite 8
// and in tsdown.
//
// A `provider` plugin exposes `api: { expand }`. A `consumer` plugin looks for
// it by name, in Vite through `configResolved`'s `config.plugins`, and in
// rolldown, which tsdown runs, through the `options` hook's `plugins` and
// `buildStart`'s `options.plugins`. Each build lists the consumer before the
// provider and after it, and the probe prints what the consumer found.
//
// Run from `packages/macros`:
// node ../../.plan/call-macros-1/probes/plugin-discovery.ts
import { build as tsdownBuild } from 'tsdown';
import { build as viteBuild, type Plugin } from 'vite';
import {
  removeTree,
  writeTree,
} from '../../../packages/macros/tests/fixtures.ts';

type Api = Readonly<{ expand(code: string): string }>;

const provider = {
  name: 'probe-provider',
  api: { expand: (code: string) => code.toUpperCase() } satisfies Api,
};

const find = (plugins: unknown): string => {
  const list = (Array.isArray(plugins) ? plugins.flat(Infinity) : []) as Array<
    { name?: string; api?: Api } | null | false
  >;
  const found = list.find((plugin) => plugin && plugin.name === provider.name);

  return found
    ? `found, api.expand('a') = ${found.api!.expand('a')}`
    : 'absent';
};

function consumer(seen: string[]): Plugin {
  return {
    name: 'probe-consumer',
    configResolved(config) {
      seen.push(`vite configResolved: ${find(config.plugins)}`);
    },
    options(input) {
      seen.push(
        `rolldown options: ${find((input as { plugins?: unknown }).plugins)}`,
      );

      return null;
    },
    buildStart(options) {
      seen.push(
        `rolldown buildStart: ${find((options as { plugins?: unknown }).plugins)}`,
      );
    },
  };
}

const dir = await writeTree({ 'entry.ts': 'export const a: number = 1;\n' });

try {
  for (const place of ['before', 'after'] as const) {
    const seen: string[] = [];
    const plugins =
      place === 'before'
        ? [consumer(seen), provider]
        : [provider, consumer(seen)];

    await viteBuild({
      root: dir,
      configFile: false,
      logLevel: 'silent',
      plugins,
      build: {
        write: false,
        lib: { entry: `${dir}/entry.ts`, formats: ['es'], fileName: 'out' },
      },
    });
    console.log(`## Vite, the consumer ${place} the provider`);
    console.log(seen.join('\n'));

    seen.length = 0;
    await tsdownBuild({
      cwd: dir,
      entry: [`${dir}/entry.ts`],
      outDir: `${dir}/out`,
      config: false,
      logLevel: 'silent',
      dts: false,
      plugins,
    });
    console.log(`## tsdown, the consumer ${place} the provider`);
    console.log(seen.join('\n'));
  }
} finally {
  await removeTree(dir);
}
