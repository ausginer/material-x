/*
 * The seed picker's sizes (repo:RD-170 property 4, site-picker-plan.md
 * §Measurement), gzipped at level 9. Run from packages/site, with the base's
 * build and the head's:
 * node ../../.plan/site-picker-1/checks/measure.ts <base dist> <head dist>
 * It serves the head's build, opens /components/ in Chromium, and reads which
 * files the palette icon's first press requests.
 */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { chromium } from 'playwright';
import { serveSite } from '../../../packages/site/tests/support/serve.ts';

const [base, head] = process.argv.slice(2) as [string, string];

function gzipped(text: string | Buffer): number {
  return gzipSync(text, { level: 9 }).length;
}

function inlineHeadScript(html: string): string {
  return html.match(/<head>[\s\S]*?<script>([\s\S]*?)<\/script>/u)![1]!;
}

async function sizes(path: string) {
  const [before, after] = await Promise.all([
    readFile(join(base, path), 'utf8'),
    readFile(join(head, path), 'utf8'),
  ]);

  return { before, after };
}

const rows: string[] = [];
const row = (name: string, raw: number, gz: number) => {
  rows.push(
    `${name.padEnd(56)} ${String(raw).padStart(7)} B  ${String(gz).padStart(6)} B gz`,
  );
};

for (const page of ['components/index.html', 'index.html']) {
  // oxlint-disable-next-line no-await-in-loop
  const { before, after } = await sizes(page);
  row(`${page}, before`, Buffer.byteLength(before), gzipped(before));
  row(`${page}, after`, Buffer.byteLength(after), gzipped(after));

  if (page === 'components/index.html') {
    const [scriptBefore, scriptAfter] = [before, after].map(inlineHeadScript);
    row(
      'head inline script, before',
      Buffer.byteLength(scriptBefore!),
      gzipped(scriptBefore!),
    );
    row(
      'head inline script, after',
      Buffer.byteLength(scriptAfter!),
      gzipped(scriptAfter!),
    );
  }
}

const server = await serveSite(head);
const browser = await chromium.launch({ channel: 'chromium' });

try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
  });
  await page.goto(`${server.url}components/`);
  await page.waitForLoadState('networkidle');
  const loaded = server.requests.length;
  await page.locator('mx-icon-button.palette').click();
  await page.waitForFunction(() =>
    document.querySelector('#picker')!.matches(':popover-open'),
  );
  await page.waitForLoadState('networkidle');
  const firstPress = server.requests.slice(loaded);
  let total = 0;
  let totalGz = 0;

  rows.push('', 'Requested by the first press:');

  for (const path of firstPress) {
    // oxlint-disable-next-line no-await-in-loop
    const body = await readFile(join(head, path));
    total += body.length;
    totalGz += gzipped(body);
    row(`  ${path}`, body.length, gzipped(body));
  }

  row('  total', total, totalGz);
} finally {
  await browser.close();
  await server.close();
}

console.log(rows.join('\n'));
