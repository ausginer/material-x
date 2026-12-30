/**
 * The lines of the spec copy that Home's `/material-x/spec/` band shows
 * (`repo:RD-173` property 7): the start of a page's token section, as its `.md`
 * file writes it.
 */
import { readPageFile, readSpecCopy, type SpecPage } from '../spec/copy.ts';

const ADDRESS = 'components/navigation-rail';

/** The count of lines, which reaches the first rows of the first table. */
const LINES = 14;

export type Excerpt = Readonly<{ page: SpecPage; text: string }>;

/** Throws, naming the page, when the copy has no such page or section. */
export async function readExcerpt(): Promise<Excerpt> {
  const page = (await readSpecCopy()).pages.find(
    ({ address }) => address === ADDRESS,
  );

  if (!page) {
    throw new Error(
      `Home shows the tokens of ${ADDRESS}, which the spec copy doesn't hold`,
    );
  }

  const lines = (await readPageFile(page)).toString('utf8').split('\n');
  const table = lines.indexOf('| Token | Value |');
  const start = lines.findLastIndex(
    (line, index) => index < table && line.startsWith('#'),
  );

  if (start === -1) {
    throw new Error(
      `Home shows the tokens of ${ADDRESS}, which has no token section`,
    );
  }

  return { page, text: lines.slice(start, start + LINES).join('\n') };
}
