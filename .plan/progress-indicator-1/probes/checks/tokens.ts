import store from '/workspaces/material-x/packages/tproc/src/store/index.ts';
for (const name of [
  'md.comp.progress-indicator',
  'md.comp.progress-indicator.linear',
  'md.comp.progress-indicator.circular',
  'md.comp.linear-progress-indicator',
  'md.comp.circular-progress-indicator',
]) {
  const set = store.getSet(name);
  console.log(
    `\n## ${name} — ${set?.displayName ?? '(no table)'} ${set?.displayName?.startsWith('[Deprecated]') ? 'DEPRECATED' : ''}`,
  );
  for (const t of set?.tokens ?? []) {
    const s = store.select(t);
    const v = s?.entry
      ? JSON.stringify(
          s.entry.resolvedValue ?? s.entry.resolvedCustomCompositeValue,
        )
      : JSON.stringify(s?.value);
    console.log(
      `${store.isTokenDeprecated(t) ? '  (dep) ' : '  '}${t.tokenName} = ${s?.value && 'tokenName' in s.value ? s.value.tokenName + ' → ' : ''}${v}`.slice(
        0,
        220,
      ),
    );
  }
}
