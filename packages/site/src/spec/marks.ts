/**
 * The marks that the spec copy writes around Material's rows (`repo:RD-283`
 * property 1), each an HTML comment that is a Markdown block of its own. The
 * site reads them as data, and draws none.
 */
export type Mark =
  | Readonly<{ kind: 'row' }>
  /** The start of a cell, with its part of the row's width. */
  | Readonly<{ kind: 'cell'; share: number }>
  | Readonly<{ kind: 'row-end' }>;

const CELL = /^<!-- m3-spec:cell \{"share":(?<share>[12])\} -->$/u;

/** A comment of the copy's namespace, other than a token table's. */
const MARK = /^<!--\s*\/?m3-spec:(?!tokens\b)/u;

/**
 * The mark that `html` is, or `null` for any other HTML. A mark in a form that
 * the copy doesn't write fails the build.
 */
export function readMark(html: string): Mark | null {
  if (html === '<!-- m3-spec:row -->') {
    return { kind: 'row' };
  }

  if (html === '<!-- /m3-spec:row -->') {
    return { kind: 'row-end' };
  }

  const share = CELL.exec(html)?.groups?.['share'];

  if (share) {
    return { kind: 'cell', share: Number(share) };
  }

  if (MARK.test(html)) {
    throw new Error(
      `The spec copy has a mark that the site can't read: ${html}`,
    );
  }

  return null;
}
