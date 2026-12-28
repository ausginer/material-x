/**
 * A start tag as the playground's code writes it after a change, and as a
 * variant's markup holds it (`repo:RD-172` properties 7 and 8): each
 * attribute in order, a boolean one by its name alone.
 */
import type { PieceKind, SyntaxKind } from '../code/syntax.ts';

/** An attribute's name and value, `''` for a boolean one. */
export type Attribute = readonly [name: string, value: string];

/** A part of a start tag, with its kind when it has a color of its own. */
export type StartTagPart = readonly [text: string, kind?: SyntaxKind];

/** Parts of a start tag, with their piece's kind when the build cuts one there. */
export type StartTagPiece = Readonly<{
  kind?: PieceKind;
  parts: readonly StartTagPart[];
}>;

/**
 * The pieces of a start tag that the build cuts the same text into
 * (`repo:RD-255` property 5), each of its parts with the kind that the build's
 * highlighting gives it (`repo:RD-245` property 6).
 */
export function startTagPieces(
  tag: string,
  attributes: readonly Attribute[],
): readonly StartTagPiece[] {
  return [
    { parts: [['<'], [tag, 'name']] },
    ...attributes.map(([name, value]): StartTagPiece => ({
      kind: 'attribute',
      parts: [
        [' '],
        [name, 'attribute'],
        ...(value === ''
          ? []
          : ([
              ['='],
              [
                `"${value.replaceAll('&', '&amp;').replaceAll('"', '&quot;')}"`,
                'string',
              ],
            ] as const)),
      ],
    })),
    { parts: [['>']] },
  ];
}

/** The parts of a start tag's pieces, in order. */
export function startTagParts(
  tag: string,
  attributes: readonly Attribute[],
): readonly StartTagPart[] {
  return startTagPieces(tag, attributes).flatMap(({ parts }) => parts);
}

export function writeStartTag(
  tag: string,
  attributes: readonly Attribute[],
): string {
  return startTagParts(tag, attributes)
    .map(([text]) => text)
    .join('');
}
