/**
 * Reads the narrow layout of the playgrounds' code as it is drawn: each row of
 * characters with its column. It gives the published component pages the code
 * of this branch's entries, with each element's content in a nested block, and
 * the styles below. The third argument is the indentation of one level. Run it
 * from the repository's root:
 *
 *   node .plan/site-narrow-code-1/probes/layout.ts [chromium|firefox|webkit] [2ch]
 */
import { resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { createRequire } from 'node:module';
import { highlightPlayground } from '../../../packages/site/src/code/highlight.ts';
import { readContentEntries } from '../../../packages/site/src/components/content.ts';

const SITE = resolve(import.meta.dirname, '../../../packages/site');
const require = createRequire(resolve(SITE, 'package.json'));
const playwright = require('playwright');
const { parseFragment } = require('parse5');
const ORIGIN = 'https://ausginer.github.io/material-x/components/';

const CSS = `@media (width < 600px) {
  .code-block { white-space: normal; }
  .code-block :is(.playground-tag, .nested-code, .text, .close, .attribute) { display: block; }
  .code-block :is(.nested-code, .attribute) { padding-inline-start: INDENT; }
  .code-block .attribute ~ .end { display: block; }
}`;

const escape = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const span = (name: string, html: string) =>
  `<span class="${name}">${html}</span>`;

type Line = readonly [column: number, text: string];

function startTag(source: string): { html: string; parts: string[] } {
  const [, tag, rest] = /^<([\w-]+)([^]*)>$/u.exec(source)!;
  const attributes = [...rest!.matchAll(/(\s+)([\w:-]+)(="[^"]*")?/gu)];
  return {
    html: `&lt;${span('syntax-name', tag!)}${attributes
      .map(([, space, name, value]) =>
        span(
          'attribute',
          space +
            span('syntax-attribute', name!) +
            (value ? `=${span('syntax-string', escape(value.slice(1)))}` : ''),
        ),
      )
      .join('')}${span('end', '&gt;')}`,
    parts: [
      tag!,
      ...attributes.map(([, , name, value]) => name + (value ?? '')),
    ],
  };
}

function build(source: string) {
  const lines: Line[] = [];
  let deepest = 0;
  const walk = (node: any, depth: number): string => {
    const at = node.sourceCodeLocation;
    if (node.nodeName === '#text') {
      const text = source.slice(at.startOffset, at.endOffset);
      if (text.trim() === '') return text;
      lines.push([depth * 2, text.trim().replaceAll(/\s+/gu, ' ')]);
      return span('text', escape(text));
    }
    if (!node.tagName) throw new Error(`A ${node.nodeName}`);
    deepest = Math.max(deepest, depth);
    const { startOffset, endOffset } = at.startTag ?? at;
    const { html, parts } = startTag(source.slice(startOffset, endOffset));
    if (parts.length === 1) lines.push([depth * 2, `<${parts[0]}>`]);
    else {
      lines.push([depth * 2, `<${parts[0]}`]);
      for (const part of parts.slice(1)) lines.push([depth * 2 + 2, part]);
      lines.push([depth * 2, '>']);
    }
    const children = (node.content ?? node).childNodes
      .map((child: any) => walk(child, depth + 1))
      .join('');
    let close = '';
    if (at.endTag) {
      lines.push([depth * 2, `</${node.tagName}>`]);
      close = span('close', `&lt;/${span('syntax-name', node.tagName)}&gt;`);
    }
    return (
      span('playground-tag', html) +
      (children && span('nested-code', children)) +
      close
    );
  };
  const html = parseFragment(source, { sourceCodeLocationInfo: true })
    .childNodes.map((node: any) => walk(node, 0))
    .join('');
  return { html, lines, deepest };
}

/** The drawn rows of the code: the left edge's column and the characters. */
function readRows() {
  const code = document.querySelector('.code-block code')!;
  const block = code.closest('pre')!;
  const probe = document.createElement('span');
  probe.style.cssText = 'position:absolute;white-space:pre';
  probe.textContent = '0'.repeat(100);
  code.append(probe);
  const advance = probe.getBoundingClientRect().width / 100;
  probe.remove();
  const { left, right } = block.getBoundingClientRect();
  const rows: Array<{ top: number; x: number; end: number; text: string }> = [];
  const walker = document.createTreeWalker(code, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    for (let index = 0; index < node.length; index++) {
      range.setStart(node, index);
      range.setEnd(node, index + 1);
      const rect = [...range.getClientRects()].find(({ width }) => width > 0);
      if (!rect) continue;
      const last = rows.at(-1);
      if (last && Math.abs(last.top - rect.top) < 4) {
        last.text += node.data[index];
        last.end = Math.max(last.end, rect.right);
      } else
        rows.push({
          top: rect.top,
          x: rect.left,
          end: rect.right,
          text: node.data[index]!,
        });
    }
  }
  getSelection()!.selectAllChildren(code);
  const selected = getSelection()!.toString();
  getSelection()!.removeAllRanges();
  return {
    advance,
    spacing: getComputedStyle(code).letterSpacing,
    height: block.getBoundingClientRect().height,
    width: right - left,
    past: rows.filter(({ end }) => end > right + 0.5).length,
    rows: rows.map(
      ({ x, text }) => [(x - left) / advance, text.trim()] as [number, string],
    ),
    text: code.textContent!,
    selected,
  };
}

const entries = await readContentEntries(
  resolve(SITE, 'src/components/content'),
);
const engine = process.argv[2] ?? 'chromium';
const indent = process.argv[3] ?? '2ch';
const browser = await playwright[engine].launch();
const page = await browser.newPage({ deviceScaleFactor: 3 });
console.log(
  `${engine} ${browser.version()}, ${entries.size} entries, indent ${indent}`,
);

for (const width of [360, 412, 599, 600, 1280]) {
  await page.setViewportSize({ width, height: 900 });
  const total = { before: 0, after: 0, wrapped: 0, sameSelection: 0, pages: 0 };
  const faults: string[] = [];
  let deepest = 0,
    off = 0,
    bytes = [0, 0],
    spacing = '',
    narrowest = Infinity;
  for (const [name, { entry }] of entries) {
    const { markup } = entry.playground;
    const response = await page.goto(`${ORIGIN}${name}/`, {
      waitUntil: 'load',
    });
    if (!response?.ok()) {
      faults.push(`${name}: ${response?.status()}`);
      continue;
    }
    await page.evaluate(() => document.fonts.ready);
    const built = build(markup);
    const plain = await highlightPlayground(markup);
    const set = (html: string) =>
      page
        .locator('.code-block code')
        .evaluate((code: Element, value: string) => {
          code.innerHTML = value;
        }, html);
    await set(plain);
    const before = await page.evaluate(readRows);
    await page.addStyleTag({ content: CSS.replace('INDENT', indent) });
    await set(built.html);
    const after = await page.evaluate(readRows);
    total.pages++;
    total.before += before.height;
    total.after += after.height;
    total.sameSelection += Number(after.selected === markup);
    deepest = Math.max(deepest, built.deepest);
    narrowest = Math.min(narrowest, after.width / after.advance);
    spacing = `${after.spacing}, advance ${after.advance.toFixed(3)}`;
    bytes = [
      bytes[0]! + gzipSync(plain).length,
      bytes[1]! + gzipSync(built.html).length,
    ];
    if (after.text !== markup) faults.push(`${name}: the text differs`);
    if (after.past) faults.push(`${name}: ${after.past} rows past the edge`);
    if (width >= 600) {
      if (
        JSON.stringify(before.rows) !== JSON.stringify(after.rows) ||
        before.height !== after.height
      )
        faults.push(`${name}: differs from today's`);
      continue;
    }
    let at = 0;
    for (const [column, text] of built.lines) {
      let drawn = '',
        count = 0;
      const wanted = text.replaceAll(' ', '');
      while (at < after.rows.length && drawn.length < wanted.length) {
        const [x, part] = after.rows[at++]!;
        off = Math.max(off, Math.abs(x - column));
        if (Math.abs(x - column) > 0.25)
          faults.push(`${name}: "${part}" at ${x.toFixed(2)}, not ${column}`);
        drawn += part.replaceAll(' ', '');
        count++;
      }
      if (drawn !== wanted) {
        faults.push(`${name}: "${drawn}", not "${wanted}"`);
        break;
      }
      if (count > 1) total.wrapped++;
    }
    if (at !== after.rows.length)
      faults.push(`${name}: ${after.rows.length - at} rows more`);
    // A start tag that loses all its attributes has its ">" beside its name.
    const alone = await page.evaluate(() => {
      const tag = document.querySelector('.playground-tag:has(.attribute)');
      if (!tag) return 1;
      tag.querySelectorAll('.attribute').forEach((each) => each.remove());
      return (
        tag.getBoundingClientRect().height /
        parseFloat(getComputedStyle(tag).lineHeight)
      );
    });
    if (Math.abs(alone - 1) > 0.1)
      faults.push(`${name}: a bare tag on ${alone} lines`);
    if (width === 412 && name === 'navigation-rail')
      console.log(JSON.stringify(after.selected.slice(0, 160)));
  }
  console.log(
    width,
    JSON.stringify({
      ...total,
      deepest,
      columns: Math.floor(narrowest),
      largestOffset: Number(off.toFixed(3)),
      gzip: bytes,
      spacing,
    }),
  );
  console.log(faults.slice(0, 12).join('\n'));
}
await browser.close();
