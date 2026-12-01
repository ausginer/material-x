import { createRequire } from 'node:module';
const { chromium } = createRequire('/workspaces/material-x/package.json')(
  'playwright',
);
const [out, ...states] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1500, height: 900 } });
const errs = [];
p.on('pageerror', (e) => errs.push(e.message));
p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
for (const s of states) {
  await p.goto(
    `http://127.0.0.1:6006/iframe.html?id=prototypes-progress-indicators--overview&args=${s}`,
  );
  await p.waitForSelector('.linear-progress');
  await p.waitForTimeout(1200);
  await p.screenshot({
    path: `${out}/pi-${s.replace(/[^a-z0-9.]+/gi, '_')}.png`,
  });
}
console.log('errors', errs);
await b.close();
