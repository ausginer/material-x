/**
 * The Astro integration that draws the picture of the pages' link previews at
 * the end of `astro build` (`repo:RD-240` properties 5 and 6), from the
 * default theme's light colours, the logo's outlines, Home's heading and the
 * site's display font. `MX_SNAPSHOT=off` builds the pages without it.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { AstroIntegration } from 'astro';
import { chromium } from 'playwright';
import manifestFile from '../../fonts/fonts.json' with { type: 'json' };
import theme from '../../material-theme.json' with { type: 'json' };
import { FONTS_DIR, type FontManifest } from '../fonts/manifest.ts';
import { HEADING } from '../home/heading.ts';
import {
  MARK_DOT_RADIUS,
  MARK_SQUARES,
  NAME_BOX,
  NAME_OUTLINES,
} from '../layouts/logo.ts';
import { PICTURE } from './picture.ts';

const { light } = theme.schemes;
const { faces } = manifestFile as FontManifest;

/**
 * The heading's font and tracking. The weight and the tracking repeat those of
 * the pages' `<h1>` in `chrome.styles.css`, which the picture doesn't load.
 */
const FONT = '680 84px "Roboto Flex"';
const TRACKING = '-0.02em';
/** The height of the name's line box, in px. */
const NAME_HEIGHT = 52;

async function renderPicture(): Promise<string> {
  const { family, file, descriptors } = faces.find(
    (face) => face.family === 'Roboto Flex' && face.subset === 'latin',
  )!;
  const font = await readFile(
    resolve(process.cwd(), FONTS_DIR, file),
    'base64',
  );
  const squares = MARK_SQUARES.map(
    ({ inset, side, radius, strokeWidth, angle }) =>
      `<rect x="${inset}" y="${inset}" width="${side}" height="${side}" rx="${radius}" stroke-width="${strokeWidth}" transform="rotate(${angle} 50 50)"/>`,
  ).join('');

  return `<!doctype html>
<meta charset="utf-8">
<style>
  @font-face {
    font-family: "${family}";
    font-weight: ${descriptors['font-weight']};
    font-stretch: ${descriptors['font-stretch']};
    src: url(data:font/woff2;base64,${font}) format("woff2");
  }
  body {
    display: grid;
    grid-template-columns: 1fr 400px;
    align-items: center;
    column-gap: 40px;
    block-size: ${PICTURE.height}px;
    box-sizing: border-box;
    margin: 0;
    padding: 72px;
    color: ${light.onSurface};
    background: ${light.surface};
  }
  h1 {
    margin: 48px 0 0;
    font: ${FONT};
    line-height: 1.06;
    letter-spacing: ${TRACKING};
  }
  h1 span {
    display: block;
  }
  h1 span + span {
    color: ${light.primary};
  }
  .plate {
    display: grid;
    place-items: center;
    block-size: 400px;
    border-radius: 110px;
    background: ${light.primaryContainer};
  }
</style>
<div>
  <svg width="${(NAME_BOX.width * NAME_HEIGHT) / NAME_BOX.height}" height="${NAME_HEIGHT}" viewBox="0 ${NAME_BOX.top} ${NAME_BOX.width} ${NAME_BOX.height}" overflow="visible"><path d="${NAME_OUTLINES.ydin}" fill="${light.onSurface}"/><path d="${NAME_OUTLINES.js}" fill="${light.onSurfaceVariant}"/></svg>
  <h1>${HEADING.map((part) => `<span>${part}</span>`).join('')}</h1>
</div>
<div class="plate">
  <svg width="300" height="300" viewBox="0 0 100 100"><g fill="none" stroke="${light.onSurface}">${squares}</g><circle cx="50" cy="50" r="${MARK_DOT_RADIUS}" fill="${light.primary}"/></svg>
</div>`;
}

/** Throws when the font doesn't load, so no picture has a fallback font. */
async function drawPicture(): Promise<Buffer> {
  const html = await renderPicture();
  const browser = await chromium.launch();

  try {
    const page = await browser.newPage({
      viewport: { width: PICTURE.width, height: PICTURE.height },
    });

    await page.setContent(html);

    // `load` rejects for a file that isn't a font, and finds no face for a
    // family that the page doesn't declare.
    const count = await page.evaluate(
      async ([font, text]) => (await document.fonts.load(font, text)).length,
      [FONT, HEADING.join(' ')] as const,
    );

    if (count === 0) {
      throw new Error(`the link preview's picture has no font for ${FONT}`);
    }

    return await page.screenshot();
  } finally {
    await browser.close();
  }
}

export function previewIntegration(): AstroIntegration {
  return {
    name: 'site-link-preview',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        if (process.env['MX_SNAPSHOT'] === 'off') {
          logger.info('skipped: MX_SNAPSHOT=off');
          return;
        }

        const started = performance.now();
        const picture = await drawPicture();

        await writeFile(new URL(PICTURE.path, dir), picture);
        logger.info(
          `${PICTURE.path}: ${picture.length} bytes in ${Math.round(performance.now() - started)} ms`,
        );
      },
    },
  };
}
