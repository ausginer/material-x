/**
 * The site's transforms of a spec copy page (`repo:RD-162` properties 3 and 6
 * and `repo:RD-283`), as Sätteri plugins that Astro's Markdown processor runs.
 * Each acts only on a page of the copy, and leaves any other Markdown file as
 * Astro renders it.
 *
 * - The copy's text is data (`repo:RD-94` property 9): raw HTML other than
 *   `<br>` is shown as text, and comments are dropped, after the marks of
 *   Material's rows are read. A link, an image or a video is drawn only at an
 *   `http:` or `https:` address, resolved as the browser resolves it against
 *   the page's own address, so a scheme in any letter case or split by a tab is
 *   caught. Any other link is its text, any other image its alt text, and any
 *   other video the copy's line.
 * - `X.md#fragment` leads to X's rendered page at the same fragment. Astro
 *   gives the headings GitHub's slugs, which the copy's links use.
 * - The copy's title isn't drawn: the page draws it as its `<h1>`.
 * - The copy's head opens the article, with its left-out parts in a closed
 *   disclosure, and each tab's section links the tab's official page beside
 *   its heading, not inside it, so that the heading keeps its slug.
 * - What stands between a row's marks is a row of cells, which the styles draw
 *   side by side where the article has room for them.
 * - An image is an `<img>` at the copy's address, with its alt text, lazy
 *   loading and no referrer. A video is a `<video>` with the browser's
 *   controls, which loads nothing before the reader plays it. The `width` of
 *   each is its cell's in a row of Material's widest, and its `height` keeps the
 *   file's ratio where the copy gives the file's size. What the copy writes
 *   after its alt text, the size and the repository's image tool, isn't drawn.
 * - The paragraph after an image or a video that is one bold _Do_, _Don't_ or
 *   _Caution_ is its label, with an icon beside the word.
 * - A table scrolls on its own, and each token row has a copy button.
 * - In a token's name, the part that is the name of its table's set is apart, so
 *   the styles can draw it in a quieter color, and the paragraph that names the
 *   deprecated tokens that a table leaves out is a closed disclosure with a list
 *   of them (`repo:RD-289`). The name's text stays whole.
 */
import { resolve, sep } from 'node:path';
import type { Element, ElementContent, RootContent } from 'hast';
import {
  defineHastPlugin,
  defineMdastPlugin,
  type HastPluginDefinition,
  type MdastPluginDefinition,
  type PluginFactoryContext,
} from 'satteri';
import { COPY_DIR, pagePath, readSpecCopy, type Tab } from './copy.ts';
import { readMark } from './marks.ts';

/** The copy's address of the page at `fileURL`, or `null` for any other file. */
export function addressOf(fileURL: URL | undefined): string | null {
  const pages = `${resolve(process.cwd(), COPY_DIR, 'pages')}${sep}`;
  const path = fileURL?.protocol === 'file:' ? fileURL.pathname : '';

  return path.startsWith(pages) && path.endsWith('.md')
    ? path.slice(pages.length, -'.md'.length).split(sep).join('/')
    : null;
}

function isSpecPage({ fileURL }: PluginFactoryContext): boolean {
  return addressOf(fileURL) !== null;
}

const BREAK = /^<br\s*\/?>$/iu;

/** A relative link to a page's Markdown, with its fragment. */
const PAGE_LINK = /^(?<path>[^:#?]+)\.md(?<fragment>#.*)?$/u;

const rewriteCopy = defineMdastPlugin({
  name: 'spec-copy',
  html(node, ctx) {
    // The hast plugin draws the rows from their marks.
    if (BREAK.test(node.value) || readMark(node.value)) {
      return;
    }

    if (node.value.startsWith('<!--')) {
      ctx.removeNode(node);
      return;
    }

    const text = { type: 'text', value: node.value } as const;
    ctx.replaceNode(
      node,
      ctx.parent(node).type === 'paragraph' ||
        ctx.parent(node).type === 'heading' ||
        ctx.parent(node).type === 'tableCell'
        ? text
        : { type: 'paragraph', children: [text] },
    );
  },
  link(node, ctx) {
    const groups = PAGE_LINK.exec(node.url)?.groups;

    // The page's address is a directory beside the file's own name.
    if (groups) {
      ctx.setField(
        node,
        'url',
        `../${groups['path']}/${groups['fragment'] ?? ''}`,
      );
    }
  },
  heading(node, ctx) {
    if (node.depth === 1) {
      ctx.removeNode(node);
    }
  },
});

/** The copy's note after an image: its size, or that the copy gives none. */
const IMAGE_NOTE = /^\s*—\s*(?:(?<width>\d+)×(?<height>\d+)|size not given),/u;

/** The copy's line for a video, whose last part is the link to its file. */
const VIDEO_LINE =
  /^Video: (?<alt>.*) — (?:(?<width>\d+)×(?<height>\d+)|size not given), \S+$/su;

/** What the copy writes in place of a video's alt text that Material lacks. */
const NO_ALT = 'no alt text';

/** Material's content at its widest, and the gap between a row's cells. */
const CONTENT_WIDTH = 1024;
const CELL_GAP = 20;

/** Each label's icon, by the text that the copy writes for it. */
const LABELS: ReadonlyMap<
  string,
  Readonly<{ name: string; icon: string }>
> = new Map([
  ['Do', { name: 'do', icon: 'check' }],
  ["Don't", { name: 'dont', icon: 'close' }],
  ['Caution', { name: 'caution', icon: 'priority_high' }],
]);

const LEFT_OUT = 'Left out of this copy:';

function element(
  tagName: string,
  properties: Element['properties'],
  children: ElementContent[],
): Element {
  return { type: 'element', tagName, properties, children };
}

function text(value: string): ElementContent {
  return { type: 'text', value };
}

function isElement(
  node: RootContent | undefined,
  tagName: string,
): node is Element {
  return node?.type === 'element' && node.tagName === tagName;
}

/** The full token name in a row's first cell, or `null`. */
function tokenOf(row: Element): string | null {
  const cell = row.children.find((child) => isElement(child, 'td'));
  const code = isElement(cell, 'td') ? cell.children[0] : undefined;
  const name = isElement(code, 'code') ? code.children[0] : undefined;

  return name?.type === 'text' && name.value.startsWith('md.')
    ? name.value
    : null;
}

/**
 * The name of a table's token set, in the copy's paragraph above the table, such
 * as **Dialog - Basic** (`md.comp.dialog`), or `null` for any other paragraph.
 */
function tokenSetOf(
  { children }: Element,
  textContent: (node: Element) => string,
): string | null {
  const [code, end] = children.slice(-2);

  return isElement(code, 'code') &&
    end?.type === 'text' &&
    end.value === ')' &&
    textContent(code).startsWith('md.')
    ? textContent(code)
    : null;
}

/**
 * A token's name, with the part that is the name of its set, `set`, apart, and
 * `draw` for the rest of it.
 */
function drawTokenName(
  name: string,
  set: string,
  draw: (rest: string) => ElementContent[] = (rest) => [text(rest)],
): Element {
  const part = `${set}.`;

  return element(
    'code',
    {},
    name.startsWith(part)
      ? [
          element('span', { className: ['token-set-part'] }, [text(part)]),
          ...draw(name.slice(part.length)),
        ]
      : draw(name),
  );
}

/**
 * The rest of a name in a list, which can go on in the next line after a dot, as
 * the browser lets it after a hyphen. A `<wbr>` adds no character.
 */
function drawBreakable(rest: string): ElementContent[] {
  return rest
    .split(/(?<=\.)/u)
    .flatMap((part) => [element('wbr', {}, []), text(part)]);
}

/** `node`, a part of a table, with each token's name in a first cell redrawn. */
function drawTokenNames(node: Element, set: string): Element {
  const token = node.tagName === 'tr' ? tokenOf(node) : null;
  const cell = node.children.find((child) => isElement(child, 'td'));

  return element(
    node.tagName,
    node.properties,
    node.children.map((child) => {
      if (token && child === cell) {
        return element('td', cell.properties, [
          drawTokenName(token, set),
          ...cell.children.slice(1),
        ]);
      }

      return !token && child.type === 'element'
        ? drawTokenNames(child, set)
        : child;
    }),
  );
}

/** What the copy writes before the deprecated tokens that a table leaves out. */
const DEPRECATED = 'Left out of this table, deprecated: ';

/** The closed list of the deprecated tokens that the copy's paragraph names. */
function drawDeprecated(
  { children }: Element,
  set: string,
  textContent: (node: Element) => string,
): Element {
  const names = children
    .filter((child) => isElement(child, 'code'))
    .map(textContent);

  return element('details', { className: ['deprecated-tokens'] }, [
    element('summary', {}, [
      text(
        `${names.length} deprecated ${names.length === 1 ? 'token' : 'tokens'} left out of this table`,
      ),
    ]),
    element(
      'ul',
      {},
      names.map((name) =>
        element('li', {}, [drawTokenName(name, set, drawBreakable)]),
      ),
    ),
  ]);
}

/** Whether `address`, resolved against `page`, is an `http:` or `https:` one. */
function isWebAddress(address: unknown, page: URL): boolean {
  const { protocol } = URL.parse(String(address), page) ?? {};

  return protocol === 'http:' || protocol === 'https:';
}

/** The size of an image or a video in a cell of `width`. */
function sizeIn(
  width: number,
  file: Readonly<Record<string, string | undefined>>,
): Element['properties'] {
  return {
    width,
    height: file['width']
      ? Math.round((width * Number(file['height'])) / Number(file['width']))
      : undefined,
  };
}

/** The file's size in the copy's note after an image, if `block` is both. */
function imageFileOf({
  children: [image, note],
}: Element): RegExpExecArray['groups'] {
  return isElement(image, 'img') && note?.type === 'text'
    ? IMAGE_NOTE.exec(note.value)?.groups
    : undefined;
}

/** The image or the video of the copy's paragraph for one, or `null`. */
function drawMedia(
  block: Element,
  content: string,
  width: number,
): Element | null {
  const [image] = block.children;
  const imageFile = imageFileOf(block);

  if (isElement(image, 'img') && imageFile) {
    return element('p', { className: ['spec-media'] }, [
      element(
        'img',
        {
          ...image.properties,
          loading: 'lazy',
          referrerPolicy: 'no-referrer',
          ...sizeIn(width, imageFile),
        },
        [],
      ),
    ]);
  }

  // A link at an address that the site doesn't draw is its text by now.
  const link = block.children.at(-1);
  const videoFile = isElement(link, 'a')
    ? VIDEO_LINE.exec(content)?.groups
    : undefined;

  if (!isElement(link, 'a') || !videoFile) {
    return null;
  }

  const alt = videoFile['alt'] === NO_ALT ? undefined : videoFile['alt'];

  return element('p', { className: ['spec-media'] }, [
    element(
      'video',
      {
        src: link.properties.href,
        ariaLabel: alt,
        controls: true,
        muted: true,
        loop: true,
        playsInline: true,
        preload: 'none',
        ...sizeIn(width, videoFile),
      },
      [element('a', { href: link.properties.href }, [text(alt ?? 'Video')])],
    ),
  ]);
}

/** The label of an image or a video that the copy's paragraph is, or `null`. */
function drawLabel(block: Element, content: string): Element | null {
  const label = LABELS.get(content);

  return label &&
    block.children.length === 1 &&
    isElement(block.children[0], 'strong')
    ? element('p', { className: ['spec-label'], dataLabel: label.name }, [
        element('span', { dataIcon: label.icon, ariaHidden: 'true' }, []),
        ...block.children,
      ])
    : null;
}

/**
 * The blocks of one cell, or those outside a row, as the site draws them, with
 * each image and video `width` wide. A paragraph that names a token set gives it
 * to the table and the deprecated tokens after it.
 */
function drawBlocks<T extends RootContent>(
  blocks: readonly T[],
  width: number,
  textContent: (node: Element) => string,
): Array<T | Element> {
  let isAfterMedia = false;
  let set = '';

  return blocks.map((block) => {
    // The space between two blocks.
    if (block.type !== 'element') {
      return block;
    }

    if (block.tagName !== 'p') {
      isAfterMedia = false;
      return set && isElement(block.children[0], 'table')
        ? drawTokenNames(block, set)
        : block;
    }

    set = tokenSetOf(block, textContent) ?? set;
    const content = textContent(block);

    if (content.startsWith(DEPRECATED)) {
      isAfterMedia = false;
      return drawDeprecated(block, set, textContent);
    }

    const media = drawMedia(block, content, width);
    const label = isAfterMedia ? drawLabel(block, content) : null;
    isAfterMedia = media !== null;

    return media ?? label ?? block;
  });
}

/** What stands between a row's marks, by its cells. */
type Row = Readonly<{
  /** The row's nodes, from its opening mark to its closing one. */
  nodes: readonly RootContent[];
  cells: ReadonlyArray<
    Readonly<{ share: number; blocks: readonly ElementContent[] }>
  >;
}>;

/** The mark that `node` is, or `null`. */
function markOf(node: RootContent): ReturnType<typeof readMark> {
  return node.type === 'raw' ? readMark(node.value) : null;
}

/** The rows among an article's `nodes`. Marks out of their order fail the build. */
function findRows(nodes: readonly RootContent[], address: string): Row[] {
  const rows: Row[] = [];
  let start = -1;
  let cells: Array<{ share: number; blocks: ElementContent[] }> = [];

  for (const [index, node] of nodes.entries()) {
    const mark = markOf(node);

    if (
      mark
        ? (mark.kind === 'row') !== (start === -1)
        : start !== -1 && cells.length === 0 && node.type === 'element'
    ) {
      throw new Error(
        `The rows' marks of the spec copy's page ${address} are out of order`,
      );
    }

    if (mark?.kind === 'row') {
      start = index;
      cells = [];
    } else if (mark?.kind === 'cell') {
      cells.push({ share: mark.share, blocks: [] });
    } else if (mark) {
      rows.push({ nodes: nodes.slice(start, index + 1), cells });
      start = -1;
    } else if (start !== -1 && node.type === 'element') {
      cells.at(-1)!.blocks.push(node);
    }
  }

  if (start !== -1) {
    throw new Error(`A row of the spec copy's page ${address} has no end`);
  }

  return rows;
}

function drawRow(
  { cells }: Row,
  textContent: (node: Element) => string,
): Element {
  const sum = cells.reduce((total, { share }) => total + share, 0);

  return element(
    'div',
    { className: ['spec-row'] },
    cells.map(({ share, blocks }) =>
      element(
        'div',
        { className: ['spec-cell'], dataShare: share },
        drawBlocks(
          blocks,
          Math.round((share / sum) * (CONTENT_WIDTH + CELL_GAP) - CELL_GAP),
          textContent,
        ),
      ),
    ),
  );
}

function drawCopy(address: string, page: URL): HastPluginDefinition {
  let tabs: readonly Tab[] = [];

  return defineHastPlugin({
    name: 'spec-copy',
    async before() {
      tabs =
        (await readSpecCopy()).pages.find(
          (candidate) => candidate.address === address,
        )?.tabs ?? [];
    },
    element: [
      {
        filter: ['a'],
        visit(node, ctx) {
          if (!isWebAddress(node.properties.href, page)) {
            ctx.replaceNode(node, node.children);
          }
        },
      },
      {
        filter: ['img'],
        visit(node, ctx) {
          if (!isWebAddress(node.properties.src, page)) {
            ctx.replaceNode(node, text(node.properties.alt ?? ''));
          }
        },
      },
      {
        // An image at another address is its alt text alone, so the copy's note
        // after it goes. This visitor runs before the image's.
        filter: ['p'],
        visit(node, ctx) {
          const [image, ...note] = node.children;

          if (
            isElement(image, 'img') &&
            imageFileOf(node) &&
            !isWebAddress(image.properties.src, page)
          ) {
            for (const part of note) {
              ctx.removeNode(part);
            }
          }
        },
      },
      {
        filter: ['table'],
        visit(node, ctx) {
          ctx.wrapNode(
            node,
            element('div', { className: ['table-scroll'] }, []),
          );
        },
      },
      {
        filter: ['tr'],
        visit(node, ctx) {
          const token = tokenOf(node);
          const cell = node.children.find((child) => isElement(child, 'td'));

          if (token && cell) {
            ctx.appendChild(
              cell,
              element(
                'button',
                {
                  type: 'button',
                  className: ['copy-token'],
                  ariaLabel: `Copy ${token}`,
                  dataToken: token,
                },
                [],
              ),
            );
          }
        },
      },
      {
        filter: ['h2'],
        visit(node, ctx) {
          const name = ctx.textContent(node);
          const tab = tabs.find((candidate) => candidate.name === name);

          if (tab) {
            ctx.replaceNode(
              node,
              element('div', { className: ['tab-heading'] }, [
                node,
                element('a', { className: ['official-tab'], href: tab.url }, [
                  text(`${tab.name} on m3.material.io`),
                ]),
              ]),
            );
          }
        },
      },
    ],
    // The hook reads the tree with the visitors' changes, so a tab's
    // section starts at its heading's wrapper. The article's head ends at its
    // first section or row.
    after(root, ctx) {
      const textContent = (node: Element) => ctx.textContent(node);
      // Each row, by its opening mark, whose place it takes.
      const rows = new Map(
        findRows(root.children, address).map((row) => [row.nodes[0]!, row]),
      );
      const inRows = new Set(
        [...rows.values()].flatMap(({ nodes }) => nodes.slice(1)),
      );
      const nodes = root.children.filter((node) => !inRows.has(node));
      const drawn = drawBlocks(
        nodes.map((node) => {
          const row = rows.get(node);

          return row ? drawRow(row, textContent) : node;
        }),
        CONTENT_WIDTH,
        textContent,
      );
      const end = nodes.findIndex(
        (node) =>
          rows.has(node) ||
          (node.type === 'element' &&
            (/^h[2-6]$/u.test(node.tagName) ||
              String(node.properties.className).includes('tab-heading'))),
      );
      const headLength = end === -1 ? nodes.length : end;

      for (const node of inRows) {
        ctx.removeNode(node);
      }

      for (const [index, node] of nodes.entries()) {
        if (index >= headLength && drawn[index] !== node) {
          ctx.replaceNode(node, drawn[index]!);
        }
      }

      const head = drawn.slice(0, headLength) as ElementContent[];

      if (head.length === 0) {
        return;
      }

      const leftOut = nodes
        .slice(0, headLength)
        .findIndex(
          (node) => isElement(node, 'p') && textContent(node) === LEFT_OUT,
        );
      const list = head
        .slice(leftOut + 1)
        .find((child) => child.type === 'element');
      const children =
        leftOut !== -1 && isElement(list, 'ul')
          ? head.flatMap((child): ElementContent[] => {
              if (child === head[leftOut]) {
                return [
                  element('details', { className: ['left-out'] }, [
                    element('summary', {}, [text(LEFT_OUT.slice(0, -1))]),
                    list,
                  ]),
                ];
              }

              return child === list ? [] : [child];
            })
          : head;

      ctx.replaceNode(
        nodes[0]!,
        element('header', { className: ['copy-head'] }, children),
      );

      for (const rest of nodes.slice(1, headLength)) {
        ctx.removeNode(rest);
      }
    },
  });
}

/** The mdast plugins of the site's Sätteri processor. */
export const specMdastPlugins: ReadonlyArray<
  (context: PluginFactoryContext) => MdastPluginDefinition | null
> = [(context) => (isSpecPage(context) ? rewriteCopy : null)];

/**
 * The hast plugins of the site's Sätteri processor, for the site whose pages'
 * base is at `root`, such as `https://ydinjs.ausginer.com/`.
 */
export function specHastPlugins(
  root: URL,
): ReadonlyArray<
  (context: PluginFactoryContext) => HastPluginDefinition | null
> {
  return [
    ({ fileURL }) => {
      const address = addressOf(fileURL);

      return address === null
        ? null
        : drawCopy(address, new URL(pagePath(address), root));
    },
  ];
}
