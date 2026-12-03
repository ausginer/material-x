// Does one content file's network failure, or a non-JSON answer, end the freshness check, and so the tokens.yml check job?
const root = process.argv[2]!;
const { stalePages } = await import(`${root}/.scripts/m3-spec/fresh.ts`);
const { readManifest } = await import(`${root}/.scripts/m3-spec/copy.ts`);
const manifest = await readManifest(new URL(`file://${root}/m3-spec/`));
const body = (p: any) =>
  JSON.stringify({
    updatedTimestamp: p.updatedTimestamp,
    sections: [
      {
        contentBlocks: [
          { contentChunks: [{ updatedTimestamp: p.latestChunkTimestamp }] },
        ],
      },
    ],
  });
const byFile = new Map(manifest.pages.map((p: any) => [p.contentFile, p]));
for (const [label, failing] of [
  [
    'network error',
    async () => {
      throw new TypeError('fetch failed');
    },
  ],
  ['HTML answer', async () => new Response('<!doctype html>', { status: 200 })],
] as const) {
  try {
    const stale = await stalePages(manifest, 'R', async (url: string) =>
      url.endsWith(manifest.pages[0].contentFile)
        ? failing()
        : new Response(body(byFile.get(url.split('/').at(-1)))),
    );
    console.log(
      label,
      '→ listed:',
      stale.map((s: any) => `${s.address} (${s.why})`),
    );
  } catch (error) {
    console.log(label, '→ throws:', String(error));
  }
}
