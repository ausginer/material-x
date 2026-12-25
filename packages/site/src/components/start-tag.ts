/**
 * A start tag as the playground's code writes it after a change, and as a
 * variant's markup holds it (`repo:RD-172` properties 7 and 8): each
 * attribute in order, a boolean one by its name alone.
 */
import type { SyntaxKind } from '../code/syntax.ts';

/** An attribute's name and value, `''` for a boolean one. */
export type Attribute = readonly [name: string, value: string];

/** A part of a start tag, with its kind when it has a color of its own. */
export type StartTagPart = readonly [text: string, kind?: SyntaxKind];

/**
 * The parts of a start tag, with the kinds that the build's highlighting gives
 * the same text (`repo:RD-245` property 6).
 */
export function startTagParts(
  tag: string,
  attributes: readonly Attribute[],
): readonly StartTagPart[] {
  return [
    ['<'],
    [tag, 'name'],
    ...attributes.flatMap(([name, value]): readonly StartTagPart[] => [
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
    ]),
    ['>'],
  ];
}

export function writeStartTag(
  tag: string,
  attributes: readonly Attribute[],
): string {
  return startTagParts(tag, attributes)
    .map(([text]) => text)
    .join('');
}
