// oxlint-disable no-console
/**
 * Lists the copy's pages whose content changed at the site's current release
 * (`RD-94` property 7), with the pull command for each. It reads each content
 * file that the manifest names, in memory and without a browser, and compares
 * its timestamps with the manifest's. It writes nothing but, with
 * `GITHUB_OUTPUT` set, its `pages` output.
 *
 *   node .scripts/m3-spec/fresh.ts
 *
 * It doesn't find a page that the site adds: a pull of a section does.
 */
import { appendFile } from 'node:fs/promises';
// A relative path, because `tokens.yml`'s check job runs this script without
// an install.
// eslint-disable-next-line import-x/no-relative-packages
import { readCurrentRelease } from '../../packages/tproc/scripts/site.ts';
import { readManifest, type CopyManifest } from './copy.ts';
import { SITE } from './links.ts';

export type StalePage = Readonly<{ address: string; why: string }>;

type Timestamps = Readonly<{
  updatedTimestamp?: string;
  sections?: ReadonlyArray<{
    contentBlocks?: ReadonlyArray<{
      contentChunks?: ReadonlyArray<{ updatedTimestamp?: string }>;
    }>;
  }>;
}>;

function latestChunk(content: Timestamps): string {
  let latest = '';
  for (const section of content.sections ?? []) {
    for (const block of section.contentBlocks ?? []) {
      for (const chunk of block.contentChunks ?? []) {
        if ((chunk.updatedTimestamp ?? '') > latest) {
          latest = chunk.updatedTimestamp!;
        }
      }
    }
  }
  return latest;
}

/** The manifest's pages whose content file at `release` differs from it. */
export async function stalePages(
  manifest: CopyManifest,
  release: string,
  fetchContent: (url: string) => Promise<Response> = fetch,
): Promise<StalePage[]> {
  const checked = await Promise.all(
    manifest.pages.map(async (page): Promise<StalePage | undefined> => {
      const url = `${SITE}_dsm/content/m3/${release}/${page.contentFile}`;
      const response = await fetchContent(url);
      if (!response.ok) {
        return {
          address: page.address,
          why: `${url} answers ${response.status}`,
        };
      }
      const content = (await response.json()) as Timestamps;
      if (content.updatedTimestamp !== page.updatedTimestamp) {
        return { address: page.address, why: 'the page changed' };
      }
      if (latestChunk(content) !== page.latestChunkTimestamp) {
        return { address: page.address, why: 'a chunk changed' };
      }
      return undefined;
    }),
  );
  return checked.filter((page) => page != null);
}

if (import.meta.main) {
  const release = await readCurrentRelease();
  const stale = await stalePages(await readManifest(), release);
  console.log(`site: release ${release}`);
  if (stale.length === 0) {
    console.log('No page of the copy changed.');
  }
  for (const page of stale) {
    console.log(
      `${page.address}: ${page.why} — just m3-spec-pull ${page.address}`,
    );
  }
  if (process.env['GITHUB_OUTPUT']) {
    await appendFile(
      process.env['GITHUB_OUTPUT'],
      `pages=${stale.map((page) => page.address).join(' ')}\n`,
      'utf8',
    );
  }
}
