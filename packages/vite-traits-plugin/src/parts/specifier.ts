/**
 * The specifier of a composed template, the interface between the two
 * plugins: `@ydinjs/vite-traits-plugin` writes it into the import of a
 * template that gets parts, and `@ydinjs/vite-custom-element-assets` reads it
 * when it loads the template. Nothing else passes between them.
 *
 * The parts go in a `parts` query parameter, after any other query the import
 * has: `./button.tpl.html?parts=ripple@..%2Fripple%2Fripple.tpl.html`. The value is
 * a comma-separated list, a part before its sub-parts, of `name@path` for a part
 * that the template's own markers take and `parent/name@path` for a sub-part,
 * whose marker is in its parent's markup. A name names one part in a
 * composition, so it names the parent. A part that several parents list, or
 * that the template and a part both list, has an entry under each, and its
 * sub-parts are stated once, after its first entry. A path is the part's template relative to the
 * composed template's directory, so the specifier depends only on the source
 * and never on the checkout's path, and it is percent-encoded whole: it holds
 * no `,` or `@` of its own, and no `/`, because Vite's dev server normalizes an
 * import's URL as a path, query included, and a `..` segment in the query
 * would remove the template's own. A part's name needs no encoding: it is
 * lowercase letters, digits and hyphens. No `:` separates them, because Vite's
 * dev server refuses to load an id that holds one.
 */

/** A part of a composed template, as its specifier states it. */
export type PartSource = Readonly<{
  /** The name of the part's marker, `<!--#name-->`. */
  name: string;
  /** The part's template, relative to the composed template's directory. */
  path: string;
  /** The sub-parts, whose markers are in this part's markup. */
  parts: readonly PartSource[];
}>;

const PARTS_PARAMETER = /[?&]parts=([^&#]*)/u;

/** The `parts=…` parameter that states `parts`. */
export function partsParameter(parts: readonly PartSource[]): string {
  const entries: string[] = [];
  const stated = new Set<string>();
  const add = (part: PartSource, parent: string | null): void => {
    entries.push(
      `${parent === null ? '' : `${parent}/`}${part.name}@${encodeURIComponent(part.path)}`,
    );
    if (stated.has(part.name)) {
      return;
    }
    stated.add(part.name);
    for (const sub of part.parts) {
      add(sub, part.name);
    }
  };
  for (const part of parts) {
    add(part, null);
  }

  return `parts=${entries.join(',')}`;
}

/** `specifier` with the `parts` parameter of `parts` after its query. */
export function withPartsParameter(
  specifier: string,
  parts: readonly PartSource[],
): string {
  return `${specifier}${specifier.includes('?') ? '&' : '?'}${partsParameter(parts)}`;
}

type MutablePart = { name: string; path: string; parts: MutablePart[] };

/**
 * The parts that a module id's `parts` parameter states, or `null` when the id
 * has none. A part with several entries is one object, in each parent's list.
 */
export function parsePartsParameter(id: string): readonly PartSource[] | null {
  const value = PARTS_PARAMETER.exec(id)?.[1];
  if (value === undefined) {
    return null;
  }
  const roots: MutablePart[] = [];
  const byName = new Map<string, MutablePart>();
  for (const entry of value.split(',')) {
    const at = entry.indexOf('@');
    const [first = '', second] = entry.slice(0, at).split('/');
    const name = second ?? first;
    const parent = second === undefined ? undefined : first;
    let part = byName.get(name);
    if (!part) {
      part = { name, path: decodeURIComponent(entry.slice(at + 1)), parts: [] };
      byName.set(name, part);
    }
    (parent === undefined ? roots : byName.get(parent)!.parts).push(part);
  }

  return roots;
}
