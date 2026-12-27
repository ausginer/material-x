import '@ydinjs/material-x/list/list.js';
import '@ydinjs/material-x/list/list-link-item.js';
import type SearchView from '@ydinjs/material-x/search/search-view.js';
import { BASE, SECTION_LABELS, type Section } from '../site.ts';

/** What a result's `data()` gives that the view draws (`repo:RD-138` property 8). */
type ResultData = Readonly<{
  url: string;
  excerpt: string;
  meta: Readonly<{ title?: string }>;
  /** Every page that the site indexes has its section (`Page.astro`). */
  filters: Readonly<{ section: readonly [Section] }>;
}>;

type Search = Readonly<{
  results: ReadonlyArray<Readonly<{ data(): Promise<ResultData> }>>;
}>;

/** The part of Pagefind's browser API that the site calls. */
type Pagefind = Readonly<{
  options(options: Readonly<{ baseUrl: string }>): Promise<void>;
  /** Resolves `null` when a later call supersedes this one. */
  debouncedSearch(term: string): Promise<Search | null>;
}>;

/** The results drawn at most; the status counts every one. */
const DRAWN_RESULTS = 10;

/**
 * The excerpt's text, with each match in a `<mark>`. Pagefind marks the
 * matches and escapes the page's text, so only `<mark>` is read as markup and
 * the rest is decoded as text (`repo:RD-139` property 9).
 */
function renderExcerpt(excerpt: string): Node[] {
  return excerpt.split(/(<mark>.*?<\/mark>)/u).map((part) => {
    const match = /^<mark>(.*)<\/mark>$/u.exec(part);
    const text = decodeEntities(match ? match[1]! : part);

    if (!match) {
      return document.createTextNode(text);
    }

    const mark = document.createElement('mark');
    mark.textContent = text;
    return mark;
  });
}

const ENTITIES: Readonly<Record<string, string>> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&#x27;': "'",
};

function decodeEntities(text: string): string {
  return text.replaceAll(
    /&(?:amp|lt|gt|quot|#39|#x27);/gu,
    (entity) => ENTITIES[entity]!,
  );
}

function renderResult({ url, excerpt, meta, filters }: ResultData): Element {
  const item = document.createElement('mx-list-link-item');
  const section = document.createElement('span');
  const support = document.createElement('span');

  item.setAttribute('href', url);
  section.slot = 'overline';
  section.textContent = SECTION_LABELS[filters.section[0]];
  support.slot = 'support';
  support.append(...renderExcerpt(excerpt));
  item.append(section, meta.title ?? url, support);

  return item;
}

function describeCount(count: number): string {
  if (count === 0) {
    return 'No results';
  }

  return count === 1 ? '1 result' : `${count} results`;
}

/**
 * Loads Pagefind and draws its results in the view as the visitor types.
 * Enter in the field follows the first result.
 */
export async function connectResults(view: SearchView): Promise<void> {
  const pagefind = (await import(
    /* @vite-ignore */ `${BASE}pagefind/pagefind.js`
  )) as Pagefind;
  await pagefind.options({ baseUrl: BASE });

  const status = view.querySelector('[role="status"]')!;
  // The list is created here, with its definition, so that no page holds an
  // element whose definition it doesn't load (`repo:RD-143` property 2).
  const list = document.createElement('mx-list');
  view.append(list);
  let firstURL: string | undefined;

  const update = async (): Promise<void> => {
    const term = view.value.trim();

    if (term === '') {
      firstURL = undefined;
      list.replaceChildren();
      status.textContent = '';
      return;
    }

    const search = await pagefind.debouncedSearch(term);

    if (!search) {
      return;
    }

    const data = await Promise.all(
      search.results.slice(0, DRAWN_RESULTS).map((result) => result.data()),
    );

    if (view.value.trim() !== term) {
      return;
    }

    firstURL = data[0]?.url;
    list.replaceChildren(...data.map(renderResult));
    status.textContent = describeCount(search.results.length);
  };

  view.addEventListener('input', () => {
    void update();
  });

  // Enter in the field, and not on a result, which is a link of its own. An
  // Enter that confirms a word of an input method leaves the visitor in the
  // field (#1095).
  view.addEventListener('keydown', (event) => {
    if (
      event.key === 'Enter' &&
      !event.isComposing &&
      // Safari on macOS ends the composition before this key.
      // eslint-disable-next-line @typescript-eslint/no-deprecated -- only the key code tells there that the key belongs to an input method
      event.keyCode !== 229 &&
      event.target === view &&
      firstURL
    ) {
      location.assign(firstURL);
    }
  });

  await update();
}
