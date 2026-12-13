/**
 * The text of `/llms.txt`, as the llms.txt proposal lays it out
 * (`repo:RD-162` property 9): the site's name, a summary that names Google's
 * content and its licence, and a section for each group of the spec copy that
 * lists each page's Markdown by its absolute address. S2 writes the spec's
 * sections; a later unit may add its own. The _For agents_ card shows its
 * start.
 */
import { absoluteURL } from './addresses.ts';
import {
  GROUP_TITLES,
  GROUPS,
  LICENSE_URL,
  markdownPath,
  readSpecCopy,
} from './copy.ts';

export async function llmsText(site: URL | undefined): Promise<string> {
  const { pages } = await readSpecCopy();
  const sections = GROUPS.map((group) => {
    const items = pages
      .filter((page) => page.group === group)
      .map(
        ({ address, title }) =>
          `- [${title}](${absoluteURL(site, markdownPath(address))})`,
      );

    return `## ${GROUP_TITLES[group]}\n\n${items.join('\n')}\n`;
  });

  return [
    '# Material X\n',
    `> Material X is a library of Material 3 web components. Its site holds Material Design 3's guidance pages as Markdown, one file per page: Material Design 3 content by Google LLC, under CC BY 4.0 (${LICENSE_URL}), modified. Each page names its official addresses, which win wherever the copy differs.\n`,
    ...sections,
  ].join('\n');
}
