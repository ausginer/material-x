/**
 * A token set's table on a component page (`repo:RD-172` property 10):
 * each token of the set in tproc's store, its value as the store selects it in
 * the rendered context, and its resolved value, as the spec copy's values
 * come from the same store. A colour that a colour role gives is the role's,
 * so the page draws it with the role's custom property, which follows the
 * scheme and the theme.
 */
import { toCSSValue } from '@ydinjs/tproc/processToken.js';
import store from '@ydinjs/tproc/store/index.js';
import theme from '../../material-theme.json' with { type: 'json' };

type StoredValue = Parameters<typeof toCSSValue>[0];
type Token = NonNullable<ReturnType<typeof store.getToken>>;
type Entry = NonNullable<NonNullable<ReturnType<typeof store.select>>['entry']>;
type Tree = Entry['referenceTree'];

/** A token's resolved value: a colour role's, or text. */
export type Resolved =
  | Readonly<{ role: string; property: string }>
  | Readonly<{ text: string }>;

export type TokenRow = Readonly<{
  name: string;
  value: string;
  resolved: Resolved;
}>;

export type TokenTable = Readonly<{
  name: string;
  /** The set's name in the store's tables, such as _Button - Color - Filled_. */
  title: string;
  rows: readonly TokenRow[];
}>;

const COLOR_ROLE = 'md.sys.color.';

/** The roles that the site's theme gives, in its export's names. */
const THEME_ROLES = new Set(Object.keys(theme.schemes.light));

/** A value as the spec copy writes it. */
function formatValue(value: ReturnType<typeof toCSSValue>): string {
  if (value == null) {
    return 'no CSS value';
  }

  if (typeof value === 'object') {
    return Object.entries(value)
      .map(([key, part]) => `${key}: ${formatValue(part)}`)
      .join(', ');
  }

  return String(value);
}

/** The first colour role on the tree's path, such as `md.sys.color.primary`. */
function findRole({ tokenName, childNodes = [] }: Tree): string | undefined {
  return tokenName.startsWith(COLOR_ROLE)
    ? tokenName
    : childNodes.map(findRole).find(Boolean);
}

function resolve(token: Token, entry: Entry | undefined): Resolved {
  const role = entry && findRole(entry.referenceTree);
  // The theme's export names a role in camel case, as `onPrimary`.
  const exported = role
    ?.slice(COLOR_ROLE.length)
    .replaceAll(/-(?<letter>[a-z])/gu, (_, letter: string) =>
      letter.toUpperCase(),
    );

  if (token.tokenValueType === 'COLOR' && role && THEME_ROLES.has(exported!)) {
    return {
      role,
      property: `--${role.replaceAll('.', '-')}`,
    };
  }

  if (entry?.resolvedValue) {
    return {
      text: formatValue(toCSSValue(entry.resolvedValue as StoredValue)),
    };
  }

  if (entry?.resolvedCustomCompositeValue) {
    return {
      text: Object.entries(entry.resolvedCustomCompositeValue.properties)
        .map(
          ([key, { resolvedValue }]) =>
            `${key}: ${formatValue(toCSSValue(resolvedValue as StoredValue))}`,
        )
        .join(', '),
    };
  }

  return { text: 'no value in the rendered context' };
}

function readRow(token: Token): TokenRow {
  const selection = store.select(token);
  const value = selection
    ? formatValue(toCSSValue(selection.value))
    : 'no value in the rendered context';

  return {
    name: token.tokenName,
    value: store.isTokenDeprecated(token) ? `deprecated, ${value}` : value,
    resolved: resolve(token, selection?.entry),
  };
}

/** Whether tproc's store holds a set named `name`. */
export function hasTokenSet(name: string): boolean {
  return store.getSet(name) !== undefined;
}

/** The table of the set named `name`, which the store holds. */
export function readTokenTable(name: string): TokenTable {
  const set = store.getSet(name)!;

  return {
    name,
    title: set.displayName ?? name,
    rows: set.tokens.map(readRow),
  };
}
