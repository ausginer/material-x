/**
 * The rows of the pages' descriptions and link previews: SD1 to SD4 of
 * `.plan/site-descriptions-1/site-descriptions-plan.md` (`repo:RD-240`). They
 * read the files of the build, and open no page.
 */
import { access, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { PNG } from 'pngjs';
import { describe, expect, it } from 'vitest';
import theme from '../../material-theme.json' with { type: 'json' };
import { readContentEntries } from '../../src/components/content.ts';
import '../support/require-build.ts';
import { byTag, plainText, readPage } from '../support/home.ts';
import { DIST, listPages } from '../support/site.ts';
import { attribute, FIXTURE_DIST } from '../support/spec.ts';

const ROOT = 'https://ausginer.github.io/material-x/';
/** The content entries, wherever the run starts. */
const CONTENT = resolve(import.meta.dirname, '../../src/components/content');
const NOTICE =
  "Material Design 3's guidance, by Google LLC, copied under CC BY 4.0, modified.";

type Preview = Readonly<{
  /** The path of the page under the base. */
  path: string;
  title: string;
  /**
   * The contents of the page's `<meta>` elements that describe it, by name or
   * property, each with every value that the page has for it.
   */
  data: Readonly<Record<string, readonly string[]>>;
}>;

async function readPreview(path: string, dist?: string): Promise<Preview> {
  const page = await readPage(path, dist);
  const items = byTag(page, 'meta').flatMap((element) => {
    const name = attribute(element, 'property') ?? attribute(element, 'name');

    return name && /^(?:description$|og:|twitter:)/u.test(name)
      ? [{ name, content: attribute(element, 'content') ?? '' }]
      : [];
  });

  return {
    path,
    title: byTag(page, 'title').map(plainText).join('|'),
    data: Object.fromEntries(
      Map.groupBy(items, ({ name }) => name)
        .entries()
        .map(([name, values]) => [name, values.map(({ content }) => content)]),
    ),
  };
}

const files = (await listPages()).filter((file) => file !== '404.html');
const previews = await Promise.all(
  files.map((file) => readPreview(file.replace(/index\.html$/u, ''))),
);

function descriptionOf(path: string): string | undefined {
  return previews.find((preview) => preview.path === path)?.data[
    'description'
  ]?.[0];
}

/** The values that more than one page has. */
function findRepeated(values: ReadonlyArray<string | undefined>): unknown[] {
  return values.filter((value, index) => values.indexOf(value) !== index);
}

describe('SD1: the data of each page', () => {
  it('should be each item once, with the page’s own title, description and address', () => {
    expect(previews.length).toBeGreaterThan(100);

    for (const { path, title, data } of previews) {
      const description = data['description']?.[0];

      expect(description, path).toMatch(/\S/u);
      expect(title, path).toMatch(/\S/u);
      expect(data, path).toEqual({
        description: [description],
        'og:title': [title],
        'og:description': [description],
        'og:type': ['website'],
        'og:site_name': ['Material X'],
        'og:url': [`${ROOT}${path}`],
        'og:image': [expect.stringMatching(/^https:/u)],
        'og:image:width': ['1200'],
        'og:image:height': ['630'],
        'og:image:alt': [expect.stringMatching(/\S/u)],
        'twitter:card': ['summary_large_image'],
      });
    }
  });

  it('should name a picture that the build holds', async () => {
    const images = new Set(previews.map(({ data }) => data['og:image']![0]!));

    expect(images.size).toBe(1);

    const [image] = [...images];

    expect(image!.startsWith(ROOT)).toBe(true);
    await expect(
      access(resolve(DIST, image!.slice(ROOT.length))),
    ).resolves.toBeUndefined();
  });

  it('should not be on 404.html', async () => {
    const html = await readFile(resolve(DIST, '404.html'), 'utf8');

    expect(html).not.toMatch(/name="description"|og:|twitter:/u);
  });
});

describe('SD2: pages that a link tells apart', () => {
  it('should give no two pages one description', () => {
    expect(
      findRepeated(previews.map(({ data }) => data['description']?.[0])),
    ).toEqual([]);
  });

  it('should give no two pages one title', () => {
    expect(findRepeated(previews.map(({ title }) => title))).toEqual([]);
  });
});

describe('SD3: where a description comes from', () => {
  it('should be the summary on each component’s page', async () => {
    const entries = await readContentEntries(CONTENT);

    expect(entries.size).toBeGreaterThan(0);

    for (const [name, { entry }] of entries) {
      expect(descriptionOf(`components/${name}/`)).toBe(entry.summary);
    }
  });

  it.each([
    [
      'the sentence of the _Components_ page',
      'components/buttons',
      'Buttons prompt most actions in a UI.',
    ],
    [
      'the text that the page opens with',
      'styles/elevation',
      'Elevation is the distance between two surfaces on the z-axis.',
    ],
    ['the title', 'components/scroll-fields', 'Scroll fields.'],
  ])('should be %s, and the notice, on /spec/%s/', (_, address, sentence) => {
    expect(descriptionOf(`spec/${address}/`)).toBe(`${sentence} ${NOTICE}`);
  });

  it('should end each page of the copy’s with the notice', () => {
    const pages = previews.filter(({ path }) => /^spec\/./u.test(path));

    expect(pages.length).toBeGreaterThan(0);

    for (const { path, data } of pages) {
      expect(data['description']?.[0], path).toMatch(
        /[.!?] Material Design 3's/u,
      );
      expect(data['description']?.[0]?.endsWith(NOTICE), path).toBe(true);
    }
  });

  // No page of the copy opens with a sentence that has marks, so the page of
  // the fixture copy does.
  it('should be the text of a sentence with Markdown, with a full stop', async () => {
    const { data } = await readPreview(
      'spec/components/fixture/',
      FIXTURE_DIST,
    );

    expect(data['description']).toEqual([
      `The fixture opens with marks, code, a link, and an escaped *. ${NOTICE}`,
    ]);
  });

  it('should have no Markdown', () => {
    for (const { path, data } of previews) {
      expect(data['description']?.[0], path).not.toMatch(
        /[*_`]|\]\(|!\[|^#|https?:/u,
      );
    }
  });
});

describe('SD4: the picture', () => {
  it('should be a PNG of 1200 by 630px under 300 kB, on the light surface of the default theme', async () => {
    const file = await readFile(resolve(DIST, 'link-preview.png'));
    const { width, height, data } = PNG.sync.read(file);

    expect([width, height]).toEqual([1200, 630]);
    expect(file.length).toBeLessThan(300_000);
    expect(`#${data.toString('hex', 0, 3)}`).toBe(
      theme.schemes.light.surface.toLowerCase(),
    );
  });
});
