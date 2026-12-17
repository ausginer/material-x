/**
 * The icons that the site's pages name, which the icon font holds
 * (`repo:RD-183` property 3). Both the `fonts` recipe, in Node, and the build
 * read this list.
 */
import { readContentEntries, readIcons } from '../components/content.ts';
import { readRoadmap } from '../roadmap/roadmap.ts';

/** The icons of the chrome, of the picker and of the pages. */
const PAGE_ICONS = [
  'arrow_back',
  'arrow_forward',
  'article',
  'auto_stories',
  'check',
  'code',
  'construction',
  'content_copy',
  'dark_mode',
  'data_object',
  'database',
  'download',
  'extension',
  'filter_list',
  'flag',
  'home',
  'info',
  'menu_book',
  'open_in_new',
  'palette',
  'rocket_launch',
  'rule',
  'search',
  'smart_toy',
  'speed',
  'star',
  'verified',
  'visibility',
  'widgets',
];

/**
 * The icons that the components' elements draw in their own roots, in every
 * state.
 */
const ELEMENT_ICONS = [
  'check_indeterminate_small',
  'check_small',
  'keyboard_arrow_down',
  'radio_button_checked',
  'radio_button_unchecked',
];

async function readNames(): Promise<readonly string[]> {
  const [{ columns, shipped }, componentIcons, entries] = await Promise.all([
    readRoadmap(),
    readIcons(),
    readContentEntries(),
  ]);

  return [
    ...new Set([
      ...PAGE_ICONS,
      ...ELEMENT_ICONS,
      ...[
        ...columns.now,
        ...columns.next,
        ...columns.later,
        ...shipped,
      ].flatMap(({ icon }) => (icon ? [icon] : [])),
      ...Object.values(componentIcons),
      ...[...entries.values()].flatMap(({ entry }) => [
        ...entry.accessibility.map(({ icon }) => icon),
        // The icons that the previews and the playgrounds draw.
        ...Array.from(
          `${entry.preview}${entry.playground.markup}`.matchAll(
            /<mx-icon\b[^>]*>\s*([a-z0-9_]+)\s*<\/mx-icon>/gu,
          ),
          (match) => match[1]!,
        ),
      ]),
    ]),
  ].sort();
}

let names: Promise<readonly string[]> | undefined;

/** The names of the icons, sorted, read once per build. */
export function readIconNames(): Promise<readonly string[]> {
  names ??= readNames();

  return names;
}
