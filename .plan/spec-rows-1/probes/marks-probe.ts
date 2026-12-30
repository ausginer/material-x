// The architect's probe for #1267: whether a row's marks, written as HTML comments in the copy's
// Markdown, reach the site's hast plugin, and whether a heading inside a row's cell keeps its id.
// Run from the repository's root:  node .plan/spec-rows-1/probes/marks-probe.ts
import { createSatteriMarkdownProcessor } from '@astrojs/markdown-satteri';
import { defineHastPlugin, defineMdastPlugin } from 'satteri';

const MARK = /^<!-- \/?m3-spec:(row|cell)\b/u;

const keepMarks = defineMdastPlugin({
  name: 'keep-marks',
  html(node, ctx) {
    if (MARK.test(node.value)) return;
    if (node.value.startsWith('<!--')) ctx.removeNode(node);
  },
});

const seen: string[] = [];
const group = defineHastPlugin({
  name: 'group',
  after(root, ctx) {
    for (const child of root.children) {
      seen.push(
        child.type === 'element'
          ? child.tagName
          : `${child.type}:${'value' in child ? String(child.value).trim().slice(0, 30) : ''}`,
      );
    }
    const kids = [...root.children];
    const start = kids.findIndex(
      (c) =>
        'value' in c &&
        /m3-spec:row/u.test(String(c.value)) &&
        !/\/m3-spec/u.test(String(c.value)),
    );
    const end = kids.findIndex(
      (c) => 'value' in c && /\/m3-spec:row/u.test(String(c.value)),
    );
    if (start < 0 || end < 0) return;
    const cells: any[] = [];
    for (const c of kids.slice(start + 1, end)) {
      if ('value' in c && /m3-spec:cell/u.test(String(c.value)))
        cells.push({
          type: 'element',
          tagName: 'div',
          properties: { className: ['cell'] },
          children: [],
        });
      else if (c.type !== 'text' || String((c as any).value).trim())
        cells.at(-1)?.children.push(c);
    }
    ctx.replaceNode(kids[start] as any, {
      type: 'element',
      tagName: 'div',
      properties: { className: ['row'] },
      children: cells,
    });
    for (const c of kids.slice(start + 1, end + 1)) ctx.removeNode(c as any);
  },
});

const processor = await createSatteriMarkdownProcessor({
  mdastPlugins: [keepMarks],
  hastPlugins: [group],
});
const page = await processor.render(`# T

Intro.

<!-- m3-spec:row [1,2] -->

<!-- m3-spec:cell -->

#### Label text

Some text.

<!-- m3-spec:cell -->

![alt](<https://example.com/a.png>) — 1352×600, note

**Do**

Caption.

<!-- /m3-spec:row -->

<!-- an ordinary comment -->

## After
`);
console.log('root children the hast plugin saw:', seen.join(' | '));
console.log('headings:', JSON.stringify(page.metadata.headings));
console.log(page.code);
