// How often does the carousel's prototype P3 force style when its layout changes, when its items
// change, and at a press and its release? As it is, and with the springs started together, the
// tab stop not chosen again at a change of the layout, and the animations taken from the springs.
// Playwright serves the changed modules, and no file changes.
// node carousel-styles.mjs <chromium|firefox|webkit> <the origin of the Storybook of proto/carousel-1>
// Chromium: the forced styles, from its trace. All three: the drawn boxes, one variant against the other.
import { createRequire } from 'node:module';
import { must, together } from './springs-together.mjs';

// With as-is after them, only the forced styles of the source as it is served.
const [engine, origin, mode] = process.argv.slice(2);
const playwright = createRequire(
  '/workspaces/material-x/packages/material-x/package.json',
)('playwright');
const wrap = (s, from) => must(s, from, 'startTogether(() => {' + from + '});');
const importTogether = (s) => {
  const t = s.replace(
    /import \{ Spring \} from/,
    'import { Spring, startTogether } from',
  );
  if (t === s) throw new Error('no import');
  return t;
};
const patches = {
  '/core/utils/spring.js': (s) =>
    together(must(s, 'fill: "forwards"', 'fill: "both"')),
  '/animations/press/press.ts': (s) =>
    importTogether(
      wrap(
        wrap(s, 'spring.to(1);\n\t\t\tonChange?.(true);'),
        'spring.to(0);\n\t\t\tonChange?.(false);',
      ),
    ),
  '/hooks/useRearrangement.ts': (s) => {
    const from = s.indexOf('const springs = slot.getAnimations();');
    const until = s.indexOf("// A replaced spring's");
    if (from < 0 || until < 0) throw new Error('no springs');
    const t =
      s.slice(0, from) +
      'const springs = [distance.animation, speed.animation];\n' +
      s.slice(until);
    return importTogether(
      wrap(
        t,
        'distance.set(1);\n\t\tdistance.to(0);\n\t\tspeed.set(0);\n\t\tspeed.to(0, 1);',
      ),
    );
  },
  '/carousel/carousel.ts': (s) => {
    const at = s.indexOf('useAttributes(this, {');
    let tail = s.slice(at);
    tail = must(
      tail,
      '\t\t\t\tupdate();\n',
      '\t\t\t\tarrangement.update(getItems());\n',
    );
    tail = must(
      tail,
      'largemaxwidth: update',
      'largemaxwidth: () => arrangement.update(getItems())',
    );
    return s.slice(0, at) + tail;
  },
};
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
if (engine === 'chromium') {
  const cdp = await browser.newBrowserCDPSession();
  const traced = async (body) => {
    const events = [];
    const take = ({ value }) => events.push(...value);
    cdp.on('Tracing.dataCollected', take);
    await cdp.send('Tracing.start', {
      transferMode: 'ReportEvents',
      categories:
        'devtools.timeline,disabled-by-default-devtools.timeline.stackTrace,disabled-by-default-devtools.timeline,blink.user_timing',
    });
    await body();
    const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r));
    await cdp.send('Tracing.end');
    await done;
    cdp.off('Tracing.dataCollected', take);
    return events;
  };
  // The style updates that aren't a layout's own, for the container queries, and the last
  // function that asked for each.
  const forced = (events, pid, from, until) => {
    const inside = events.filter(
      (e) =>
        e.pid === pid && e.ph === 'X' && e.ts >= from && e.ts + e.dur <= until,
    );
    const layouts = inside.filter((e) => e.name === 'Layout');
    const styles = inside.filter(
      (e) =>
        e.name === 'UpdateLayoutTree' &&
        !layouts.some((l) => e.ts >= l.ts && e.ts + e.dur <= l.ts + l.dur),
    );
    const ms =
      [...styles, ...layouts].reduce((sum, e) => sum + e.dur, 0) / 1000;
    const by = styles.map(
      (e) =>
        (e.args.beginData?.stackTrace ?? [])
          .slice(0, 2)
          .map((f) => f.functionName || f.url.split('/').at(-1).split('?')[0])
          .join(' < ') +
        ' (' +
        e.args.elementCount +
        ')',
    );
    return (
      styles.length +
      ' forced styles, ' +
      layouts.length +
      ' layouts, ' +
      ms.toFixed(1) +
      'ms: ' +
      by.join('; ')
    );
  };
  for (const isPatched of mode === 'as-is' ? [false] : [false, true]) {
    console.log(isPatched ? '-- started together' : '-- as it is');
    const page = await open('changing-layout', isPatched);
    for (const [label, code] of changes) {
      const events = await traced(async () => {
        await page.evaluate((code) => {
          const c = document.querySelector('mx-carousel');
          c.getBoundingClientRect();
          performance.mark('from');
          new Function('c', code)(c);
          performance.mark('until');
        }, code);
        await page.waitForTimeout(100);
      });
      const mark = (n) =>
        events.find((e) => e.name === n && e.cat.includes('user_timing'));
      console.log(
        '  ' +
          label +
          ': ' +
          forced(events, mark('from').pid, mark('from').ts, mark('until').ts),
      );
      await page.waitForTimeout(700);
    }
    // The items' changes run in a slotchange, a microtask of the change.
    for (const [label, code] of [
      ['the first item removed', 'c.firstElementChild.remove()'],
      ['an item put first', 'c.prepend(c.lastElementChild)'],
      ['the second item hidden', 'c.children[1].hidden = true'],
    ]) {
      const events = await traced(async () => {
        await page.evaluate(async (code) => {
          const c = document.querySelector('mx-carousel');
          c.getBoundingClientRect();
          performance.mark('from');
          new Function('c', code)(c);
          for (let i = 0; i < 20; i++) await null;
          performance.mark('until');
        }, code);
        await page.waitForTimeout(100);
      });
      const mark = (n) =>
        events.find((e) => e.name === n && e.cat.includes('user_timing'));
      console.log(
        '  ' +
          label +
          ': ' +
          forced(events, mark('from').pid, mark('from').ts, mark('until').ts),
      );
      await page.waitForTimeout(700);
    }
    await page.close();
    const pressed = await open('pressed-item', isPatched);
    await press(pressed);
    for (const [label, types, act] of [
      ['press', ['pointerdown', 'mousedown'], () => pressed.mouse.down()],
      ['release', ['pointerup', 'mouseup', 'click'], () => pressed.mouse.up()],
    ]) {
      const events = await traced(async () => {
        await act();
        await pressed.waitForTimeout(600);
      });
      for (const e of events.filter(
        (e) => e.name === 'EventDispatch' && types.includes(e.args.data.type),
      ))
        console.log(
          '  ' +
            label +
            ', ' +
            e.args.data.type +
            ': ' +
            forced(events, e.pid, e.ts, e.ts + e.dur),
        );
    }
    await pressed.close();
  }
}
if (mode === 'as-is') {
  await browser.close();
  process.exit();
}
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
const [one, all] = [await boxes(false), await boxes(true)];
for (const key of ['layout', 'press']) {
  const gap = Math.max(
    ...one[key].map((r, i) =>
      Math.max(...r.map((x, j) => Math.abs(x - all[key][i][j]))),
    ),
  );
  const moved = Math.max(
    ...one[key]
      .slice(1)
      .map((r, i) =>
        Math.max(...r.map((x, j) => Math.abs(x - one[key][i][j]))),
      ),
  );
  console.log(
    'boxes, ' +
      key +
      ': ' +
      one[key].length +
      ' states, greatest difference ' +
      gap.toFixed(3) +
      'px, greatest change from one state to the next ' +
      moved.toFixed(1) +
      'px',
  );
}
await browser.close();
