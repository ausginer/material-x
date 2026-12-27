/**
 * The kinds of code that have a color of their own (`repo:RD-245` property 7).
 * The build gives a kind to each part of an example, the playground's script to
 * each part of a start tag that it writes, and `code.styles.css` draws both.
 */
export type SyntaxKind =
  | 'keyword'
  | 'name'
  | 'attribute'
  | 'string'
  | 'constant'
  | 'comment';

/** The class of a `<span>` that holds a part of `kind`. */
export function syntaxClass(kind: SyntaxKind): string {
  return `syntax-${kind}`;
}
