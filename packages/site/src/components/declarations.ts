/**
 * What material-x's custom elements manifest declares of each element that a
 * component page draws (`repo:RD-172` properties 6 and 7): its module, and
 * its attributes with their types as text.
 */
import { readFile } from 'node:fs/promises';
import { MANIFEST_FILE } from './status.ts';

export type DeclaredAttribute = Readonly<{ name: string; type: string }>;

export type Declaration = Readonly<{
  /** The module's path in material-x, such as `src/button/button.ts`. */
  path: string;
  attributes: readonly DeclaredAttribute[];
  /** The names of its public methods. */
  methods: readonly string[];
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
          members?: ReadonlyArray<
            Readonly<{ kind: string; name: string; privacy?: string }>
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
      declarations.flatMap(({ tagName, attributes = [], members = [] }) =>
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
                  methods: members
                    .filter(
                      ({ kind, privacy }) => kind === 'method' && !privacy,
                    )
                    .map(({ name }) => name),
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

/** One choice of a control: an attribute's value, or `null` for its absence. */
export type Choice = Readonly<{ value: string | null; label: string }>;

/**
 * A control of the playground: a single choice for an attribute whose type is
 * a union of string literals, or a switch for a boolean one.
 */
export type Control = Readonly<{
  attribute: string;
  label: string;
  /** The choices, the absence first, or `null` for a switch. */
  choices: readonly Choice[] | null;
}>;

const UNION = /^"[^"]*"(?:\|"[^"]*")*$/u;

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * The controls of a subject's declaration, less the attributes that
 * `omitted` names. `absences` names an attribute's absence, which is
 * _Default_ otherwise.
 */
export function readControls(
  { attributes }: Declaration,
  omitted: readonly string[] = [],
  absences: Readonly<Record<string, string>> = {},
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

    return [
      {
        attribute: name,
        label: capitalize(name),
        choices: [
          { value: null, label: absences[name] ?? 'Default' },
          ...type.split('|').map((literal) => {
            const value = literal.slice(1, -1);

            return { value, label: capitalize(value) };
          }),
        ],
      },
    ];
  });
}
