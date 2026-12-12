// The reviewer's probe of two parts of S2 that no row reads directly. Run from
// the repository's root after the site's build, one engine at a time:
//   SITE_ENGINE=<engine> node .plan/reviews/site-spec-1/checks/tree-and-tables-probe.ts
// 1. At 1280px, where CSS shows the closed tree disclosure's content as a
//    column: whether its links are in the accessibility tree and reached by Tab.
// 2. At 599px on components/navigation-rail: whether a token table wider than
//    the article scrolls in its own container, and the page doesn't.
import { serveSite } from '../../../../packages/site/tests/support/serve.ts';
import {
  DIST,
  ENGINE,
  launchBrowser,
  openPage,
} from '../../../../packages/site/tests/support/site.ts';

const [browser, server] = await Promise.all([launchBrowser(), serveSite(DIST)]);
const { origin } = new URL(server.url);

async function open(width: number) {
  const page = await openPage(browser, { viewport: { width, height: 900 } });
  await page
    .context()
    .route('**/*', (route) =>
      new URL(route.request().url()).origin === origin
        ? route.continue()
        : route.abort('blockedbyclient'),
    );
  await page.goto(`${server.url}spec/components/navigation-rail/`);
  await page.waitForFunction(() => customElements.get('mx-text-field'));
  return page;
}

try {
  const wide = await open(1280);
  const tree = wide.getByRole('navigation', { name: 'Spec pages' });
  const snapshot = await tree.ariaSnapshot();
  const linkInTree = await tree
    .getByRole('link', { name: 'Navigation bar', exact: true })
    .isVisible();
  // Tab from the filter's input into the tree's links.
  await wide.locator('.tree-filter input').focus();
  const reached: string[] = [];
  for (let step = 0; step < 6; step += 1) {
    // oxlint-disable-next-line no-await-in-loop -- each Tab moves the focus
    await wide.keyboard.press('Tab');
    // oxlint-disable-next-line no-await-in-loop
    reached.push(
      await wide.evaluate(() => {
        const active = document.activeElement as HTMLElement;
        return `${active.localName}${active.closest('.spec-tree') ? ' in tree' : ''}: ${active.textContent.trim().slice(0, 30)}`;
      }),
    );
  }
  console.log(
    JSON.stringify({
      engine: ENGINE,
      width: 1280,
      treeLinksInAccessibilityTree: (snapshot.match(/- link /gu) ?? []).length,
      linkInTree,
      reached,
    }),
  );
  await wide.context().close();

  const narrow = await open(599);
  console.log(
    JSON.stringify({
      engine: ENGINE,
      width: 599,
      ...(await narrow.evaluate(() => {
        const root = document.scrollingElement!;
        const scrollers = [...document.querySelectorAll('.table-scroll')];
        return {
          pageOverflows: root.scrollWidth > root.clientWidth,
          tables: scrollers.length,
          tablesWiderThanContainer: scrollers.filter(
            (scroller) => scroller.scrollWidth > scroller.clientWidth,
          ).length,
          containersScroll: scrollers.every(
            (scroller) => getComputedStyle(scroller).overflowX === 'auto',
          ),
        };
      })),
    }),
  );
  await narrow.context().close();
} finally {
  await Promise.all([browser.close(), server.close()]);
}
