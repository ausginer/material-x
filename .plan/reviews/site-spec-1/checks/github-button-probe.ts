// The reviewer's probe for the implementer's reading under SP16: whether two
// loads of a page with scripts on, both upgraded and settled, draw the top
// app bar's elements differently. Run from the repository's root after the
// site's build (`packages/site/dist`):
//   SITE_ENGINE=chromium [WIDTH=1280] [HEIGHT=900] node .plan/reviews/site-spec-1/checks/github-button-probe.ts <rounds> <path>...
// It prints, for each path and round, the keys whose boxes or pixels differ
// between the two loads, with SP16's style that hides the article's images.
import {
  compareBoxes,
  compareImages,
  openState,
  readBoxes,
} from '../../../../packages/site/tests/support/snapshot.ts';
import { serveSite } from '../../../../packages/site/tests/support/serve.ts';
import {
  DIST,
  ENGINE,
  launchBrowser,
} from '../../../../packages/site/tests/support/site.ts';

const [rounds = '4', ...paths] = process.argv.slice(2);
const style = '.spec-article img { display: none !important }';
const width = Number(process.env['WIDTH'] ?? 1280);
const height = Number(process.env['HEIGHT'] ?? 900);
const [browser, server] = await Promise.all([launchBrowser(), serveSite(DIST)]);

try {
  for (const path of paths) {
    for (let round = 0; round < Number(rounds); round += 1) {
      const url = `${server.url}${path}`;
      // oxlint-disable-next-line no-await-in-loop -- one pair at a time
      const [one, two] = await Promise.all([
        openState(browser, url, 'on', { width, height }, { style }),
        openState(browser, url, 'on', { width, height }, { style }),
      ]);
      // oxlint-disable-next-line no-await-in-loop
      const [a, b, imageA, imageB] = await Promise.all([
        one.evaluate(readBoxes),
        two.evaluate(readBoxes),
        one.screenshot({ fullPage: true }),
        two.screenshot({ fullPage: true }),
      ]);
      const github = Object.entries(a).filter(([key]) =>
        key.startsWith('mx-link-button'),
      );
      console.log(
        JSON.stringify({
          engine: ENGINE,
          width,
          height,
          path,
          round,
          boxes: compareBoxes(a, b),
          images: compareImages(imageA, imageB, b),
          linkButtons:
            round === 0
              ? github.map(([key, box]) => [key, box.map(Math.round)])
              : undefined,
        }),
      );
      // oxlint-disable-next-line no-await-in-loop
      await Promise.all([one.context().close(), two.context().close()]);
    }
  }
} finally {
  await Promise.all([browser.close(), server.close()]);
}
