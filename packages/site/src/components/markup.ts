/**
 * The entries' markup at build time (`repo:RD-172` properties 7 and 8): the
 * playground's subject, which is the first element of the subject's tag, the
 * markup with an attribute of the subject changed, and the markup cut into the
 * pieces that its code is laid out in.
 */
import { parseFragment, type DefaultTreeAdapterMap } from 'parse5';
import type { PieceKind } from '../code/syntax.ts';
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

/** A piece of the markup, by its offsets, with the pieces inside it. */
export type MarkupPiece = Readonly<{
  kind: PieceKind;
  start: number;
  end: number;
  pieces: readonly MarkupPiece[];
}>;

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

/** The pieces of an element's start tag: each attribute with the space before it. */
function cutAttributes({
  tagName,
  sourceCodeLocation,
}: Element): MarkupPiece[] {
  const { attrs = {}, startOffset } = sourceCodeLocation!;
  // Each attribute's piece starts where the one before it, or the name, ends.
  let end = startOffset + 1 + tagName.length;

  return Object.values(attrs).map((attribute) => {
    const start = end;
    end = attribute.endOffset;
    return { kind: 'attribute', start, end, pieces: [] };
  });
}

/**
 * The pieces of what `node` holds, in order. White space alone between two
 * elements is in no piece. The start tags are in the document order of their
 * elements, which the playground's script finds them by.
 */
function cutContent(node: ParentNode): MarkupPiece[] {
  return node.childNodes.flatMap((child): MarkupPiece[] => {
    const { startOffset, endOffset } = child.sourceCodeLocation!;

    if (!('tagName' in child)) {
      return 'value' in child && child.value.trim() === ''
        ? []
        : [{ kind: 'text', start: startOffset, end: endOffset, pieces: [] }];
    }

    const { startTag, endTag } = child.sourceCodeLocation!;
    const pieces: MarkupPiece[] = [
      {
        kind: 'tag',
        start: startTag!.startOffset,
        end: startTag!.endOffset,
        pieces: cutAttributes(child),
      },
    ];

    if (child.childNodes.length > 0) {
      pieces.push({
        kind: 'content',
        start: startTag!.endOffset,
        end: endTag?.startOffset ?? endOffset,
        pieces: cutContent(child),
      });
    }

    if (endTag) {
      pieces.push({
        kind: 'end-tag',
        start: endTag.startOffset,
        end: endTag.endOffset,
        pieces: [],
      });
    }

    return pieces;
  });
}

/** The pieces of `markup`, in order. */
export function cutMarkup(markup: string): MarkupPiece[] {
  return cutContent(parseFragment(markup, { sourceCodeLocationInfo: true }));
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
