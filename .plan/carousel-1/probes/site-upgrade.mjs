// How the site's carousels upgrade: node site-upgrade.mjs <dist> [<engine>], over a built site.
// 1. The items' cells and the boxes that they draw, against those before the upgrade, at four
//    moments of the upgrade: after the definitions' microtasks, in the first frame's animation
//    callbacks, after that frame's resize observers, and in the next frame. Then the same with
//    each observer's callback put off to the next frame, which a row on the frame has to find.
// 2. The rows' own comparison of /components/carousel/ with scripts off, every section shown.
// 3. The scroll position of a carousel that the visitor scrolled before the upgrade.
const [dist, engine = 'chromium'] = process.argv.slice(2);
process.env.SITE_ENGINE = engine;

const site = '../../../packages/site/tests/support';
const { serveSite } = await import(`${site}/serve.ts`);
const { launchBrowser } = await import(`${site}/site.ts`);
const { compareWithUpgraded, openState } = await import(`${site}/snapshot.ts`);

const server = await serveSite(dist);
const browser = await launchBrowser();
console.log(`== ${engine} ${browser.version()}`);

const readMoments = (order) => {
  const read = () =>
    [...document.querySelectorAll('mx-carousel-button-item')].map((item) => {
      const cell = item.getBoundingClientRect();
      const box = item.shadowRoot
        .querySelector('button')
        .getBoundingClientRect();
      return { cell: [cell.x, cell.width], drawn: [box.x, box.width] };
    });
  const before = read();
  const differ = (now, key) =>
    now.filter((item, index) =>
      item[key].some(
        (value, side) => Math.abs(value - before[index][key][side]) > 0.5,
      ),
    ).length;
  const moments = {};
  const keep = (name) => {
    const now = read();
    moments[name] =
      `${differ(now, 'cell')} cells, ${differ(now, 'drawn')} drawn`;
  };

  return new Promise((resolve) => {
    window.__release(order);
    requestAnimationFrame(() => {
      keep('callbacks');
      // The newest observer, so its callback is the last of this frame.
      new window.NativeResizeObserver((_, observer) => {
        observer.disconnect();
        keep('observers');
      }).observe(document.documentElement);
      requestAnimationFrame(() => {
        keep('next frame');
        resolve({
          widths: before
            .filter(({ drawn }) => drawn[1] > 0)
            .map(({ drawn }) => Math.round(drawn[1])),
          moments,
        });
      });
    });
    void (async () => {
      for (let turn = 0; turn < 100; turn += 1) await Promise.resolve();
      keep('microtasks');
    })();
  });
};

for (const path of [
  'components/',
  'components/carousel/',
  'components/carousel/#variants',
]) {
  for (const order of ['containers', 'items']) {
    for (const isLate of [false, true]) {
      const page = await openState(browser, 'about:blank', 'held', {
        width: 1280,
        height: 900,
      });
      await page.addInitScript((late) => {
        const Native = ResizeObserver;
        window.NativeResizeObserver = Native;
        if (late) {
          window.ResizeObserver = class extends Native {
            constructor(callback) {
              super((...args) =>
                requestAnimationFrame(() => callback(...args)),
              );
            }
          };
        }
      }, isLate);
      await page.goto(server.url + path);
      await page.waitForFunction(
        () => !document.documentElement.hasAttribute('data-fonts'),
      );
      const { widths, moments } = await page.evaluate(readMoments, order);
      if (order === 'containers' && !isLate) {
        console.log(
          `/${path} before the upgrade, widths drawn: ${widths.join(' ')}`,
        );
      }
      console.log(
        `/${path}, ${order} first${isLate ? ', observers put off a frame' : ''}:`,
        Object.entries(moments)
          .map(([name, value]) => `${name} ${value}`)
          .join('; '),
      );
      await page.context().close();
    }
  }
}

for (const width of [599, 1280]) {
  const { animations, boxes, images } = await compareWithUpgraded(
    browser,
    `${server.url}components/carousel/`,
    'off',
    { width, height: 900 },
    {
      style:
        '.component-section { display: block !important; min-block-size: 0 !important; }',
    },
  );
  console.log(
    `scripts off at ${width}: ${animations.length} animations, ${boxes.length} boxes and ${images.length} images differ`,
  );
}

const page = await openState(
  browser,
  `${server.url}components/carousel/`,
  'held',
  { width: 1280, height: 900 },
);
const scroll = await page.evaluate(async () => {
  const carousel = document.querySelector('.playground-instance > mx-carousel');
  const frames = async (count) => {
    for (let index = 0; index < count; index += 1) {
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
  };
  carousel.scrollLeft = 388;
  await frames(2);
  const before = carousel.scrollLeft;
  window.__release('containers');
  await frames(10);
  return [before, carousel.scrollLeft];
});
console.log(
  `the visitor's scroll before the upgrade and after: ${scroll.join(', ')}`,
);

await browser.close();
await server.close();
