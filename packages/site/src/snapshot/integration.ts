/*
 * The Astro integration that serializes the built pages' shadow roots at the
 * end of `astro build` (`repo:RD-143` property 2). It adds nothing to the
 * pages' client code. `MX_SNAPSHOT=off` builds the pages without it, which
 * the rows use to read the pages as Astro wrote them.
 */
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';

const SCRIPT = fileURLToPath(new URL('snapshot.ts', import.meta.url));

export function snapshotIntegration(): AstroIntegration {
  let base = '/';

  return {
    name: 'site-snapshot',
    hooks: {
      'astro:config:done': ({ config }) => {
        ({ base } = config);
      },
      'astro:build:done': async ({ dir, logger }) => {
        if (process.env['MX_SNAPSHOT'] === 'off') {
          logger.info('skipped: MX_SNAPSHOT=off');
          return;
        }

        const code = await new Promise<number | null>((resolve) => {
          spawn(process.execPath, [SCRIPT, fileURLToPath(dir), base], {
            stdio: 'inherit',
          }).on('close', resolve);
        });

        if (code !== 0) {
          throw new Error(`the snapshot exited with ${code}`);
        }
      },
    },
  };
}
