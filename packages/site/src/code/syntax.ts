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

/**
 * The pieces of a playground's code that a narrow window draws on lines of their
 * own (`repo:RD-255` property 1): an element's start tag, in it each attribute
 * with the space before it, what the element holds, each text, and the end tag.
 * `components.styles.css` lays them out.
 */
export type PieceKind = 'tag' | 'attribute' | 'content' | 'text' | 'end-tag';

/** The class of a `<span>` that holds a piece of `kind`. */
export function pieceClass(kind: PieceKind): string {
  return `playground-${kind}`;
}
