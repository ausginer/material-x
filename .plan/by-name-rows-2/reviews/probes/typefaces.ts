// The font-name that each composite in tproc's store draws, grouped by value, and the
// typeface references' values. Run with `node .plan/by-name-rows-2/reviews/probes/typefaces.ts` from packages/material-x.
const C = new URL('../../../../packages', import.meta.url).href;
const { resolveSet } = await import(`${C}/tproc/src/resolve.ts`);
const { default: store } = await import(`${C}/tproc/src/store/index.ts`);
const byValue = new Map<string, string[]>();
for (const { tokenName } of store.tokens) {
  const r = resolveSet({ [tokenName]: tokenName });
  const v = r[`${tokenName}.font-name`];
  if (v == null) continue;
  const list = byValue.get(String(v)) ?? [];
  list.push(tokenName);
  byValue.set(String(v), list);
}
for (const [v, names] of byValue)
  console.log(`${names.length}\t${v}\te.g. ${names.slice(0, 3).join(', ')}`);
for (const n of ['md.ref.typeface.brand', 'md.ref.typeface.plain'])
  console.log(n, JSON.stringify(resolveSet({ [n]: n })));
