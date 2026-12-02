// node fetch.mjs <main.js> <outdir>: downloads each content file under components/, styles/, foundations/ (and the bare section slugs).
import { readFileSync, writeFileSync } from 'node:fs';
const js = readFileSync(process.argv[2], 'utf8');
const release = js.match(/carbonVersion:"([^"]+)"/)?.[1];
const routes = [
  ...js.matchAll(
    /\{"slug":"([^"]*)","exportedCarbonFileId":"([^"]*)","carbonPath":"([^"]*)"/g,
  ),
].map(([, slug, id]) => ({ slug, id }));
const scope = [...new Map(routes.map((r) => [r.slug, r])).values()].filter(
  (r) => /^(components|styles|foundations)(\/|$)/.test(r.slug),
);
console.log(release, scope.length);
for (const r of scope) {
  const res = await fetch(
    `https://m3.material.io/_dsm/content/m3/${release}/${r.id}`,
  );
  if (!res.ok) {
    console.log('FAIL', r.slug, res.status);
    continue;
  }
  writeFileSync(
    `${process.argv[3]}/${r.slug.replaceAll('/', '__')}.json`,
    await res.text(),
  );
}
writeFileSync(`${process.argv[3]}/../scope.json`, JSON.stringify(scope));
