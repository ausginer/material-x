/**
 * The entries' markup at build time (`repo:RD-172` properties 7 and 8): the
 * playground's subject, which is the first element of the subject's tag, the
 * markup with an attribute of the subject changed, and the markup cut at its
 * start tags.
 */
import { parseFragment, type DefaultTreeAdapterMap } from 'parse5';
import { writeStartTag, type Attribute } from './start-tag.ts';

type ParentNode = DefaultTreeAdapterMap['parentNode'];
type Element = DefaultTreeAdapterMap['element'];

/** The markup cut at its subject's start tag. */
export type SubjectMarkup = Readonly<{
  before: string;
  tag: string;
  attributes: readonly Attribute[];
  after: string;
}>;

/** A piece of the markup: an element's start tag, or what is between two. */
export type MarkupPiece = Readonly<{ text: string; isStartTag: boolean }>;

/** The elements under `node`, in document order. */
function elementsOf(node: ParentNode): Element[] {
  return node.childNodes.flatMap((child) =>
    'tagName' in child ? [child, ...elementsOf(child)] : [],
  );
}

function parseElements(markup: string): Element[] {
  return elementsOf(parseFragment(markup, { sourceCodeLocationInfo: true }));
}

/**
 * Cuts `markup` at the start tag of its first `tag` element. Throws when the
 * markup has none.
 */
export function cutAtSubject(markup: string, tag: string): SubjectMarkup {
  const subject = parseElements(markup).find(({ tagName }) => tagName === tag);

  if (!subject) {
    throw new Error(`The playground's markup has no ${tag}`);
  }

  const location = subject.sourceCodeLocation!.startTag!;

  return {
    before: markup.slice(0, location.startOffset),
    tag,
    attributes: subject.attrs.map(({ name, value }) => [name, value]),
    after: markup.slice(location.endOffset),
  };
}

/**
 * The pieces of `markup`, in order. Its start tags are in the document order
 * of their elements.
 */
export function cutAtStartTags(markup: string): MarkupPiece[] {
  const pieces: MarkupPiece[] = [];
  let end = 0;

  for (const { sourceCodeLocation } of parseElements(markup)) {
    const { startOffset, endOffset } = sourceCodeLocation!.startTag!;

    pieces.push(
      { text: markup.slice(end, startOffset), isStartTag: false },
      { text: markup.slice(startOffset, endOffset), isStartTag: true },
    );
    end = endOffset;
  }

  return [...pieces, { text: markup.slice(end), isStartTag: false }];
}

/** The markup with the subject's `name` set to `value`, or removed. */
export function withAttribute(
  { before, tag, attributes, after }: SubjectMarkup,
  name: string,
  value: string | null,
): string {
  const others = attributes.filter(([each]) => each !== name);
  const isSet = others.length < attributes.length;
  let changed: readonly Attribute[] = others;

  if (value !== null) {
    changed = isSet
      ? attributes.map((each) => (each[0] === name ? [name, value] : each))
      : [...attributes, [name, value]];
  }

  return `${before}${writeStartTag(tag, changed)}${after}`;
}
