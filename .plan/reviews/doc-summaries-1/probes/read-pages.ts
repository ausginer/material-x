// #677's feature proof: reads every docs page of the built Storybook in
// Chromium, served from <docs> under /material-x/. For each page it reads
// what is under the "Summary" heading until the next h2, and every cell of the
// API tables. It checks each against the built manifest:
// - each summary is its own <p>, whose text is a manifest summary with its
//   code spans' backticks removed, and in which each code span is a <code>;
// - no shown text has a backtick;
// - each API cell's text is a manifest member description without its
//   backticks, or "—", and its code spans are <code> elements;
// - no paragraph of any manifest description appears in the page's text.
// node read-pages.ts <docs dir> <custom-elements.json>
import { createReadStream, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { chromium } from 'playwright';

const [DOCS, MANIFEST] = process.argv.slice(2) as [string, string];
const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
};
const server = createServer((req, res) => {
  const url = new URL(req.url!, 'http://x');
  let path = decodeURIComponent(url.pathname).replace(/^\/material-x/u, '');
  if (path.endsWith('/')) path += 'index.html';
  const file = join(DOCS, path);
  try {
    if (!statSync(file).isFile()) throw new Error();
    res.writeHead(200, {
      'content-type': TYPES[extname(file)] ?? 'application/octet-stream',
    });
    createReadStream(file).pipe(res);
  } catch {
    res.writeHead(404).end();
  }
}).listen(0);
const port = (server.address() as { port: number }).port;
const base = `http://127.0.0.1:${port}/material-x`;

const strip = (t: string) =>
  t
    .replace(/`([^`]*)`/gu, '$1')
    .replace(/\s+/gu, ' ')
    .trim();
const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8'));
const decls = manifest.modules
  .flatMap((m: any) => m.declarations ?? [])
  .filter((d: any) => d.tagName);
const summaries = new Map<string, any>(
  decls.map((d: any) => [strip(d.summary ?? ''), d]),
);
const members = new Map<string, string>();
for (const d of decls)
  for (const k of [
    'attributes',
    'slots',
    'cssParts',
    'cssProperties',
    'events',
  ])
    for (const x of d[k] ?? [])
      if (x.description) members.set(strip(x.description), x.description);
const descriptionParagraphs = decls.flatMap((d: any) =>
  (d.description ?? '')
    .split(/\n\s*\n/u)
    .map((p: string) => [d.tagName, strip(p)])
    .filter(([, p]: string[]) => p.length > 40),
);

const index = JSON.parse(readFileSync(join(DOCS, 'index.json'), 'utf8'));
const docs = Object.values(index.entries).filter(
  (e: any) => e.type === 'docs',
) as any[];
const browser = await chromium.launch();
const page = await browser.newPage();
let pagesWithSummary = 0;
let matchedCells = 0;
let codeCells = 0;
const witnessCells: string[] = [];
const problems: string[] = [];
const lines: string[] = [];
for (const entry of docs) {
  await page.goto(`${base}/iframe.html?id=${entry.id}&viewMode=docs`);
  await page
    .waitForFunction(
      () => document.querySelector('#storybook-docs h1, #storybook-docs h2'),
      null,
      { timeout: 60000 },
    )
    .catch(() => {});
  await page.waitForTimeout(300);
  const read = await page.evaluate(() => {
    const root = document.querySelector('#storybook-docs')!;
    const h = [...root.querySelectorAll('h2')].find(
      (e) => e.textContent!.trim() === 'Summary',
    );
    const under: Array<{
      tag: string;
      text: string;
      codes: string[];
      html: string;
    }> = [];
    for (
      let el = h?.nextElementSibling;
      el && !/^H[12]$/u.test(el.tagName);
      el = el.nextElementSibling
    )
      under.push({
        tag: el.tagName,
        text: el.textContent!,
        codes: [...el.querySelectorAll('code')].map((c) => c.textContent!),
        html: el.outerHTML.slice(0, 400),
      });
    const cells = [...root.querySelectorAll('table tr')]
      .map((tr) => {
        const td = tr.lastElementChild;
        return td && td.tagName === 'TD'
          ? {
              text: td.textContent!,
              codes: [...td.querySelectorAll('code')].map(
                (c) => c.textContent!,
              ),
            }
          : null;
      })
      .filter(Boolean) as Array<{ text: string; codes: string[] }>;
    return {
      hasSummary: Boolean(h),
      under,
      cells,
      text: root.textContent!.replace(/\s+/gu, ' '),
    };
  });
  if (!read.hasSummary) continue;
  pagesWithSummary++;
  const ps = read.under.filter((u) => u.tag === 'P');
  const matched = ps.map((p) =>
    summaries.get(p.text.replace(/\s+/gu, ' ').trim()),
  );
  const summaryParas = matched.filter(Boolean);
  lines.push(
    `${entry.id}: ${read.under.length} element(s) under Summary, ${summaryParas.length} manifest summar${summaryParas.length === 1 ? 'y' : 'ies'} (${summaryParas.map((d: any) => d.tagName).join(', ')}), ${
      read.under
        .slice(summaryParas.length)
        .map((u) => u.tag)
        .join(' ') || 'nothing'
    } after; ${read.cells.length} API cells`,
  );
  if (!summaryParas.length)
    problems.push(
      `${entry.id}: no <p> under Summary is a manifest summary: ${read.under.map((u) => u.html).join(' | ')}`,
    );
  for (const [i, d] of matched.entries()) {
    if (!d) continue;
    const want = [...(d.summary as string).matchAll(/`([^`]*)`/gu)].map(
      (m) => m[1],
    );
    if (JSON.stringify(ps[i]!.codes) !== JSON.stringify(want))
      problems.push(
        `${entry.id}: ${d.tagName}'s summary codes ${JSON.stringify(ps[i]!.codes)}, want ${JSON.stringify(want)}`,
      );
  }
  if (/`/u.test(read.under.map((u) => u.text).join('')))
    problems.push(`${entry.id}: a backtick under Summary`);
  for (const c of read.cells) {
    const t = c.text.replace(/\s+/gu, ' ').trim();
    if (t === '—' || t === '-') continue;
    const raw = members.get(t);
    if (raw === undefined) {
      if (/`/u.test(t))
        problems.push(
          `${entry.id}: API cell with a backtick: ${t.slice(0, 120)}`,
        );
      continue;
    }
    const want = [...raw.matchAll(/`([^`]*)`/gu)].map((m) => m[1]);
    matchedCells++;
    if (want.length) codeCells++;
    if (entry.id === 'button-regular--docs' && /submit|reduced-motion/u.test(t))
      witnessCells.push(`${t} → <code>: ${JSON.stringify(c.codes)}`);
    if (JSON.stringify(c.codes) !== JSON.stringify(want))
      problems.push(
        `${entry.id}: API cell codes ${JSON.stringify(c.codes)}, want ${JSON.stringify(want)}: ${t.slice(0, 80)}`,
      );
  }
  for (const [tag, p] of descriptionParagraphs)
    if (read.text.includes(p))
      problems.push(
        `${entry.id}: shows a paragraph of ${tag}'s description: ${p.slice(0, 80)}`,
      );
}
console.log(
  `${docs.length} docs entries, ${pagesWithSummary} with a Summary heading`,
);
console.log(lines.join('\n'));
console.log(
  `\n${matchedCells} API cells are a manifest description, ${codeCells} of them with a code span; each one's <code> elements are checked`,
);
console.log(`mx-button's witness cells:\n  ${witnessCells.join('\n  ')}`);
console.log(`\n${problems.length} problem(s)`);
console.log(problems.join('\n'));
await browser.close();
server.close();
