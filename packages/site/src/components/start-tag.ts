/**
 * A start tag as the playground's code writes it after a change, and as a
 * variant's markup holds it (`repo:RD-172` properties 7 and 8): each
 * attribute in order, a boolean one by its name alone.
 */

/** An attribute's name and value, `''` for a boolean one. */
export type Attribute = readonly [name: string, value: string];

export function writeStartTag(
  tag: string,
  attributes: readonly Attribute[],
): string {
  const written = attributes.map(([name, value]) =>
    value === ''
      ? ` ${name}`
      : ` ${name}="${value.replaceAll('&', '&amp;').replaceAll('"', '&quot;')}"`,
  );

  return `<${tag}${written.join('')}>`;
}
