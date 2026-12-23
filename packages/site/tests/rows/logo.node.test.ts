/*
 * The site's logo and icon, LG1 to LG4 (#854, `repo:RD-192`). The logo in the
 * top bar is the mark and then the name, drawn from outlines in the theme's
 * colours, and the tab's icon is the brand book's.
 */
import type { Browser, BrowserContextOptions, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import theme from '../../material-theme.json' with { type: 'json' };
import type { Schemes } from '../../src/theme/schemes.ts';
import { schemeKey, THEME_KEY } from '../../src/theme/seeds.ts';
import { serveSite, type SiteServer } from '../support/serve.ts';
import {
  DIST,
  launchBrowser,
  openPage,
  readBuiltFile,
  waitForChrome,
} from '../support/site.ts';

let browser: Browser;
let server: SiteServer;
let data: Schemes;

beforeAll(async () => {
  [browser, server, data] = await Promise.all([
    launchBrowser(),
    serveSite(DIST),
    readBuiltFile('schemes.json').then((text) => JSON.parse(text) as Schemes),
  ]);
});

afterAll(async () => {
  await Promise.all([browser.close(), server.close()]);
});

function toRGB(hex: string): string {
  const [red, green, blue] = [1, 3, 5].map((start) =>
    Number.parseInt(hex.slice(start, start + 2), 16),
  );

  return `rgb(${red}, ${green}, ${blue})`;
}

type Mode = 'light' | 'dark';

/** The roles that the logo draws with. */
const LOGO_ROLES = ['primary', 'on-surface', 'on-surface-variant'] as const;

type LogoRole = (typeof LOGO_ROLES)[number];

/** The default theme's colour of each of the logo's roles, as `rgb()`. */
function defaultColors(mode: Mode): Record<LogoRole, string> {
  const { primary, onSurface, onSurfaceVariant } = theme.schemes[mode];

  return {
    primary: toRGB(primary),
    'on-surface': toRGB(onSurface),
    'on-surface-variant': toRGB(onSurfaceVariant),
  };
}

/** A picked scheme's colour of each of the logo's roles, as `rgb()`. */
function pickedColors(
  seed: string,
  variant: string,
  mode: Mode,
): Record<LogoRole, string> {
  const pairs = data.schemes[schemeKey(seed, variant)]!;

  return Object.fromEntries(
    LOGO_ROLES.map((role) => [
      role,
      toRGB(pairs[data.roles.indexOf(role)]![mode === 'light' ? 0 : 1]),
    ]),
  ) as Record<LogoRole, string>;
}

/** A stored entry, as the picker writes it. */
function entryOf(seed: string, variant: string): string {
  const pairs = data.schemes[schemeKey(seed, variant)]!;

  return JSON.stringify({
    version: data.version,
    seed,
    variant,
    colors: Object.fromEntries(
      data.roles.map((role, index) => [role, pairs[index]]),
    ),
  });
}

type OpenOptions = Readonly<{
  context?: BrowserContextOptions;
  /** The stored theme's entry, as a pick of a seed leaves it. */
  entry?: string;
  /** Whether every request for a font fails. */
  isRefusingFonts?: boolean;
}>;

async function open({
  context = {},
  entry,
  isRefusingFonts = false,
}: OpenOptions = {}): Promise<Page> {
  const page = await openPage(browser, {
    viewport: { width: 1280, height: 800 },
    colorScheme: 'light',
    ...context,
  });

  if (isRefusingFonts) {
    await page.route('**/*.woff2', (route) => route.abort('failed'));
  }

  if (entry !== undefined) {
    await page.addInitScript(
      ([key, value]) => {
        localStorage.setItem(key, value);
      },
      [THEME_KEY, entry] as const,
    );
  }

  await page.goto(server.url);
  await waitForChrome(page);
  return page;
}

/** The colour of each part of the logo, as the engine draws it. */
type LogoColors = Readonly<{
  /** The stroke of each of the mark's lines. */
  lines: readonly string[];
  circle: string;
  ydin: string;
  js: string;
}>;

function readLogoColors(page: Page): Promise<LogoColors> {
  return page.locator('body > mx-top-app-bar > .logo').evaluate((logo) => {
    const [mark, name] = logo.querySelectorAll('svg');
    const [ydin, js] = name!.querySelectorAll('path');

    return {
      lines: [...mark!.querySelectorAll('rect')].map(
        (line) => getComputedStyle(line).stroke,
      ),
      circle: getComputedStyle(mark!.querySelector('circle')!).fill,
      ydin: getComputedStyle(ydin!).fill,
      js: getComputedStyle(js!).fill,
    };
  });
}

function expectedLogoColors(colors: Record<LogoRole, string>): LogoColors {
  return {
    lines: Array.from({ length: 5 }, () => colors['on-surface']),
    circle: colors.primary,
    ydin: colors['on-surface'],
    js: colors['on-surface-variant'],
  };
}

describe("LG1: the logo is in the theme's colours", () => {
  for (const mode of ['light', 'dark'] as const) {
    it(`should draw the circle primary and the lines and the name on-surface in the ${mode} scheme`, async () => {
      const page = await open({ context: { colorScheme: mode } });

      try {
        await expect(readLogoColors(page)).resolves.toEqual(
          expectedLogoColors(defaultColors(mode)),
        );
      } finally {
        await page.context().close();
      }
    });

    it(`should draw the picked seed's roles in the ${mode} scheme`, async () => {
      const page = await open({
        context: { colorScheme: mode },
        entry: entryOf('violet', 'vibrant'),
      });

      try {
        const picked = pickedColors('violet', 'vibrant', mode);

        // The pick changes each role that the logo draws with.
        expect(
          LOGO_ROLES.filter(
            (role) => picked[role] === defaultColors(mode)[role],
          ),
        ).toEqual([]);
        await expect(readLogoColors(page)).resolves.toEqual(
          expectedLogoColors(picked),
        );
      } finally {
        await page.context().close();
      }
    });
  }
});

/** `[left, top, width, height]`, to a tenth of a pixel. */
type Box = readonly [number, number, number, number];

type LogoLayout = Readonly<{
  logo: Box;
  /** Each of the logo's children, in order, by its class. */
  parts: ReadonlyArray<readonly [string, Box]>;
  /** The bounding box of each of the name's outlines, in its own units. */
  outlines: readonly Box[];
}>;

function readLogoLayout(page: Page): Promise<LogoLayout> {
  return page.locator('body > mx-top-app-bar > .logo').evaluate((logo) => {
    const round = (value: number) => Math.round(value * 10) / 10;
    const boxOf = (element: Element): Box => {
      const { left, top, width, height } = element.getBoundingClientRect();

      return [round(left), round(top), round(width), round(height)];
    };

    return {
      logo: boxOf(logo),
      parts: [...logo.children].map(
        (part) => [part.getAttribute('class')!, boxOf(part)] as const,
      ),
      outlines: [
        ...logo.querySelectorAll<SVGPathElement>('.logo-name path'),
      ].map((path) => {
        const { x, y, width, height } = path.getBBox();

        return [round(x), round(y), round(width), round(height)] as const;
      }),
    };
  });
}

/**
 * The name's width at 28px: 220.9 of the outlines' units, drawn at a font
 * size of 88 units.
 */
const NAME_WIDTH = 70.3;

describe('LG2: the mark and then the name', () => {
  let layout: LogoLayout;

  beforeAll(async () => {
    const page = await open();

    try {
      layout = await readLogoLayout(page);
    } finally {
      await page.context().close();
    }
  });

  it('should have the mark 32px high and then the name 28px high, 8px apart', () => {
    const [[markClass, mark], [nameClass, name]] = layout.parts as [
      readonly [string, Box],
      readonly [string, Box],
    ];

    expect([layout.parts.length, markClass, nameClass]).toEqual([
      2,
      'logo-mark',
      'logo-name',
    ]);
    expect([mark[2], mark[3]]).toEqual([32, 32]);
    expect(name[3]).toBe(28);
    expect(name[2]).toBeCloseTo(NAME_WIDTH, 1);
    expect(name[0] - (mark[0] + mark[2])).toBeCloseTo(8, 1);
  });

  it('should centre the name on the mark', () => {
    const [mark, name] = layout.parts.map(([, box]) => box) as [Box, Box];

    expect(name[1] + name[3] / 2).toBeCloseTo(mark[1] + mark[3] / 2, 1);
  });

  it('should be one link to Home named ydinjs', async () => {
    const page = await open();

    try {
      const links = page
        .getByRole('banner')
        .getByRole('link', { name: 'ydinjs', exact: true });

      await expect(links.count()).resolves.toBe(1);
      await expect(links.getAttribute('href')).resolves.toBe('/material-x/');
      await expect(
        links.evaluate((link) => link.matches('body > mx-top-app-bar > .logo')),
      ).resolves.toBe(true);
    } finally {
      await page.context().close();
    }
  });

  it('should keep its boxes and outlines with every font refused', async () => {
    const page = await open({ isRefusingFonts: true });

    try {
      await expect(
        page.evaluate(() =>
          [...document.fonts].some(({ status }) => status === 'loaded'),
        ),
      ).resolves.toBe(false);
      await expect(readLogoLayout(page)).resolves.toEqual(layout);
    } finally {
      await page.context().close();
    }
  });
});

describe('LG3: at 360px', () => {
  it('should hold the logo and the buttons in one row, and not scroll sideways', async () => {
    const page = await open({
      context: { viewport: { width: 360, height: 800 } },
    });

    try {
      const { bar, logo, buttons, scrollWidth } = await page.evaluate(() => {
        // A `display: contents` host is drawn by its shadow root's first
        // element after the root's style elements.
        const drawn = (element: Element) =>
          getComputedStyle(element).display === 'contents'
            ? [...element.shadowRoot!.children].find(
                ({ localName }) => localName !== 'style',
              )!
            : element;
        const edges = (element: Element) => {
          const { left, top, right, bottom } =
            drawn(element).getBoundingClientRect();

          return { left, top, right, bottom };
        };

        return {
          bar: edges(document.querySelector('body > mx-top-app-bar')!),
          logo: edges(document.querySelector('body > mx-top-app-bar > .logo')!),
          buttons: [
            ...document.querySelectorAll(
              'body > mx-top-app-bar > [slot="trail"]',
            ),
          ]
            .filter((button) => getComputedStyle(button).display !== 'none')
            .map(edges),
          scrollWidth: document.documentElement.scrollWidth,
        };
      });

      expect(buttons.length).toBeGreaterThan(0);

      for (const box of [logo, ...buttons]) {
        expect(box.top).toBeGreaterThanOrEqual(bar.top);
        expect(box.bottom).toBeLessThanOrEqual(bar.bottom);
        expect(box.right).toBeLessThanOrEqual(360);
      }

      expect(logo.right).toBeLessThanOrEqual(
        Math.min(...buttons.map(({ left }) => left)),
      );
      expect(scrollWidth).toBe(360);
    } finally {
      await page.context().close();
    }
  });
});

type Icon = Readonly<{
  /** The plate's width and height as parts of the icon's, and its fill. */
  plate: readonly [number, number, string];
  /** The strokes of the mark's lines, each once. */
  lines: readonly string[];
  lineCount: number;
  dot: string;
}>;

/** The icon's file, loaded alone under `mode`. */
async function readIcon(mode: Mode): Promise<Icon> {
  const page = await openPage(browser, { colorScheme: mode });

  try {
    await page.goto(`${server.url}icon.svg`);

    return await page.evaluate(() => {
      const svg = document.querySelector('svg')!;
      const [plate, ...rest] = svg.querySelectorAll('rect');
      const { width, height } = svg.viewBox.baseVal;

      return {
        plate: [
          plate!.width.baseVal.value / width,
          plate!.height.baseVal.value / height,
          getComputedStyle(plate!).fill,
        ],
        lines: [...new Set(rest.map((line) => getComputedStyle(line).stroke))],
        lineCount: rest.length,
        dot: getComputedStyle(svg.querySelector('circle')!).fill,
      };
    });
  } finally {
    await page.context().close();
  }
}

function expectedIcon(
  colors: Readonly<{ plate: string; lines: string; dot: string }>,
): Icon {
  return {
    plate: [1, 1, toRGB(colors.plate)],
    lines: [toRGB(colors.lines)],
    lineCount: 5,
    dot: toRGB(colors.dot),
  };
}

describe('LG4: the icon', () => {
  it("should name the icon's file", async () => {
    const page = await open();

    try {
      await expect(
        page
          .locator('head link[rel="icon"]')
          .evaluateAll((links) =>
            links.map((link) => [
              link.getAttribute('href'),
              link.getAttribute('type'),
            ]),
          ),
      ).resolves.toEqual([['/material-x/icon.svg', 'image/svg+xml']]);
    } finally {
      await page.context().close();
    }
  });

  // The brand book's icons, _Light_ and _Dark_.
  it('should draw the mark on its plate in the light scheme', async () => {
    await expect(readIcon('light')).resolves.toEqual(
      expectedIcon({ plate: '#ffffff', lines: '#1a1c16', dot: '#4c662b' }),
    );
  });

  it('should draw the mark on its plate in the dark scheme', async () => {
    await expect(readIcon('dark')).resolves.toEqual(
      expectedIcon({ plate: '#1a1c16', lines: '#e2e3d8', dot: '#b1d18a' }),
    );
  });
});
