/*
 * Builds the pages that read-card.ts reads, for the code card's plan (#1391).
 * Each page has the six code cards of Home and Get started, as the site's build
 * wrote them without the snapshot: "light" as they are, and the others with the
 * tabs, the panels and the example as children of a probe's element, whose root
 * has the rest. The site's own snapshot serializes them, and Pagefind indexes
 * them.
 * - "after": material-x's elements are defined before the card;
 * - "before": after it;
 * - "together": one script defines the copy button's element and then the card;
 * - "first": one script defines the card and then the copy button's element.
 *
 * Run from the repository's root, after a build of core, material-x and the
 * site's rows:
 *   node .plan/code-card-element-1/probes/build-card.ts <an empty directory>
 */
import { spawnSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { parse, serializeOuter, type DefaultTreeAdapterMap } from 'parse5';
import { build } from 'vite';
import { snapshot } from '../../../packages/site/src/snapshot/snapshot.ts';

type Element = DefaultTreeAdapterMap['element'];
type Node = DefaultTreeAdapterMap['node'];

const ROOT = join(import.meta.dirname, '../../..');
const ASTRO = join(ROOT, 'packages/site/tests/fixture/dist/site-astro');
const out = resolve(process.argv[2]!);

const all = (node: Node): Element[] =>
  'childNodes' in node
    ? node.childNodes.flatMap((child) => [
        ...('tagName' in child ? [child] : []),
        ...all(child),
      ])
    : [];
const attr = (element: Element, name: string) =>
  element.attrs.find((each) => each.name === name)?.value;
const byClass = (node: Node, name: string) =>
  all(node).filter((each) => attr(each, 'class')?.split(' ').includes(name));
const byTag = (node: Node, name: string) =>
  all(node).filter(({ tagName }) => tagName === name);

const pages = await Promise.all(
  ['material-x/', 'material-x/get-started/'].map(async (path) =>
    parse(await readFile(join(ASTRO, path, 'index.html'), 'utf8')),
  ),
);
const cards = pages.flatMap((page) => byClass(page, 'code-card'));
const styles = (
  await Promise.all(
    byTag(pages[1]!, 'head')
      .flatMap((head) => all(head))
      .map(async (element) =>
        element.tagName === 'style'
          ? (element.childNodes as Array<{ value: string }>)
              .map(({ value }) => value)
              .join('')
          : attr(element, 'rel') === 'stylesheet'
            ? await readFile(
                join(ASTRO, attr(element, 'href')!.slice(1)),
                'utf8',
              )
            : '',
      ),
  )
).join('\n');

/** The card's parts as the children of the probe's element. */
function toElement(card: Element): string {
  const slot = (element: Element, name: string) => {
    element.attrs = [
      ...element.attrs.filter(
        (each) => each.name !== 'slot' && each.name !== 'class',
      ),
      { name: 'slot', value: name },
    ];
    return serializeOuter(element);
  };
  const [tabs] = byTag(card, 'mx-tabs');
  const [well] = byClass(card, 'code-well');
  const parts = tabs
    ? [
        ...byTag(tabs, 'mx-tab').map((tab) => slot(tab, 'tab')),
        ...byTag(tabs, 'mx-tab-panel').map((panel) => slot(panel, 'panel')),
      ]
    : [
        slot(byClass(card, 'code-label')[0]!, 'label'),
        serializeOuter(byTag(card, 'pre')[0]!),
      ];

  return `<probe-card${tabs ? ` label="${attr(tabs, 'aria-label')}"` : ''}>${[...parts, ...(well ? ['<span slot="preview-label">Preview</span>', slot(well, 'preview')] : [])].join(' ')}</probe-card>`;
}

// The block is the page's, and takes the card's corners from a property.
const PAGE_CSS = `
probe-card pre { margin: 0; padding: 16px 24px;
  border-end-start-radius: var(--probe-card-corner, 0); border-end-end-radius: var(--probe-card-corner, 0);
  background-color: var(--md-sys-color-surface-container-lowest);
  font-size: var(--md-sys-typescale-body-medium-size); line-height: 22px; letter-spacing: 0;
  white-space: pre-wrap; overflow-wrap: anywhere; }
probe-card pre:focus-visible { outline: 3px solid var(--md-sys-color-secondary); outline-offset: -3px; }
`;

const elements = cards.map((card) => [serializeOuter(card), toElement(card)]);

const SCRIPTS = {
  light: ['common', 'light'],
  after: ['common', 'after'],
  before: ['common', 'before'],
  together: ['together'],
  first: ['first'],
} as const;

for (const [name, scripts] of Object.entries(SCRIPTS)) {
  const dir = join(out, name);
  await mkdir(dir, { recursive: true });
  await build({
    root: ROOT,
    configFile: false,
    logLevel: 'warn',
    resolve: {
      alias: {
        '@ydinjs/material-x': join(ROOT, 'packages/material-x'),
        '@ydinjs/core': join(ROOT, 'packages/core'),
      },
    },
    build: {
      outDir: dir,
      emptyOutDir: true,
      copyPublicDir: false,
      rolldownOptions: {
        input: Object.fromEntries(
          scripts.map((script) => [
            script,
            join(import.meta.dirname, 'card', `${script}.ts`),
          ]),
        ),
        output: {
          entryFileNames: '[name].js',
          chunkFileNames: '[name]-[hash].js',
        },
      },
    },
  });
  const body = elements
    .map(([light, element]) => (name === 'light' ? light! : element!))
    .map((card, index) => `<section><h2>Card ${index}</h2>${card}</section>`)
    .join('\n');
  await writeFile(
    join(dir, 'index.html'),
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${name}</title><style>${styles}${PAGE_CSS}
body { display: block; margin: 16px; } section { max-inline-size: 760px; margin-block-end: 24px; } .code-card { inline-size: 100%; }</style>
${scripts.map((script) => `<script type="module" src="/${script}.js"></script>`).join('')}</head><body><main>${body}</main></body></html>`,
  );
  await snapshot(dir, '/');
  const { stdout } = spawnSync(
    'aube',
    ['exec', 'pagefind', '--site', dir, '--exclude-selectors', 'mx-icon'],
    { cwd: join(ROOT, 'packages/site'), encoding: 'utf8' },
  );
  console.log(name, /Indexed \d+ words/u.exec(stdout)?.[0]);
}
