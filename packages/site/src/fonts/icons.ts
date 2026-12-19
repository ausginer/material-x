/**
 * The icons that the built pages name, which the icon font must hold
 * (`repo:RD-183` property 3). The build's check and the `fonts` recipe read
 * them with this code from the same build, so the two can't disagree.
 */
import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parse, type DefaultTreeAdapterMap } from 'parse5';

type Node5 = DefaultTreeAdapterMap['node'];

/**
 * The icons that material-x's elements draw in their own roots, in states that
 * a built page may not have, such as a checked checkbox's. The pages name every
 * other icon themselves, so this is the one list kept by hand.
 */
const ELEMENT_ICONS = [
  'check_indeterminate_small',
  'check_small',
  'keyboard_arrow_down',
  'radio_button_checked',
  'radio_button_unchecked',
];

/** What a build names in the icon font. */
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
 * Reads the names of the icons that the pages and the style sheets of the
 * build in `dir` give the icon font, in each way that the site has:
 * - the text of an `mx-icon`;
 * - a `data-icon` value, which the site's styles draw with
 *   `content: attr(data-icon)`;
 * - a string in the `content` of a style rule whose own declarations name the
 *   icon font's family, in `font-family` or in the `font` shorthand.
 *
 * A rule in the icon font whose `content` is neither of the last two is in
 * `unread`, so a new way in a style sheet fails the check until this reads it.
 * A new way in the HTML, and a rule that takes the family from a custom
 * property or from an ancestor, are read here by the change that adds them:
 * without a browser, nothing in the build's output says which text such an
 * element or rule draws in the icon font.
 */
export async function readIconNames(dir: string): Promise<IconReading> {
  const files = await readdir(dir, { recursive: true });
  const names = new Set(ELEMENT_ICONS);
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
  // A rule's own declarations are between braces that hold no other braces,
  // also when the bundler nests the rule in another.
  const contents = sheets.flatMap((sheet) =>
    Array.from(sheet.matchAll(/\{([^{}]*)\}/gu), ([, block]) => block!)
      .filter((block) =>
        /(?:^|;)\s*font(?:-family)?\s*:[^;]*Material Symbols/u.test(block),
      )
      .flatMap((block) =>
        Array.from(block.matchAll(/content:\s*([^;]+)/gu), ([, content]) =>
          content!.trim(),
        ),
      ),
  );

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
