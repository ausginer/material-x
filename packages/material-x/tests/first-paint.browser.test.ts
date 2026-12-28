/**
 * #858 property 1: a closed `mx-fab-menu`, `mx-menu`, `mx-select`,
 * `mx-tooltip`, `mx-rich-tooltip` or `mx-search-view`, docked or not, doesn't
 * delay the page's first frame, before the element's script has run and after.
 *
 * Each row opens a page of its own with the closed element, text, and an image
 * that is never answered, and reads its first contentful paint within 1 s of
 * the page's content. WebKit draws nothing until every image has loaded while
 * an element that isn't displayed has `anchor()`, `anchor-size()` or
 * `position-try-fallbacks` in its styles, so the property shows in WebKit.
 *
 * Before the script, the element is its markup with its shadow tree as a
 * declarative one and its sheets as `<style>` elements, as a page that renders
 * it ahead of time serves it. After the script, the element is defined while
 * the document parses, as a classic bundle in the head defines it: the parse
 * waits in the head until the element's modules have run, so the parser creates
 * the element defined, with its shadow root and its adopted sheets. WebKit holds
 * the frame for those as it does for parsed styles. A module that defines the
 * element only after the parse doesn't bring the hold, so a row of that case
 * would pass without the repair. A style read while the document parses lifts
 * the hold, and the docked search view's `layout` reads the dialog's
 * visibility, so its row after the script passes without the repair too.
 */
import '../src/fab-menu/fab-menu.ts';
import '../src/menu/menu-item.ts';
import '../src/menu/menu.ts';
import '../src/search/search-view.ts';
import '../src/select/option.ts';
import '../src/select/select.ts';
import '../src/tooltip/rich-tooltip.ts';
import '../src/tooltip/tooltip.ts';
import { describe, expect, it } from 'vitest';
import { commands } from 'vitest/browser';
import { nextFrame } from './browser.ts';

type Case = Readonly<{
  /** The element's markup, with no shadow tree. */
  markup: string;
  /** The page's own rules. */
  css?: string;
  /** The modules that define the element and its children. */
  modules: readonly URL[];
}>;

const FAB_MENU = new URL('../src/fab-menu/fab-menu.ts', import.meta.url);
const MENU = new URL('../src/menu/menu.ts', import.meta.url);
const MENU_ITEM = new URL('../src/menu/menu-item.ts', import.meta.url);
const SELECT = new URL('../src/select/select.ts', import.meta.url);
const OPTION = new URL('../src/select/option.ts', import.meta.url);
const TOOLTIP = new URL('../src/tooltip/tooltip.ts', import.meta.url);
const RICH_TOOLTIP = new URL('../src/tooltip/rich-tooltip.ts', import.meta.url);
const SEARCH_VIEW = new URL('../src/search/search-view.ts', import.meta.url);

/** A docked view's anchor, which the page names. */
const DOCKED_ANCHOR =
  'mx-search-view::part(impl) { position-anchor: --search; } .search { anchor-name: --search; }';

const CASES: Readonly<Record<string, Case>> = {
  'mx-fab-menu': {
    markup:
      '<mx-fab-menu aria-label="Actions"><mx-fab-menu-item>Edit</mx-fab-menu-item></mx-fab-menu>',
    modules: [FAB_MENU],
  },
  'mx-menu': {
    markup: '<mx-menu><mx-menu-item>Copy</mx-menu-item></mx-menu>',
    modules: [MENU, MENU_ITEM],
  },
  'mx-select': {
    markup: '<mx-select label="Fruit"><mx-option>Apple</mx-option></mx-select>',
    modules: [SELECT, OPTION],
  },
  'mx-tooltip': {
    markup:
      '<mx-tooltip><button>Save</button><span slot="supporting-text">Saves the page</span></mx-tooltip>',
    modules: [TOOLTIP],
  },
  'mx-rich-tooltip': {
    markup:
      '<mx-rich-tooltip><button>Share</button><span slot="subhead">Shared albums</span><span slot="supporting-text">Anyone with the link can add photos.</span></mx-rich-tooltip>',
    modules: [RICH_TOOLTIP],
  },
  'mx-search-view': {
    markup: '<mx-search-view placeholder="Search"></mx-search-view>',
    modules: [SEARCH_VIEW],
  },
  'mx-search-view, docked': {
    markup:
      '<div class="search">Search</div><mx-search-view layout="docked" placeholder="Search"></mx-search-view>',
    css: DOCKED_ANCHOR,
    modules: [SEARCH_VIEW],
  },
};

const TEXT = `<p>${'Some words of a page that a visitor reads. '.repeat(40)}</p>`;
const IMAGE = '<img src="never.png" width="50" height="50" alt="">';

const VOID = new Set(['br', 'hr', 'img', 'input', 'link', 'meta']);

function escapeText(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

/** The markup of `node`'s children, with each shadow tree as a declarative one. */
function serializeChildren(node: Node): string {
  return [...node.childNodes]
    .map((child) =>
      child instanceof Element
        ? serialize(child)
        : child instanceof Text
          ? escapeText(child.data)
          : '',
    )
    .join('');
}

function serialize(element: Element): string {
  const tag = element.localName;
  const attributes = [...element.attributes]
    .map(
      ({ name, value }) =>
        ` ${name}="${escapeText(value).replaceAll('"', '&quot;')}"`,
    )
    .join('');
  const root = element.shadowRoot;
  const shadow = root
    ? `<template shadowrootmode="open"${root.delegatesFocus ? ' shadowrootdelegatesfocus' : ''}><style>${root.adoptedStyleSheets
        .flatMap((sheet) => [...sheet.cssRules].map(({ cssText }) => cssText))
        .join('\n')}</style>${serializeChildren(root)}</template>`
    : '';

  return VOID.has(tag)
    ? `<${tag}${attributes}>`
    : `<${tag}${attributes}>${shadow}${serializeChildren(element)}</${tag}>`;
}

function page(css: string, body: string, head = ''): string {
  return `<!doctype html><html><head><meta charset="utf-8"><style>body { font-family: sans-serif; } ${css}</style>${head}</head><body>${body}</body></html>`;
}

/** The page with the element as markup that no script has run on. */
async function beforeScript({ markup, css = '' }: Case): Promise<string> {
  const container = document.createElement('div');
  container.innerHTML = markup;
  document.body.append(container);
  await nextFrame();
  const element = serializeChildren(container);
  container.remove();

  return page(
    css,
    `${TEXT}${element}${IMAGE}<script>performance.mark('content');</script>`,
  );
}

/**
 * The page whose element is defined while the document parses. A classic
 * script imports the element's modules and then requests `resume`, and the
 * parse waits at `hold.js`, which `readFirstContentfulPaint` answers only after
 * `resume`. WebKit ran no `async` module script while the parse waited, so a
 * classic script imports them. The page marks its content only when every
 * element of it is defined, so a row can't pass on an element that its modules
 * left undefined.
 */
function afterScript({ markup, css = '', modules }: Case): string {
  const imports = modules
    .map((url) => `import(${JSON.stringify(url.href)})`)
    .join(',');

  return page(
    css,
    `${TEXT}${markup}${IMAGE}<script>if (!document.querySelector(':not(:defined)')) { performance.mark('content'); }</script>`,
    `<script>Promise.all([${imports}]).then(() => fetch('resume'));</script><script src="hold.js"></script>`,
  );
}

describe(
  'a closed element and the first frame (#858)',
  { tags: ['playwright'] },
  () => {
    describe.each(Object.entries(CASES))('%s', (_, item) => {
      it("should let the page draw its first frame while an image loads, before the element's script has run", async () => {
        const delay = await commands.readFirstContentfulPaint(
          await beforeScript(item),
        );

        expect(delay ?? Infinity).toBeLessThan(1000);
      });

      it("should let the page draw its first frame while an image loads, after the element's script has run", async () => {
        const delay = await commands.readFirstContentfulPaint(
          afterScript(item),
        );

        expect(delay ?? Infinity).toBeLessThan(1000);
      });
    });
  },
);
