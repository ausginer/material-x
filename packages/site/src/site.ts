/** The kinds of page, which select a navigation item and tag search results. */
export type Section =
  | 'home'
  | 'components'
  | 'get-started'
  | 'roadmap'
  | 'spec';

export type Destination = Readonly<{
  section: Section;
  label: string;
  /** The path under the base, with a trailing slash. */
  path: string;
  icon: string;
}>;

/** The pages' base path, `/material-x/`. */
export const BASE: string = import.meta.env.BASE_URL;

export const REPOSITORY_URL = 'https://github.com/ausginer/material-x';

/** The rail's and the bar's items, in order (`repo:RD-108` property 3). */
export const DESTINATIONS: readonly Destination[] = [
  { section: 'home', label: 'Home', path: '', icon: 'home' },
  {
    section: 'components',
    label: 'Components',
    path: 'components/',
    icon: 'widgets',
  },
  { section: 'spec', label: 'Spec', path: 'spec/', icon: 'menu_book' },
  { section: 'roadmap', label: 'Roadmap', path: 'roadmap/', icon: 'flag' },
];

/** The rail's FAB, which isn't an item of either navigation. */
export const GET_STARTED: Destination = {
  section: 'get-started',
  label: 'Get started',
  path: 'get-started/',
  icon: 'rocket_launch',
};

/** A search result's section label. */
export const SECTION_LABELS: Readonly<Record<Section, string>> = {
  home: 'Home',
  components: 'Components',
  'get-started': 'Get started',
  roadmap: 'Roadmap',
  spec: 'Spec',
};

/**
 * The sections whose rail is collapsed in expanded windows (`repo:RD-108`
 * property 3). Every other page, and a page with no section, expands it.
 */
export const COLLAPSED_RAIL_SECTIONS: ReadonlySet<Section> = new Set([
  'home',
  'spec',
]);

export function url(path: string): string {
  return `${BASE}${path}`;
}
