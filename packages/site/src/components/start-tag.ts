/**
 * A start tag as the playground's code writes it, which the build and the
 * page's script both write (`repo:RD-172` property 7): each attribute in
 * order, a boolean one by its name alone.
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

/** `attributes` with `name` set to `value`, or removed for `null`. */
export function setAttribute(
  attributes: readonly Attribute[],
  name: string,
  value: string | null,
): Attribute[] {
  const index = attributes.findIndex(([each]) => each === name);

  if (value === null) {
    return attributes.filter((_, at) => at !== index);
  }

  return index < 0
    ? [...attributes, [name, value]]
    : attributes.map((attribute, at) =>
        at === index ? [name, value] : attribute,
      );
}
