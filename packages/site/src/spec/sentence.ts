/**
 * The text that describes a page of the spec copy (`repo:RD-240` property 2),
 * read from the copy's Markdown as plain text.
 */
import { markdownToMdast, type MdastNode } from 'satteri';
import { readMark } from './marks.ts';

/** The start of the paragraph that names Google and the license. */
const NOTICE = 'Material Design 3 content by Google';
/** The paragraph above the list of the parts that the copy leaves out. */
const LEFT_OUT = 'Left out of this copy:';

function parse(markdown: string): readonly MdastNode[] {
  return markdownToMdast(markdown, { features: { smartPunctuation: false } })
    .children;
}

/** The node's text, without its marks. HTML, a break and an image are a space. */
function textOf(node: MdastNode): string {
  if (node.type === 'text' || node.type === 'inlineCode') {
    return node.value;
  }

  return 'children' in node ? node.children.map(textOf).join('') : ' ';
}

/** A paragraph's text, or `null` for any other block and for an image. */
function paragraphText(block: MdastNode | undefined): string | null {
  return block?.type === 'paragraph' && block.children[0]?.type !== 'image'
    ? textOf(block).replaceAll(/\s+/gu, ' ').trim()
    : null;
}

/** The text of the paragraph that `markdown` starts with, or `null`. */
export function readParagraph(markdown: string): string | null {
  return paragraphText(parse(markdown)[0]);
}

/**
 * The text of the paragraph that a page of the copy opens with, after the
 * copy's notice and before the page's first section, or `null`.
 */
export function readOpening(page: string): string | null {
  // The opening paragraph can be in a cell of a row.
  const blocks = parse(page.split(/^##/mu, 1)[0]!).filter(
    (block) => block.type !== 'html' || readMark(block.value) === null,
  );
  const notice = blocks.findIndex((block) =>
    paragraphText(block)?.startsWith(NOTICE),
  );
  const rest = blocks.slice(notice + 1);

  return paragraphText(paragraphText(rest[0]) === LEFT_OUT ? rest[2] : rest[0]);
}
