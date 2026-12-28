import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useRef, useState, type JSX } from 'react';
import '../button/icon-button.ts';
import '../icon/icon.ts';
import '../list/list-link-item.ts';
import '../list/list.ts';
import './search-bar.ts';
import type SearchView from './search-view.ts';
// oxlint-disable-next-line import/no-duplicates
import type { SearchViewLayout } from './search-view.ts';
import './search-view.ts';

const meta: Meta = {
  title: 'Text input/Search',
};

export default meta;

const PAGES = [
  'Button',
  'Button group',
  'Card',
  'Checkbox',
  'List',
  'Navigation bar',
  'Search',
  'Text field',
] as const;

/*
 * The page's rules that set the bar's width, anchor a docked view on it, and
 * put the results on the view's surface.
 */
const ANCHOR_STYLE = `
  .search-story mx-search-bar::part(impl) { inline-size: 300px; anchor-name: --story-search; }
  .search-story mx-search-view::part(impl) { position-anchor: --story-search; }
  .search-story mx-list-link-item { --md-list-item-container-color: transparent; }
  .search-story kbd { font: inherit; font-size: 12px; padding: 0 4px; border: 1px solid currentColor; border-radius: 4px; }
`;

type SearchProps = Readonly<{
  layout?: SearchViewLayout;
}>;

/**
 * A bar that opens a view, and ⌘K or Ctrl+K that opens it too. The page
 * filters its own index as the user types and announces the number of results.
 */
function Search({ layout }: SearchProps): JSX.Element {
  const view = useRef<SearchView>(null);
  const [query, setQuery] = useState('');
  const results = PAGES.filter((page) =>
    page.toLowerCase().includes(query.trim().toLowerCase()),
  );

  useEffect(() => {
    const controller = new AbortController();
    document.addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'k' && (event.metaKey || event.ctrlKey)) {
          event.preventDefault();
          view.current?.showModal();
        }
      },
      { signal: controller.signal },
    );
    return () => controller.abort();
  }, []);

  return (
    <div className="search-story">
      <style>{ANCHOR_STYLE}</style>
      <mx-search-bar
        aria-keyshortcuts="Meta+K Control+K"
        onClick={() => view.current?.showModal()}
      >
        <mx-icon slot="icon">search</mx-icon>
        Search
        <kbd slot="trail" aria-hidden="true">
          ⌘K
        </kbd>
      </mx-search-bar>
      <mx-search-view
        ref={view}
        layout={layout}
        placeholder="Search"
        onInput={() => setQuery(view.current?.value ?? '')}
      >
        <mx-icon-button
          slot="lead"
          color="standard"
          aria-label="Back"
          onClick={() => view.current?.close()}
        >
          <mx-icon>arrow_back</mx-icon>
        </mx-icon-button>
        <mx-icon-button
          slot="trail"
          color="standard"
          aria-label="Clear"
          onClick={() => {
            view.current!.value = '';
            setQuery('');
          }}
        >
          <mx-icon>close</mx-icon>
        </mx-icon-button>
        <p role="status" style={{ margin: '8px 16px' }}>
          {results.length === 1 ? '1 result' : `${results.length} results`}
        </p>
        <mx-list>
          {results.map((page) => (
            <mx-list-link-item
              key={page}
              href={`#${page.toLowerCase().replaceAll(' ', '-')}`}
            >
              {page}
            </mx-list-link-item>
          ))}
        </mx-list>
      </mx-search-view>
    </div>
  );
}

type PlaygroundArgs = Readonly<{
  layout: SearchViewLayout;
}>;

export const Playground: StoryObj<PlaygroundArgs> = {
  args: {
    layout: 'full-screen',
  },
  argTypes: {
    layout: {
      control: 'inline-radio',
      options: ['full-screen', 'docked'],
    },
  },
  render: ({ layout }) => <Search layout={layout} />,
};

export const Docked = (): JSX.Element => <Search layout="docked" />;

export const FullScreen = (): JSX.Element => <Search />;

/** A bar alone, with a hint and no keyboard hint. */
export const Bar = (): JSX.Element => (
  <mx-search-bar style={{ inlineSize: '360px', display: 'block' }}>
    <mx-icon slot="icon">search</mx-icon>
    Search the components
  </mx-search-bar>
);
