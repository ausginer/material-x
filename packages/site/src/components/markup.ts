/**
 * The entries' markup at build time (`repo:RD-172` properties 7 and 8): the
 * playground's subject, which is the first element of the subject's tag, and
 * the markup with the subject's attributes changed.
 */
import { parseFragment, type DefaultTreeAdapterMap } from 'parse5';
import { setAttribute, writeStartTag, type Attribute } from './start-tag.ts';

type ParentNode = DefaultTreeAdapterMap['parentNode'];
type Element = DefaultTreeAdapterMap['element'];

/** The markup cut at its subject's start tag. */
export type SubjectMarkup = Readonly<{
  before: string;
  tag: string;
  attributes: readonly Attribute[];
  after: string;
}>;

function findElement(node: ParentNode, tag: string): Element | undefined {
  for (const child of node.childNodes) {
    if ('tagName' in child) {
      const found = child.tagName === tag ? child : findElement(child, tag);

      if (found) {
        return found;
      }
    }
  }

  return undefined;
}

/**
 * Cuts `markup` at the start tag of its first `tag` element. Throws when the
 * markup has none.
 */
export function cutAtSubject(markup: string, tag: string): SubjectMarkup {
  const subject = findElement(
    parseFragment(markup, { sourceCodeLocationInfo: true }),
    tag,
  );
  const location = subject?.sourceCodeLocation?.startTag;

  if (!subject || !location) {
    throw new Error(`The playground's markup has no ${tag}`);
  }

  return {
    before: markup.slice(0, location.startOffset),
    tag,
    attributes: subject.attrs.map(({ name, value }) => [name, value]),
    after: markup.slice(location.endOffset),
  };
}

/** The markup with the subject's start tag written from `attributes`. */
export function writeMarkup(
  { before, tag, after }: SubjectMarkup,
  attributes: readonly Attribute[],
): string {
  return `${before}${writeStartTag(tag, attributes)}${after}`;
}

/** The markup with the subject's `name` set to `value`, or removed. */
export function withAttribute(
  subject: SubjectMarkup,
  name: string,
  value: string | null,
): string {
  return writeMarkup(subject, setAttribute(subject.attributes, name, value));
}
