/**
 * What material-x's custom elements manifest declares of each element that a
 * component page draws (`repo:RD-172` properties 6 and 7): its module, and
 * its attributes with their types as text.
 */
import { readFile } from 'node:fs/promises';
import type { ContentEntry } from './content.ts';
import { MANIFEST_FILE } from './status.ts';

export type DeclaredAttribute = Readonly<{ name: string; type: string }>;

export type Declaration = Readonly<{
  /** The module's path in material-x, such as `src/button/button.ts`. */
  path: string;
  attributes: readonly DeclaredAttribute[];
}>;

type Manifest = Readonly<{
  modules: ReadonlyArray<
    Readonly<{
      path: string;
      declarations?: ReadonlyArray<
        Readonly<{
          tagName?: string;
          attributes?: ReadonlyArray<
            Readonly<{ name?: string; type?: Readonly<{ text: string }> }>
          >;
        }>
      >;
    }>
  >;
}>;

/** Each declared element's declaration, by its tag name. */
export async function readDeclarations(
  file: string = MANIFEST_FILE,
): Promise<ReadonlyMap<string, Declaration>> {
  const { modules } = JSON.parse(await readFile(file, 'utf8')) as Manifest;

  return new Map(
    modules.flatMap(({ path, declarations = [] }) =>
      declarations.flatMap(({ tagName, attributes = [] }) =>
        tagName
          ? [
              [
                tagName,
                {
                  path,
                  // An attribute without a name is none that a page can set.
                  attributes: attributes.flatMap(({ name, type }) =>
                    name ? [{ name, type: type?.text ?? '' }] : [],
                  ),
                },
              ] as const,
            ]
          : [],
      ),
    ),
  );
}

/** The entry's path in material-x's package, such as `button/button`. */
export function entryOf({ path }: Declaration): string {
  return path.replace(/^src\//u, '').replace(/\.ts$/u, '');
}

/**
 * One choice of a control: an attribute's value, or `null` for its absence,
 * which the default's keyword also stands for.
 */
export type Choice = Readonly<{ value: string | null; label: string }>;

/**
 * A control of the playground: a single choice for an attribute whose type is
 * a union of string literals, or a switch for a boolean one.
 */
export type Control = Readonly<{
  attribute: string;
  label: string;
  /** The choices, or `null` for a switch. */
  choices: readonly Choice[] | null;
}>;

const UNION = /^"[^"]*"(?:\|"[^"]*")*$/u;

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * The controls of a subject's declaration, less the attributes that the
 * entry's `omitted` names (`repo:RD-195`). A union attribute has one choice
 * for each literal of its type, in the type's order. The choice of the
 * default's keyword that `defaults` names is the attribute's absence. An
 * attribute that `alwaysPresent` names has no choice for its absence, and
 * none for the default's keyword that `defaults` names, which selects the
 * same state. Any other attribute gets a choice for its absence first,
 * labelled as `absences` names it, or _Default_.
 */
export function readControls(
  { attributes }: Pick<Declaration, 'attributes'>,
  {
    omitted = [],
    absences = {},
    defaults = {},
    alwaysPresent = [],
  }: Pick<
    ContentEntry,
    'omitted' | 'absences' | 'defaults' | 'alwaysPresent'
  > = {},
): Control[] {
  return attributes.flatMap(({ name, type }): Control[] => {
    if (omitted.includes(name)) {
      return [];
    }

    if (type === 'boolean') {
      return [{ attribute: name, label: capitalize(name), choices: null }];
    }

    if (!UNION.test(type)) {
      return [];
    }

    const keyword = defaults[name];
    const isPresent = alwaysPresent.includes(name);
    const literals = type.split('|').flatMap((literal): Choice[] => {
      const value = literal.slice(1, -1);

      if (value !== keyword) {
        return [{ value, label: capitalize(value) }];
      }

      return isPresent ? [] : [{ value: null, label: capitalize(value) }];
    });

    return [
      {
        attribute: name,
        label: capitalize(name),
        choices:
          keyword === undefined && !isPresent
            ? [{ value: null, label: absences[name] ?? 'Default' }, ...literals]
            : literals,
      },
    ];
  });
}
