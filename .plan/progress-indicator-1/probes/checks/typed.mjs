import { createRequire } from 'node:module';
const { chromium } = createRequire('/workspaces/material-x/package.json')(
  'playwright',
);
const b = await chromium.launch();
const p = await b.newPage();
console.log('chromium', b.version());
await p.setContent(`<style>@property --p{syntax:'<number>';inherits:true;initial-value:0}
.c{container-type:inline-size;width:240px}
.d{--p:.5;translate:0 calc(3px * sin(calc(var(--p) * 100cqw / 40px * 1turn + 0.25turn)));width:calc(var(--p) * 100cqw / 1px * 1px);}</style><div class=c><div class=d>x</div></div>`);
console.log(
  await p.evaluate(() => {
    const s = getComputedStyle(document.querySelector('.d'));
    return [s.translate, s.width];
  }),
);
await b.close();
