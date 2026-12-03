// Lists a page content JSON's chunks: section, chunk type, module type,
// whether it has HTML, an image or a video, and the HTML's length and
// element names. Run: node .plan/spec-copy-1/probes/chunks.mjs <file.json> [grep]
import { readFileSync } from 'node:fs';
const page = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const re = process.argv[3] && new RegExp(process.argv[3]);
console.log(
  'title:',
  page.title,
  '| slug:',
  page.slug,
  '| updated:',
  page.updatedTimestamp,
);
for (const s of page.sections)
  for (const b of s.contentBlocks)
    for (const c of b.contentChunks) {
      const html = c.htmlValue ?? '';
      const tags = [
        ...new Set([...html.matchAll(/<([a-z0-9-]+)/g)].map((m) => m[1])),
      ].join(',');
      console.log(
        [
          s.name,
          c.contentChunkType,
          c.libraryModuleType ?? '-',
          c.resourceName ?? '-',
          html ? `html:${html.length}[${tags}]` : '-',
          c.imageUrl ? `img ${c.imageWidth}x${c.imageHeight}` : '-',
          c.videoUrl ? 'video' : '-',
          c.altText ? `alt:${c.altText.length}` : '-',
        ].join(' | '),
      );
      if (re && re.test(html))
        console.log('   MATCH:', html.replace(/\s+/g, ' ').slice(0, 600));
    }
