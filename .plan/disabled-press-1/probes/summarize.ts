// Groups the PROBE lines of disabled-press.browser.test.ts.txt by mode and case, and
// prints one line per engine, or one for all three when they agree.
//
//   node .plan/disabled-press-1/probes/summarize.ts .plan/disabled-press-1/checks/disabled-press.txt
import { readFileSync } from 'node:fs';
const lines = readFileSync(process.argv[2], 'utf8')
  .trim()
  .split('\n')
  .filter((l) => l.startsWith('PROBE '));
const rows = {};
for (const l of lines) {
  const [eng, mode, name, json] = l.split(' | ').map((s) => s.trim());
  if (name === 'dropped rules') {
    console.log(eng, mode, json);
    continue;
  }
  const r = JSON.parse(json);
  const sum = `hit=${r.hit} wrapper=[${r.seen.join(',')}] own=${r.ownClicks} active=${r.active} focus()=${r.focusCall} hash=${r.hash || '-'} rip=${r.rippleAnims} layer=${r.rest.layer}/${r.hovered.layer}/${r.pressed.layer} radius=${r.rest.radius}/${r.hovered.radius}/${r.pressed.radius} level=${r.rest.level}/${r.hovered.level}/${r.pressed.level} bgchg=${r.rest.bg !== r.hovered.bg || r.rest.bg !== r.pressed.bg}`;
  (rows[`${mode} | ${name}`] ??= {})[eng.replace('PROBE ', '')] = sum;
}
for (const [k, v] of Object.entries(rows)) {
  const vals = Object.values(v);
  console.log(`\n${k}`);
  if (vals.length === 3 && vals.every((x) => x === vals[0]))
    console.log(`  all three: ${vals[0]}`);
  else for (const [e, s] of Object.entries(v)) console.log(`  ${e}: ${s}`);
}
