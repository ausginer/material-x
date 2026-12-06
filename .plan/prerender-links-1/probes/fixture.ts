// Writes the fixture page of probes P1-a and P1-c: prerendered link buttons
// in each variant that the prototype covers, and navigation items in a
// collapsed rail, an expanded rail and a bar. The page defines the rail and
// the bar at load, so a probe that defines the two link elements afterwards
// sees only their upgrade.
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type * as Render from '../../../packages/material-x/src/prerender/prerender.ts';

export const PACKAGES: string = join(import.meta.dirname, '../../../packages');

const { prerender, prerenderProperties } = (await import(
  join(PACKAGES, 'material-x/prerender/prerender.js')
)) as typeof Render;

type Element = Readonly<{
  tag: Render.PrerenderTag;
  attributes: Render.PrerenderAttributes;
  content: string;
  context?: Render.PrerenderContext;
}>;

const BUTTONS: Element[] = [
  {},
  { color: 'outlined' },
  { color: 'text' },
  { color: 'tonal' },
  { color: 'elevated' },
  { size: 'xsmall' },
  { size: 'large', shape: 'square' },
  { disabled: '' },
  { 'aria-label': 'Labelled' },
].map((attributes, index) => ({
  tag: 'mx-link-button',
  attributes: { href: `#b${index}`, ...attributes },
  content:
    index === 1
      ? '<span slot="icon" class="icon">★</span>Outlined'
      : `Button ${index}`,
}));

function items(context: Render.PrerenderContext, prefix: string): Element[] {
  return ['Home', 'Components'].map((label, index) => ({
    tag: 'mx-navigation-item',
    attributes: {
      href: `#${prefix}${index}`,
      ...(index === 0 ? { selected: '' } : {}),
    },
    content: `<span slot="icon" class="icon">●</span>${label}`,
    context,
  }));
}

async function html(
  elements: readonly Element[],
  styles: Render.PrerenderStyles,
): Promise<string> {
  const rendered = await Promise.all(
    elements.map(async ({ tag, attributes, content, context }) => {
      const { attributes: marker, html: root } = await prerender(
        tag,
        attributes,
        { styles, context },
      );
      const all = Object.entries({ ...attributes, ...marker })
        .map(([name, value]) => (value ? `${name}="${value}"` : name))
        .join(' ');

      return `<${tag} ${all}>${root}${content}</${tag}>`;
    }),
  );

  return rendered.join('\n');
}

/** Writes the fixture with `styles`, and returns its directory. */
export async function writeFixture(
  dir: string,
  styles: Render.PrerenderStyles,
): Promise<string> {
  const buttons = await html(BUTTONS, styles);
  const collapsed = await html(
    items({ container: 'mx-navigation-rail' }, 'c'),
    styles,
  );
  const expanded = await html(
    items(
      {
        container: 'mx-navigation-rail',
        containerAttributes: { expanded: '' },
      },
      'e',
    ),
    styles,
  );
  const bar = await html(
    items({ container: 'mx-navigation-bar' }, 'n'),
    styles,
  );
  const properties = await prerenderProperties([
    'mx-link-button',
    'mx-navigation-item',
  ]);

  await mkdir(dir, { recursive: true });
  await writeFile(
    join(dir, 'index.html'),
    `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Prerendered link elements</title>
<script type="importmap">{"imports": {"@ydinjs/core/": "/core/", "@ydinjs/material-x/": "/mx/"}}</script>
<style>${properties}</style>
<style>
  body { margin: 16px; font: 14px/1.4 sans-serif; }
  .row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-block-end: 24px; }
  .icon { font-size: 18px; line-height: 1; }
  .rails { display: flex; gap: 24px; block-size: 240px; margin-block-end: 24px; }
  mx-navigation-bar { position: static; inline-size: 400px; }
</style>
<script type="module">
  // The containers are defined at load, and the link elements wait for the probe.
  import '@ydinjs/material-x/navigation/navigation-rail.js';
  import '@ydinjs/material-x/navigation/navigation-bar.js';
</script>
</head>
<body>
<div class="row">${buttons}</div>
<div class="rails">
<mx-navigation-rail aria-label="Collapsed">${collapsed}</mx-navigation-rail>
<mx-navigation-rail expanded aria-label="Expanded">${expanded}</mx-navigation-rail>
</div>
<mx-navigation-bar aria-label="Bar">${bar}</mx-navigation-bar>
</body>
</html>
`,
  );

  return dir;
}

/** The mounts that serve the fixture with the built packages. */
export function mounts(dir: string): Readonly<Record<string, string>> {
  return {
    '/': dir,
    '/core/': join(PACKAGES, 'core'),
    '/mx/': join(PACKAGES, 'material-x'),
  };
}
