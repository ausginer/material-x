// The architect's probe for RD-162's amendment of 2026-12-11: whether property 3's transforms
// can run as Sätteri plugins through @astrojs/markdown-satteri, the processor that Astro 7.4.13
// renders Markdown with by default. Run from the repository's root:
//   node .plan/site-spec-1/probes/satteri-probe.ts
// It renders the raw-HTML fixture and components/navigation-rail with the processor that
// `satteri({ mdastPlugins, hastPlugins })` gives Astro, and prints what each transform left.
import { readFileSync } from 'node:fs';
import { createSatteriMarkdownProcessor } from '@astrojs/markdown-satteri';
import { defineHastPlugin, defineMdastPlugin } from 'satteri';

const rawHtmlAsText = defineMdastPlugin({
  name: 'raw-html-as-text',
  html(node, ctx) {
    if (/^<br\s*\/?>$/i.test(node.value)) return;
    if (node.value.startsWith('<!--')) ctx.removeNode(node);
    else ctx.replaceNode(node, { type: 'text', value: node.value });
  },
});

const linksToRenderedPages = defineMdastPlugin({
  name: 'links-to-rendered-pages',
  link(node, ctx) {
    const match = /^([^:#?]+)\.md(#.*)?$/.exec(node.url);
    if (match) ctx.setField(node, 'url', `../${match[1]}/${match[2] ?? ''}`);
  },
});

const sizeNote = /^\s*—\s*(?:(\d+)×(\d+)|size not given),.*$/;

const imagesAndTables = defineHastPlugin({
  name: 'images-and-tables',
  element: [
    {
      filter: ['p'],
      visit(node, ctx) {
        const [image, note] = node.children;
        if (
          image?.type !== 'element' ||
          image.tagName !== 'img' ||
          note?.type !== 'text'
        )
          return;
        const size = sizeNote.exec(note.value);
        if (!size) return;
        ctx.setProperty(image, 'loading', 'lazy');
        ctx.setProperty(image, 'referrerPolicy', 'no-referrer');
        if (size[1]) {
          ctx.setProperty(image, 'width', Number(size[1]));
          ctx.setProperty(image, 'height', Number(size[2]));
        }
        for (const rest of node.children.slice(1)) ctx.removeNode(rest);
      },
    },
    {
      filter: ['table'],
      visit(node, ctx) {
        ctx.wrapNode(node, {
          type: 'element',
          tagName: 'div',
          properties: { className: ['scroll'] },
          children: [],
        });
      },
    },
    {
      filter: ['tr'],
      visit(node, ctx) {
        const cell = node.children.find(
          (child) => child.type === 'element' && child.tagName === 'td',
        );
        const code = cell?.type === 'element' ? cell.children[0] : undefined;
        const name =
          code?.type === 'element' && code.tagName === 'code'
            ? code.children[0]
            : undefined;
        if (name?.type !== 'text' || !name.value.startsWith('md.')) return;
        ctx.appendChild(node, {
          type: 'element',
          tagName: 'td',
          properties: {},
          children: [
            {
              type: 'element',
              tagName: 'button',
              properties: { type: 'button', dataToken: name.value },
              children: [{ type: 'text', value: 'Copy' }],
            },
          ],
        });
      },
    },
  ],
});

const processor = await createSatteriMarkdownProcessor({
  mdastPlugins: [rawHtmlAsText, linksToRenderedPages],
  hastPlugins: [imagesAndTables],
});

const fixture = await processor.render(
  readFileSync('.plan/site-spec-1/probes/raw-html.md', 'utf8'),
);
console.log('## The raw-HTML fixture\n' + fixture.code + '\n');

const page = await processor.render(
  readFileSync('m3-spec/pages/components/navigation-rail.md', 'utf8'),
);
const html = page.code;
const count = (pattern: RegExp): number => html.match(pattern)?.length ?? 0;
console.log('## components/navigation-rail');
console.log(
  'headings with ids:',
  page.metadata.headings.length,
  page.metadata.headings.slice(0, 3),
);
console.log(
  '<script> / <style> / comments:',
  count(/<script/g),
  count(/<style/g),
  count(/<!--/g),
);
console.log(
  'links still to X.md:',
  count(/href="[^":]+\.md(#[^"]*)?"/g),
  '; rewritten to ../X/:',
  count(/href="\.\.\/[^"]+\/(#[^"]*)?"/g),
);
console.log(
  '<img>:',
  count(/<img /g),
  '; lazy:',
  count(/loading="lazy"/g),
  '; no-referrer:',
  count(/referrerpolicy="no-referrer"/g),
  '; with width:',
  count(/<img [^>]*width="/g),
);
console.log('size notes left:', count(/m3-spec-images/g));
console.log(
  'tables wrapped:',
  count(/<div class="scroll"><table>/g),
  'of',
  count(/<table>/g),
);
console.log(
  'copy buttons:',
  count(/<button /g),
  '; for the rail token:',
  count(/data-token="md\.comp\.nav-rail\.collapsed\.container\.color"/g),
);
console.log('first image:', /<img [^>]*>/.exec(html)?.[0]);
