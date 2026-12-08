// P1-d: how the render reads the assets plugin's build output. The render
// imports the package's built template and sheet modules under a shim of the
// DOM calls they make at evaluation, and declares each element's sheets in
// the order that the element adopts them. The probe checks:
//
// 1. the render runs in plain Node, and leaves no DOM global behind;
// 2. the sheets that the render declares are those that the upgraded element
//    adopts, rule for rule and in order: the text of each element's
//    `adoptedStyleSheets` in the browser, with `:state(x)` read as the
//    marker, against the render's stylesheet parsed by the same browser;
// 3. the time a render takes.
//
// `node .plan/prerender-links-1/probes/p1-d-assets.ts`
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { performance } from 'node:perf_hooks';
import type * as Render from '../../../packages/material-x/src/prerender/prerender.ts';
import { mounts, PACKAGES, writeFixture } from './fixture.ts';
import { ENGINES, serve } from './support.ts';

const before = ['document', 'CSSStyleSheet', 'CSS'].filter(
  (name) => name in globalThis,
);
const started = performance.now();
const render = (await import(
  join(PACKAGES, 'material-x/prerender/prerender.js')
)) as typeof Render;
await render.prerender('mx-link-button', { href: '/' });
const first = performance.now() - started;
const after = ['document', 'CSSStyleSheet', 'CSS'].filter(
  (name) => name in globalThis,
);
const repeat = performance.now();
for (let i = 0; i < 1000; i += 1) {
  await render.prerender(
    'mx-navigation-item',
    { href: '/', selected: '' },
    {
      context: { container: 'mx-navigation-rail' },
    },
  );
}
const each = (performance.now() - repeat) / 1000;

console.log(
  `1. DOM globals before the render: ${before.join(', ') || 'none'}; after: ${after.join(', ') || 'none'}`,
);
console.log(
  `3. the first render, with the modules' evaluation: ${first.toFixed(1)} ms; a render after: ${(each * 1000).toFixed(0)} µs`,
);

const tags: Render.PrerenderTag[] = ['mx-link-button', 'mx-navigation-item'];
const expected = Object.fromEntries(
  await Promise.all(
    tags.map(
      async (tag) => [tag, await render.prerenderStylesheet(tag)] as const,
    ),
  ),
);
const dir = await writeFixture(join(tmpdir(), 'p1-d-fixture'), 'inline');
const server = await serve(dir, mounts(dir));

for (const [engine, type] of Object.entries(ENGINES)) {
  const browser = await type.launch();
  const page = await browser.newPage();
  await page.goto(server.url);
  const result = await page.evaluate(
    async ({ tags, expected }) => {
      await import('@ydinjs/material-x/button/link-button.js' as string);
      await import(
        '@ydinjs/material-x/navigation/navigation-item.js' as string
      );
      const rules = (sheets: readonly CSSStyleSheet[]): string[] =>
        sheets.flatMap((sheet) =>
          [...sheet.cssRules].map((rule) => rule.cssText),
        );

      return tags.map((tag) => {
        const host = document.querySelector(tag)!;
        const adopted = rules(host.shadowRoot!.adoptedStyleSheets).map((text) =>
          text.replaceAll(/:state\(([\w-]+)\)/gu, '[data-mx-state~="$1"]'),
        );
        const declared = new CSSStyleSheet();
        declared.replaceSync(expected[tag]!);
        const ours = rules([declared]);
        const first = adopted.findIndex((text, i) => text !== ours[i]);

        return `${tag}: ${host.shadowRoot!.adoptedStyleSheets.length} sheets adopted, ${adopted.length} rules; the render's ${ours.length} rules; ${
          first < 0 && adopted.length === ours.length
            ? 'the same, in order'
            : `first difference at rule ${first}: ${adopted[first]?.slice(0, 80)} | ${ours[first]?.slice(0, 80)}`
        }`;
      });
    },
    { tags, expected },
  );
  console.log(`2. ${engine}:`);
  for (const line of result) {
    console.log(`  ${line}`);
  }
  await browser.close();
}

await server.close();
