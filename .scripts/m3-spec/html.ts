/**
 * Converts a content chunk's HTML into Markdown blocks. The HTML is parsed as
 * data: it is never rendered, and no script or URL in it runs. An element
 * that isn't on the list refuses the page, and every attribute is dropped but
 * the ones that `RD-94` property 4 keeps.
 */
import { parseFragment, type DefaultTreeAdapterTypes } from 'parse5';
import { refuse } from './refuse.ts';

type ChildNode = DefaultTreeAdapterTypes.ChildNode;
type Element = DefaultTreeAdapterTypes.Element;

/** The elements that the content files hold at the reading's release. */
const ELEMENTS = new Set([
  'a',
  'app-froala-tooltip-element',
  'blockquote',
  'br',
  'div',
  'em',
  'h2',
  'h3',
  'h4',
  'h5',
  'hr',
  'li',
  'ol',
  'p',
  'span',
  'strong',
  'table',
  'tbody',
  'td',
  'th',
  'thead',
  'tr',
  'u',
  'ul',
]);

export type Heading = Readonly<{
  kind: 'heading';
  level: number;
  text: string;
}>;
/** A note or caution callout, `div.fr-banner`. */
export type Callout = Readonly<{
  kind: 'callout';
  /** Whether it is a note, `div.fr-banner.note`, which property 13 reads. */
  note: boolean;
  label: string;
  text: string;
}>;
/** A table with its spanned cells written out, so every row is complete. */
export type Table = Readonly<{
  kind: 'table';
  head: readonly string[];
  rows: ReadonlyArray<readonly string[]>;
}>;
export type Text = Readonly<{ kind: 'text'; text: string }>;
export type Block = Heading | Callout | Table | Text;

export type HtmlContext = Readonly<{
  /** The page's address, which a refusal names. */
  page: string;
  /** Writes a link's address as the copy gives it. */
  link: (href: string) => string;
}>;

const MARKDOWN_SPECIAL = /[\\`*_[\]<>|]/gu;

/** A Material token's name, which the copy writes as code for the build. */
const TOKEN_NAME = /\bmd\.(?:sys|comp|ref)\.[a-z\d-]+(?:\.[a-z\d-]+)*/gu;

/**
 * Text as Markdown: its special characters escaped, and each token name as a
 * code span, which the build gives the store's value.
 */
export function escapeText(text: string): string {
  let out = '';
  let last = 0;
  for (const match of text.matchAll(TOKEN_NAME)) {
    out += `${text.slice(last, match.index).replace(MARKDOWN_SPECIAL, '\\$&')}\`${match[0]}\``;
    last = match.index + match[0].length;
  }
  return out + text.slice(last).replace(MARKDOWN_SPECIAL, '\\$&');
}

/**
 * A field that the content gives as plain text, such as a title or an image's
 * alt text, with its character references decoded. An element in it refuses.
 */
export function plainText(page: string, text: string): string {
  let out = '';
  for (const node of parseFragment(text).childNodes) {
    if (node.nodeName !== '#text') {
      refuse(page, `the element <${node.nodeName}> in a plain text field`);
    }
    out += (node as DefaultTreeAdapterTypes.TextNode).value;
  }
  return out;
}

function attribute(element: Element, name: string): string | undefined {
  return element.attrs.find((attr) => attr.name === name)?.value;
}

function classes(element: Element): readonly string[] {
  return attribute(element, 'class')?.split(/\s+/u) ?? [];
}

function check(element: Element, context: HtmlContext): void {
  if (!ELEMENTS.has(element.tagName)) {
    refuse(context.page, `the element <${element.tagName}>`);
  }
}

function isElement(node: ChildNode): node is Element {
  return 'tagName' in node;
}

/** Inline Markdown of `nodes`, with whitespace collapsed and `<br>` kept. */
function inline(nodes: readonly ChildNode[], context: HtmlContext): string {
  let text = '';
  for (const node of nodes) {
    if (node.nodeName === '#text') {
      text += escapeText(
        (node as DefaultTreeAdapterTypes.TextNode).value.replace(/\s+/gu, ' '),
      );
      continue;
    }
    if (!isElement(node)) {
      continue;
    }
    check(node, context);
    const content = inline(node.childNodes, context);
    switch (node.tagName) {
      case 'br':
        text += '\n';
        break;
      case 'strong':
        text += wrap(content, '**');
        break;
      case 'em':
        text += wrap(content, '_');
        break;
      case 'a': {
        const href = attribute(node, 'href');
        text += href ? linkText(content, context.link(href)) : content;
        break;
      }
      case 'app-froala-tooltip-element': {
        const href = attribute(node, 'link-url');
        text += href ? linkText(content, context.link(href)) : content;
        break;
      }
      case 'hr':
        break;
      default:
        // `u`, `span` and the block elements that a cell or an item holds
        // contribute their text: their block breaks become line breaks.
        text += isBlock(node.tagName) ? `\n${content}\n` : content;
    }
  }
  // Adjacent `<strong>`s, such as `<strong>E</strong><strong>nter</strong>`,
  // are one run in Markdown.
  return text.replaceAll(/(?<=\S)\*{4}(?=\S)/gu, '');
}

function isBlock(tagName: string): boolean {
  return /^(?:p|div|h[2-5]|li|ul|ol|blockquote|table|tr)$/u.test(tagName);
}

/** Emphasis around the text, with its outer spaces kept outside. */
function wrap(text: string, mark: string): string {
  const match = /^(\s*)(.*?)(\s*)$/su.exec(text)!;
  return match[2] ? `${match[1]}${mark}${match[2]}${mark}${match[3]}` : text;
}

function linkText(text: string, href: string): string {
  const label = text.trim();
  return label
    ? `[${label}](${href.replace(/[()\s]/gu, encodeURIComponent)})`
    : '';
}

/** Lines of inline text, trimmed, with blank lines dropped. */
function lines(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.replace(/ {2,}/gu, ' ').trim())
    .filter(Boolean);
}

function cell(element: Element, context: HtmlContext): string {
  return lines(inline(element.childNodes, context)).join('<br>');
}

function table(element: Element, context: HtmlContext): Table {
  const grid: string[][] = [];
  let headRows = 0;
  const rows: Element[] = [];
  const collect = (parent: Element, inHead: boolean): void => {
    for (const child of parent.childNodes) {
      if (!isElement(child)) {
        continue;
      }
      check(child, context);
      if (child.tagName === 'tr') {
        rows.push(child);
        if (inHead) {
          headRows += 1;
        }
      } else {
        collect(child, inHead || child.tagName === 'thead');
      }
    }
  };
  collect(element, false);

  for (const [y, row] of rows.entries()) {
    grid[y] ??= [];
    let x = 0;
    for (const child of row.childNodes) {
      if (!isElement(child)) {
        continue;
      }
      check(child, context);
      while (grid[y]?.[x] != null) {
        x += 1;
      }
      const text = cell(child, context);
      const rowspan = Number(attribute(child, 'rowspan') ?? 1);
      const colspan = Number(attribute(child, 'colspan') ?? 1);
      for (let dy = 0; dy < rowspan; dy++) {
        for (let dx = 0; dx < colspan; dx++) {
          (grid[y + dy] ??= [])[x + dx] = text;
        }
      }
      x += colspan;
    }
  }

  const width = Math.max(...grid.map((row) => row.length));
  const complete = grid.map((row) =>
    Array.from({ length: width }, (_, x) => row[x] ?? ''),
  );
  // A table without a head row reads its first row as the head, as Markdown
  // needs one.
  const [head = [], ...body] =
    headRows > 1
      ? [
          Array.from({ length: width }, (_, x) =>
            [...new Set(complete.slice(0, headRows).map((row) => row[x]))]
              .filter(Boolean)
              .join(' — '),
          ),
          ...complete.slice(headRows),
        ]
      : complete;
  return { kind: 'table', head, rows: body };
}

function callout(element: Element, context: HtmlContext): Callout {
  let label = '';
  let text = '';
  const visit = (parent: Element): void => {
    for (const child of parent.childNodes) {
      if (!isElement(child)) {
        continue;
      }
      check(child, context);
      const names = classes(child);
      if (names.includes('fr-banner-icon')) {
        // The icon's text is the name of its glyph.
        continue;
      }
      if (names.includes('fr-banner-label')) {
        label = lines(inline(child.childNodes, context)).join(' ');
      } else if (names.includes('fr-banner-description')) {
        text = lines(inline(child.childNodes, context)).join('  \n');
      } else {
        visit(child);
      }
    }
  };
  visit(element);
  return {
    kind: 'callout',
    note: classes(element).includes('note'),
    label,
    text,
  };
}

function list(element: Element, context: HtmlContext, depth: number): string[] {
  const out: string[] = [];
  let n = 0;
  for (const item of element.childNodes) {
    if (!isElement(item)) {
      continue;
    }
    check(item, context);
    const marker = element.tagName === 'ol' ? `${(n += 1)}.` : '-';
    const indent = '  '.repeat(depth);
    const nested: string[] = [];
    const own: ChildNode[] = [];
    for (const child of item.childNodes) {
      if (
        isElement(child) &&
        (child.tagName === 'ul' || child.tagName === 'ol')
      ) {
        check(child, context);
        nested.push(...list(child, context, depth + 1));
      } else {
        own.push(child);
      }
    }
    const [first = '', ...rest] = lines(inline(own, context));
    out.push(
      `${indent}${marker} ${first}`,
      ...rest.map((line) => `${indent}  ${line}`),
      ...nested,
    );
  }
  return out;
}

function blocks(
  nodes: readonly ChildNode[],
  context: HtmlContext,
  out: Block[],
): void {
  let pending: ChildNode[] = [];
  const flush = (): void => {
    const text = lines(inline(pending, context)).join('  \n');
    if (text) {
      out.push({ kind: 'text', text });
    }
    pending = [];
  };
  for (const node of nodes) {
    if (!isElement(node) || !isBlock(node.tagName)) {
      pending.push(node);
      continue;
    }
    flush();
    check(node, context);
    const { tagName } = node;
    if (/^h[2-5]$/u.test(tagName)) {
      out.push({
        kind: 'heading',
        level: Number(tagName[1]),
        text: lines(inline(node.childNodes, context)).join(' '),
      });
    } else if (tagName === 'table') {
      out.push(table(node, context));
    } else if (tagName === 'ul' || tagName === 'ol') {
      out.push({ kind: 'text', text: list(node, context, 0).join('\n') });
    } else if (tagName === 'div' && classes(node).includes('fr-banner')) {
      out.push(callout(node, context));
    } else if (tagName === 'blockquote') {
      const quoted: Block[] = [];
      blocks(node.childNodes, context, quoted);
      out.push({
        kind: 'text',
        text: quoted
          .map((block) => renderBlock(block).replace(/^/gmu, '> '))
          .join('\n>\n'),
      });
    } else if (tagName === 'p') {
      pending = [...node.childNodes];
      flush();
    } else {
      blocks(node.childNodes, context, out);
    }
  }
  flush();
}

/** The blocks of a chunk's HTML, in order. */
export function htmlBlocks(html: string, context: HtmlContext): Block[] {
  const out: Block[] = [];
  blocks(parseFragment(html).childNodes, context, out);
  return out;
}

function tableRow(cells: readonly string[]): string {
  return `| ${cells.map((text) => text || ' ').join(' | ')} |`;
}

/**
 * The Markdown of a block. A heading's level is the content's own, one deeper
 * than the tab's `##`.
 */
export function renderBlock(block: Block): string {
  switch (block.kind) {
    case 'heading':
      return `${'#'.repeat(block.level + 1)} ${block.text}`;
    case 'callout':
      return `> **${block.label.replace(/:$/u, '')}:** ${block.text}`;
    case 'table':
      return [
        tableRow(block.head),
        tableRow(block.head.map(() => '---')),
        ...block.rows.map(tableRow),
      ].join('\n');
    case 'text':
    default:
      return block.text;
  }
}
