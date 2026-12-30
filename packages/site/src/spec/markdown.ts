/**
 * The site's transforms of a spec copy page (`repo:RD-162` properties 3 and
 * 6), as Sätteri plugins that Astro's Markdown processor runs. Each acts only
 * on a page of the copy, and leaves any other Markdown file as Astro renders
 * it.
 *
 * - The copy's text is data (`repo:RD-94` property 9): raw HTML other than
 *   `<br>` is shown as text, and comments are dropped. A link or an image is
 *   drawn only at an `http:` or `https:` address, resolved as the browser
 *   resolves it against the page's own address, so a scheme in any letter case
 *   or split by a tab is caught. Any other link is its text, and any other
 *   image its alt text.
 * - `X.md#fragment` leads to X's rendered page at the same fragment. Astro
 *   gives the headings GitHub's slugs, which the copy's links use.
 * - The copy's title isn't drawn: the page draws it as its `<h1>`.
 * - The copy's head opens the article, with its left-out parts in a closed
 *   disclosure, and each tab's section links the tab's official page beside
 *   its heading, not inside it, so that the heading keeps its slug.
 * - An image is an `<img>` at the copy's address, with its alt text, lazy
 *   loading and no referrer, at the size that Material draws it at its widest
 *   (`repo:RD-282`). Where the copy gives the file's size, that size divided
 *   by the file's density is the image's `width` and `height`. Where it
 *   doesn't, a `<picture>` gives the browser the density 2, so the image is
 *   drawn at half its file's size once it loads. The copy's note after it, its
 *   size and the repository's image tool, isn't drawn.
 * - A table scrolls on its own, and each token row has a copy button.
 */
import { resolve, sep } from 'node:path';
import type { Element, ElementContent } from 'hast';
import {
  defineHastPlugin,
  defineMdastPlugin,
  type HastPluginDefinition,
  type MdastPluginDefinition,
  type PluginFactoryContext,
} from 'satteri';
import { COPY_DIR, readSpecCopy, type Tab } from './copy.ts';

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
    if (BREAK.test(node.value)) {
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

/** Material's content at its widest, and the widest that an image is drawn. */
const CONTENT_WIDTH = 1024;

/** Material's cells there: a third, a half, two thirds and the whole of it. */
const CELL_WIDTHS: readonly number[] = [328, 502, 676, CONTENT_WIDTH];

/**
 * The widest that a file is drawn at a density of 2 or more. Most of
 * Material's files are twice their cell, and a few four or eight times: the
 * copy's files at twice are up to 2,106px wide, and those at four times from
 * 2,624px.
 */
const DENSITY_LIMIT = 1280;

/** The size that Material draws a file of `width` by `height` at its widest. */
function drawnSize(width: number, height: number): [number, number] {
  // A file exactly as wide as a cell is at density 1. Material draws one that
  // is a few pixels off at half, so there is no tolerance.
  const density = CELL_WIDTHS.includes(width)
    ? 1
    : width > DENSITY_LIMIT * 4
      ? 8
      : width > DENSITY_LIMIT * 2
        ? 4
        : 2;
  const drawn = Math.min(width / density, CONTENT_WIDTH);

  return [Math.round(drawn), Math.round((drawn * height) / width)];
}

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
  node: ElementContent | undefined,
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

/** Whether `address`, resolved against `page`, is an `http:` or `https:` one. */
function isWebAddress(address: unknown, page: URL): boolean {
  const { protocol } = URL.parse(String(address), page) ?? {};

  return protocol === 'http:' || protocol === 'https:';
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
        filter: ['p'],
        visit(node, ctx) {
          const [image, note] = node.children;
          const size =
            isElement(image, 'img') && note?.type === 'text'
              ? IMAGE_NOTE.exec(note.value)
              : null;

          if (!isElement(image, 'img') || !size) {
            return;
          }

          ctx.setProperty(image, 'loading', 'lazy');
          ctx.setProperty(image, 'referrerPolicy', 'no-referrer');

          if (size.groups?.['width']) {
            const [width, height] = drawnSize(
              Number(size.groups['width']),
              Number(size.groups['height']),
            );
            ctx.setProperty(image, 'width', width);
            ctx.setProperty(image, 'height', height);
          } else {
            // `srcset` on the image itself would lose its density to `src`,
            // which the browser takes as the file at 1x on a screen of ratio 1.
            // An image at another address gets no `<picture>`: the image's
            // visitor runs after this one, and its alt text replaces both.
            ctx.replaceNode(
              image,
              element('picture', {}, [
                element(
                  'source',
                  { srcSet: `${String(image.properties.src)} 2x` },
                  [],
                ),
                image,
              ]),
            );
          }

          ctx.setProperty(node, 'className', ['spec-image']);

          for (const rest of node.children.slice(1)) {
            ctx.removeNode(rest);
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
    // section starts at its heading's wrapper.
    after(root, ctx) {
      const end = root.children.findIndex(
        (child) =>
          child.type === 'element' &&
          (/^h[2-6]$/u.test(child.tagName) ||
            String(child.properties.className).includes('tab-heading')),
      );
      const head = root.children.slice(
        0,
        end === -1 ? root.children.length : end,
      ) as ElementContent[];
      const [first] = head;

      if (!first) {
        return;
      }

      const leftOut = head.findIndex(
        (child) => isElement(child, 'p') && ctx.textContent(child) === LEFT_OUT,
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
        first,
        element('header', { className: ['copy-head'] }, children),
      );

      for (const rest of head.slice(1)) {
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
 * base is at `root`, such as `https://ausginer.github.io/material-x/`.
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
        : drawCopy(address, new URL(`spec/${address}/`, root));
    },
  ];
}
