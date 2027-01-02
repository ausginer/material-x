/**
 * The icons that the built pages and the roadmap's entries name, which the
 * icon font must hold (`repo:RD-183` property 3). The build's check and the
 * `fonts` recipe read them with this code from the same build, so the two
 * can't disagree.
 */
import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parse, type DefaultTreeAdapterMap } from 'parse5';
import { readEntries, ROADMAP_DIR } from '../roadmap/roadmap.ts';

type Node5 = DefaultTreeAdapterMap['node'];

/**
 * The icons that no built page names and no entry of the roadmap has: those
 * that material-x's elements draw in their own roots, in states that a built
 * page may not have, such as a checked checkbox's, and the close button of a
 * failed copy's message, which `src/spec/status.ts` adds. The pages and the
 * entries name every other icon themselves, so this is the one list kept by
 * hand.
 */
const UNNAMED_ICONS = [
  'arrow_drop_down',
  'calendar_today',
  'check_indeterminate_small',
  'check_small',
  'chevron_left',
  'chevron_right',
  'close',
  'keyboard_arrow_down',
  'radio_button_checked',
  'radio_button_unchecked',
  'swipe_vertical',
];

/** What the built pages and the roadmap's entries name in the icon font. */
export type IconReading = Readonly<{
  /** The icons, sorted. */
  names: readonly string[];
  /** Each `content` of a rule in the icon font that names no icon here. */
  unread: readonly string[];
}>;

/** The text of `node` and of its descendants. */
function textOf(node: Node5): string {
  if (node.nodeName === '#text') {
    return (node as DefaultTreeAdapterMap['textNode']).value;
  }

  return 'childNodes' in node ? node.childNodes.map(textOf).join('') : '';
}

/**
 * The `content` values among a rule's own `declarations`, if one of them
 * names the icon font's family in `font-family` or in the `font` shorthand,
 * in any case, as a browser matches a family's name.
 */
function readRuleContents(declarations: readonly string[]): string[] {
  const pairs = declarations.map((declaration) => {
    const colon = declaration.indexOf(':');

    return [
      declaration.slice(0, colon).trim().toLowerCase(),
      declaration.slice(colon + 1).trim(),
    ] as const;
  });

  return pairs.some(
    ([name, value]) =>
      (name === 'font-family' || name === 'font') &&
      value.toLowerCase().includes('material symbols'),
  )
    ? pairs.flatMap(([name, value]) => (name === 'content' ? [value] : []))
    : [];
}

/**
 * The `content` of each rule of `sheet` whose own declarations name the icon
 * font's family, in `font-family` or in the `font` shorthand. A rule's own
 * declarations are those outside the rules nested in it, before and after
 * them, as the bundler writes nested CSS.
 */
function readIconContents(sheet: string): string[] {
  const contents: string[] = [];
  // The declarations of each open block, the innermost last.
  const blocks: string[][] = [[]];
  // The text since the last `;`, `{` or `}`, without comments.
  let segment = '';
  let parens = 0;

  for (let index = 0; index < sheet.length; index += 1) {
    const char = sheet[index]!;

    if (char === '"' || char === "'") {
      const from = index;

      // A string ends at its next quote that no backslash escapes.
      for (
        index += 1;
        index < sheet.length && sheet[index] !== char;
        index += 1
      ) {
        if (sheet[index] === '\\') {
          index += 1;
        }
      }

      segment += sheet.slice(from, index + 1);
    } else if (char === '/' && sheet[index + 1] === '*') {
      index = sheet.indexOf('*/', index + 2) + 1 || sheet.length;
    } else if (parens > 0 || (char !== ';' && char !== '{' && char !== '}')) {
      parens += char === '(' ? 1 : char === ')' ? -1 : 0;
      segment += char;
    } else {
      if (char === '{') {
        // The segment is a selector or an at-rule's prelude.
        blocks.push([]);
      } else {
        blocks.at(-1)!.push(segment);
      }

      if (char === '}') {
        contents.push(...readRuleContents(blocks.pop()!));
      }

      segment = '';
    }
  }

  return contents;
}

/**
 * Reads the names of the icons that the pages and the style sheets of the
 * build in `dir`, and the style sheets `scriptSheets` that the build wrote
 * into its scripts, give the icon font, in each way that the site has:
 * - the text of an `mx-icon`;
 * - a `data-icon` value, which the site's styles draw with
 *   `content: attr(data-icon)`;
 * - a string in the `content` of a style rule whose own declarations name the
 *   icon font's family, in `font-family` or in the `font` shorthand.
 *
 * It also reads the icon of each entry of the build's `roadmap.json`, shown or
 * not. The reading of the board decides which entries the pages show, and it
 * changes without a commit (`repo:RD-236`), so a check of the pages alone could
 * start to fail when an issue moves on the board.
 *
 * A rule in the icon font whose `content` is neither of the last two is in
 * `unread`, so a new way in a style sheet fails the check until this reads it.
 * A new way in the HTML, a rule that takes the family from a custom property
 * or from an ancestor, and a sheet whose text a script writes itself instead of
 * importing a style sheet, are read here by the change that adds them: without
 * a browser, nothing in the build's output says which text such an element,
 * rule or sheet draws in the icon font.
 */
export async function readIconNames(
  dir: string,
  scriptSheets: readonly string[],
): Promise<IconReading> {
  const [files, entries] = await Promise.all([
    readdir(dir, { recursive: true }),
    readEntries(ROADMAP_DIR),
  ]);
  const names = new Set([
    ...UNNAMED_ICONS,
    ...entries.flatMap(({ icon }) => icon ?? []),
  ]);
  const sheets: string[] = [];
  const walk = (node: Node5) => {
    if ('attrs' in node) {
      for (const { name, value } of node.attrs) {
        if (name === 'data-icon' && value) {
          names.add(value);
        }
      }

      if (node.nodeName === 'mx-icon') {
        names.add(textOf(node).trim());
      } else if (node.nodeName === 'style') {
        sheets.push(textOf(node));
      }
    }

    if ('childNodes' in node) {
      node.childNodes.forEach(walk);
    }

    if ('content' in node) {
      walk(node.content);
    }
  };

  if (!files.some((file) => file.endsWith('.html'))) {
    throw new Error(`${dir} holds no built page`);
  }

  await Promise.all(
    files.map(async (file) => {
      if (file.endsWith('.html')) {
        walk(parse(await readFile(resolve(dir, file), 'utf8')));
      } else if (file.endsWith('.css')) {
        sheets.push(await readFile(resolve(dir, file), 'utf8'));
      }
    }),
  );

  const unread = new Set<string>();
  const contents = [...sheets, ...scriptSheets].flatMap(readIconContents);

  for (const content of contents) {
    const string = /^(["'])([^"']*)\1$/u.exec(content);

    if (string) {
      names.add(string[2]!);
    } else if (content !== 'attr(data-icon)') {
      unread.add(content);
    }
  }

  names.delete('');

  return { names: [...names].sort(), unread: [...unread].sort() };
}
