// Run with `node .plan/by-name-rows-2/reviews/probes/bridge-store.ts` from packages/material-x.
// For every token in tproc's store: a non-composite name resolves through the
// bridge as the pre-change bridge resolved it (BN-1 property 3), a composite's
// every sub-token resolves as a package's append of the composite gives it
// (property 1), and a name the store lacks throws (property 2).
const C = new URL('../../../../packages', import.meta.url).href;
const { resolveMaterialTokens } = await import(
  `${C}/material-x/tests/support/visual-contracts.node.ts`
);
const { resolveSet } = await import(`${C}/tproc/src/resolve.ts`);
const { t } = await import(`${C}/tproc/src/index.ts`);
const { default: store } = await import(`${C}/tproc/src/store/index.ts`);

const names = [...store.tokens].map(
  (token: { tokenName: string }) => token.tokenName,
);
let plain = 0,
  composites = 0,
  subs = 0,
  oldThrow = 0;
const problems: string[] = [];

async function bridge(tokens: string[]) {
  try {
    return (await resolveMaterialTokens({ tokens })).values;
  } catch (e) {
    return e as Error;
  }
}

for (const name of names) {
  const old = resolveSet({ [name]: name });
  const now = await bridge([name]);
  if (old[name] != null) {
    plain++;
    if (now instanceof Error || now[name] !== old[name])
      problems.push(
        `plain ${name}: old ${old[name]} now ${now instanceof Error ? now.message : now[name]}`,
      );
    continue;
  }
  const subKeys = Object.keys(old).filter((k) => k.startsWith(`${name}.`));
  if (subKeys.length === 0) {
    oldThrow++;
    if (!(now instanceof Error))
      problems.push(`unresolvable ${name} no longer throws`);
    continue;
  }
  composites++;
  if (!(now instanceof Error))
    problems.push(`composite ${name} itself resolves: ${JSON.stringify(now)}`);
  const appended = t
    .set({})
    .append('default', { x: name })
    .build()
    .effective('default')!;
  for (const key of subKeys) {
    subs++;
    const sub = key.slice(name.length + 1);
    const got = await bridge([key]);
    if (got instanceof Error || got[key] !== appended[`x.${sub}`])
      problems.push(
        `sub ${key}: bridge ${got instanceof Error ? got.message : got[key]} append ${appended[`x.${sub}`]}`,
      );
  }
  const bad = await bridge([`${name}.no-such-sub`]);
  if (!(bad instanceof Error)) problems.push(`${name}.no-such-sub resolves`);
}
// All names in one request, as several rows could ask.
const all = await bridge(
  names.filter((n) => resolveSet({ [n]: n })[n] != null),
);
console.log(
  `store tokens ${names.length}; plain ${plain}; composites ${composites} with ${subs} sub-tokens; unresolvable before ${oldThrow}; one request of all plain: ${all instanceof Error ? all.message : 'ok'}`,
);
console.log(problems.length ? problems.join('\n') : 'no problem');
