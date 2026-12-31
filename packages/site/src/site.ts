/** The kinds of page, which select a navigation item and tag search results. */
export type Section =
  | 'api'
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

/** The base path of the site, `/`. */
export const BASE: string = import.meta.env.BASE_URL;

export const REPOSITORY_URL = 'https://github.com/ausginer/material-x';

/** The rail's and the bar's items, in order (`repo:RD-108` property 3). */
export const DESTINATIONS: readonly Destination[] = [
  { section: 'home', label: 'Home', path: 'material-x/', icon: 'home' },
  {
    section: 'components',
    label: 'Components',
    path: 'material-x/components/',
    icon: 'widgets',
  },
  {
    section: 'spec',
    label: 'Spec',
    path: 'material-x/spec/',
    icon: 'menu_book',
  },
  { section: 'roadmap', label: 'Roadmap', path: 'roadmap/', icon: 'flag' },
];

/** The rail's FAB, which isn't an item of either navigation. */
export const GET_STARTED: Destination = {
  section: 'get-started',
  label: 'Get started',
  path: 'material-x/get-started/',
  icon: 'rocket_launch',
};

/** A search result's section label. */
export const SECTION_LABELS: Readonly<Record<Section, string>> = {
  api: 'API',
  home: 'Home',
  components: 'Components',
  'get-started': 'Get started',
  roadmap: 'Roadmap',
  spec: 'Spec',
};

export function url(path: string): string {
  return `${BASE}${path}`;
}
