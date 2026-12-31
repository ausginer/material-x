// The boxes that carousel-styles.mjs compares, of the source as it is served, written to a
// file, so that two versions of the source can be compared:
// node drawn-boxes.mjs <chromium|firefox|webkit> <origin> <output.json>
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
// With as-is after them, only the forced styles of the source as it is served.
const [engine, origin, mode] = process.argv.slice(2);
const playwright = createRequire(
  '/workspaces/material-x/packages/material-x/package.json',
)('playwright');
const patches = {};
const browser = await playwright[engine].launch();
console.log('== ' + engine + ' ' + browser.version() + ', headless');
const open = async (story, isPatched) => {
  const page = await browser.newPage({
    viewport: { width: 1000, height: 800 },
  });
  page.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
  const served = new Set();
  if (isPatched)
    for (const [path, patch] of Object.entries(patches))
      await page.route(
        (url) => url.pathname.endsWith(path),
        async (route) => {
          const response = await route.fetch();
          let body;
          try {
            body = patch(await response.text());
          } catch (e) {
            console.log('PATCH', path, e.message);
            throw e;
          }
          served.add(path);
          await route.fulfill({ response, body });
        },
      );
  await page.goto(
    origin +
      '/iframe.html?id=carousel-prototype-p3--' +
      story +
      '&viewMode=story',
  );
  await page.waitForSelector('mx-carousel');
  await page.waitForTimeout(2500);
  if (isPatched && served.size !== 4) console.log('served', [...served]);
  return page;
};
// The changes, each made in one task by a script.
const changes = [
  ['layout to hero', "c.layout = 'hero'"],
  ['layout to center-aligned-hero', "c.layout = 'center-aligned-hero'"],
  ['layout to multi-browse', "c.layout = 'multi-browse'"],
  ['largemaxwidth to 120', 'c.largemaxwidth = 120'],
  ['largemaxwidth removed', 'c.largemaxwidth = null'],
  ['layout to uncontained', "c.layout = 'uncontained'"],
  ['layout back to multi-browse', "c.layout = 'multi-browse'"],
];
const press = async (page) => {
  const item = page
    .locator(
      'mx-carousel mx-carousel-button-item, mx-carousel mx-carousel-link-item',
    )
    .nth(1);
  const box = await item.evaluate((e) => {
    const r = e.shadowRoot
      .querySelector('.host, .place')
      .getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  });
  await page.mouse.move(box.x, box.y);
  await page.waitForTimeout(400);
};
// The drawn boxes at set times of the springs, also when a change interrupts one.
const boxes = async (isPatched) => {
  const out = {};
  const page = await open('changing-layout', isPatched);
  out.layout = await page.evaluate(
    async (codes) => {
      const c = document.querySelector('mx-carousel');
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const read = () =>
        [...c.children].slice(0, 6).flatMap((i) => {
          const r = i.shadowRoot.querySelector('.host').getBoundingClientRect();
          return [r.left, r.width];
        });
      const out = [read()];
      for (const code of codes) {
        new Function('c', code)(c);
        // A change of the items starts the springs in a microtask after it.
        for (let i = 0; i < 20; i++) await null;
        for (const ms of [0, 60, 160]) {
          for (const a of c.shadowRoot.querySelector('slot').getAnimations()) {
            a.pause();
            a.currentTime = ms;
          }
          await wait(80);
          out.push(read());
        }
      }
      for (const a of c.shadowRoot.querySelector('slot').getAnimations())
        a.finish();
      await wait(200);
      out.push(read());
      return out;
    },
    [
      ...changes.slice(0, 5).map(([, code]) => code),
      'c.firstElementChild.remove()',
      'c.children[1].hidden = true',
    ],
  );
  await page.close();
  const pressed = await open('pressed-item', isPatched);
  await press(pressed);
  const at = (ms) =>
    pressed.evaluate(async (ms) => {
      const items = [...document.querySelector('mx-carousel').children].slice(
        0,
        5,
      );
      for (const i of items)
        for (const a of i.getAnimations())
          if (!(a instanceof CSSTransition)) {
            a.pause();
            a.currentTime = ms;
          }
      await new Promise((r) => setTimeout(r, 80));
      return items.flatMap((i) => {
        const r = i.shadowRoot.querySelector('.host').getBoundingClientRect();
        return [r.left, r.width];
      });
    }, ms);
  out.press = [];
  await pressed.mouse.down();
  for (const ms of [0, 40, 90]) out.press.push(await at(ms));
  await pressed.mouse.up();
  for (const ms of [0, 40, 90, 2000]) out.press.push(await at(ms));
  await pressed.close();
  return out;
};
writeFileSync(mode, JSON.stringify(await boxes(false)));
await browser.close();
