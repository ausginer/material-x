/**
 * Converts one page's content file into the copy's Markdown, or into the
 * record of a page that the copy leaves out (`RD-94` properties 4, 5, 13 and
 * 14). It is a pure function of the content file and the site's map: it reads
 * no network and no file.
 *
 * The content file is read through an allow list: a field, chunk type, module
 * type, element or attribute that isn't on it refuses the page.
 */
import { latestChunk } from './copy.ts';
import {
  escapeText,
  htmlBlocks,
  renderBlock,
  type Block,
  type Callout,
  plainText,
  type HtmlContext,
  type Table,
} from './html.ts';
import {
  officialAddress,
  rewriteLink,
  SITE,
  tabSlug,
  type SiteMap,
} from './links.ts';
import { refuse } from './refuse.ts';
import { LEFT_OUT_PAGES } from './rulings.ts';

/** The fields that the copy reads, and the ones it drops, by record. */
const FIELDS = {
  page: {
    kept: [
      'title',
      'headerTitle',
      'description',
      'slug',
      'updatedTimestamp',
      'sections',
    ],
    dropped: [
      'pageId',
      'pageCanonId',
      'headerAlignment',
      'headerImageUrl',
      'isDescriptionVisible',
    ],
  },
  section: {
    kept: ['name', 'contentBlocks', 'isVisible'],
    dropped: [
      'pageSectionId',
      'pageSectionCanonId',
      'position',
      'pageId',
      'pageCanonId',
    ],
  },
  block: {
    kept: ['contentChunks', 'isHidden', 'pageContentBlockCanonId'],
    dropped: [
      'pageContentBlockId',
      'isSqueezed',
      'title',
      'pageSectionId',
      'pageSectionCanonId',
    ],
  },
  chunk: {
    kept: [
      'contentChunkType',
      'htmlValue',
      'footer',
      'captionModifier',
      'captionModifierCustomName',
      'linkUrl',
      'altText',
      'imageUrl',
      'imageWidth',
      'imageHeight',
      'videoUrl',
      'videoWidth',
      'videoHeight',
      'libraryModuleType',
      'resourceName',
      'moduleConfigurationOverrides',
      'flex',
      'snippetCode',
      'snippetLanguage',
      'updatedTimestamp',
    ],
    dropped: [
      'pageContentChunkId',
      'pageContentChunkCanonId',
      'imageUrlFife',
      'codeUrl',
      'prototypeUrl',
      'openLinkUrlInNewWindow',
      'showBorderAroundMedia',
      'useSolidBackgroundOnMedia',
      'isControl',
      'crbHeight',
      'autoplayVideo',
      'snippetLineNumbers',
    ],
  },
  moduleConfiguration: {
    kept: ['tokenSets'],
    dropped: [
      'contextTags',
      'headings',
      'hideSearchField',
      'hideVersionName',
      'showInlineTokenShare',
      'tokenSetOrder',
    ],
  },
} as const;

const CHUNK_TYPES = new Set([
  'TEXT',
  'IMAGE',
  'VIDEO',
  'RESOURCE',
  'SNIPPET',
  'CRB',
  'EMPTY',
  'NULL',
]);

/** The modules that the build generates from the store. */
export const TOKEN_MODULES: ReadonlySet<string> = new Set([
  'TOKEN_TABLE',
  'COLOR',
  'TYPOGRAPHY',
  'ELEVATION',
  'MEASUREMENT',
  'TOKEN_TYPE_UNSPECIFIED',
]);

const NO_LONGER_RECOMMENDED = /no longer recommended/iu;

/** The labels of `captionModifier`'s values. */
const CAPTION_LABELS: Readonly<Record<string, string>> = {
  DO: 'Do',
  "DON'T": "Don't",
  CAUTION: 'Caution',
};
const BASELINE = /\bbaseline\b/iu;

type Raw = Readonly<Record<string, unknown>>;

/** A tab of a page, with its official address. */
export type Tab = Readonly<{ name: string; url: string }>;

/** A part that the copy leaves out of a page it keeps. */
export type PartLeftOut = Readonly<{
  /** What was left out: a heading's part, or a table's column and rows. */
  what: string;
  signal: string;
  tab: string;
  url: string;
}>;

/** A baseline signal that no rule covers, which the pull reports. */
export type Unruled = Readonly<{ tab: string; signal: string; text: string }>;

type Common = Readonly<{
  address: string;
  slug: string;
  title: string;
  tabs: readonly Tab[];
  /** The page's own `updatedTimestamp`. */
  updated: string;
  /** The latest of its chunks' `updatedTimestamp`. */
  latestChunk: string;
}>;

export type ConvertedPage = Common &
  Readonly<{
    kind: 'page';
    markdown: string;
    leftOut: readonly PartLeftOut[];
    unruled: readonly Unruled[];
    /** What the site hides, which the copy leaves out. */
    hidden: Readonly<{ sections: number; blocks: number }>;
    /** The links whose slug no page of the site's map has. */
    unknownLinks: readonly string[];
  }>;

export type PageLeftOut = Common &
  Readonly<{
    kind: 'left-out';
    reason: string;
    /** The page that the note or the ruling names in place of this one. */
    replacement?: Readonly<{ name: string; address: string }>;
  }>;

export type Conversion = ConvertedPage | PageLeftOut;

export type PageSource = Readonly<{
  /** The page's address, such as `components/switch`. */
  address: string;
  content: unknown;
  /** The release of the content file's address. */
  release: string;
  /** The date of the pull, `YYYY-MM-DD`. */
  pulled: string;
}>;

function record(page: string, value: unknown, what: string): Raw {
  if (value == null || typeof value !== 'object' || Array.isArray(value)) {
    refuse(page, `${what} that isn't an object`);
  }
  return value as Raw;
}

/** Refuses a field that the record's lists don't name. */
function checkFields(
  page: string,
  raw: Raw,
  fields: Readonly<{ kept: readonly string[]; dropped: readonly string[] }>,
  what: string,
): void {
  for (const key of Object.keys(raw)) {
    if (!fields.kept.includes(key) && !fields.dropped.includes(key)) {
      refuse(page, `the ${what} field \`${key}\``);
    }
  }
}

function string(raw: Raw, key: string): string | undefined {
  const value = raw[key];
  return typeof value === 'string' && value ? value : undefined;
}

function number(raw: Raw, key: string): number | undefined {
  const value = raw[key];
  return typeof value === 'number' ? value : undefined;
}

function array(page: string, raw: Raw, key: string): readonly unknown[] {
  const value = raw[key] ?? [];
  if (!Array.isArray(value)) {
    refuse(page, `the field \`${key}\` that isn't a list`);
  }
  return value;
}

type Media = Readonly<{
  kind: 'image' | 'video';
  url: string;
  alt: string;
  width?: number;
  height?: number;
}>;

type Caption = Readonly<{
  label?: string;
  link?: string;
  blocks: readonly Block[];
}>;

/** A token module, which the build generates from the store. */
export type TokenModule = Readonly<{
  type: string;
  componentId: string;
  /** The display names of the sets that the module lists, if it lists any. */
  sets?: readonly string[];
}>;

/**
 * A row of the site is a block of two or more chunks, and each chunk is a cell
 * of it. The row's items lie flat between `row` and `row-end`, each cell's
 * after its `cell`.
 */
type Mark =
  | Readonly<{ kind: 'row' }>
  | Readonly<{ kind: 'cell'; share: number }>
  | Readonly<{ kind: 'row-end' }>;

type Item =
  | Mark
  | Readonly<{ kind: 'block'; block: Block; anchor?: string }>
  | Readonly<{
      kind: 'media';
      media: Media;
      caption?: Caption;
      anchor?: string;
    }>
  | Readonly<{ kind: 'module'; module: TokenModule; anchor?: string }>
  | Readonly<{ kind: 'status'; anchor?: string }>
  | Readonly<{
      kind: 'snippet';
      language: string;
      code: string;
      anchor?: string;
    }>;

type ParsedTab = Readonly<{ name: string; slug: string; items: Item[] }>;

/** The component id that a module's `resourceName` names, or its design system's. */
function moduleComponentId(
  page: string,
  resourceName: string | undefined,
): string {
  const match = /^designSystems\/([^/]+)(?:\/components\/([^/]+))?$/u.exec(
    resourceName ?? '',
  );
  if (!match) {
    refuse(page, `the module resource \`${resourceName}\``);
  }
  return match[2] ?? match[1]!;
}

function parseChunk(
  page: string,
  raw: Raw,
  context: HtmlContext,
  anchor: string | undefined,
  items: Item[],
): void {
  checkFields(page, raw, FIELDS.chunk, 'chunk');
  const type = string(raw, 'contentChunkType') ?? '';
  if (!CHUNK_TYPES.has(type)) {
    refuse(page, `the chunk type \`${type}\``);
  }
  const html = string(raw, 'htmlValue');
  if (html) {
    for (const block of htmlBlocks(html, context)) {
      items.push({ kind: 'block', block, anchor });
    }
  }
  switch (type) {
    case 'IMAGE':
    case 'VIDEO': {
      const url = string(raw, type === 'IMAGE' ? 'imageUrl' : 'videoUrl');
      if (!url) {
        break;
      }
      const prefix = type === 'IMAGE' ? 'image' : 'video';
      const footer = string(raw, 'footer');
      const modifier = string(raw, 'captionModifier');
      if (modifier && !(modifier in CAPTION_LABELS)) {
        refuse(page, `the caption modifier \`${modifier}\``);
      }
      const customName = string(raw, 'captionModifierCustomName');
      const label =
        (customName && plainText(page, customName).trim()) ??
        (modifier && CAPTION_LABELS[modifier]);
      const linkUrl = string(raw, 'linkUrl');
      items.push({
        kind: 'media',
        media: {
          kind: prefix,
          url,
          alt: plainText(page, string(raw, 'altText') ?? ''),
          width: number(raw, `${prefix}Width`),
          height: number(raw, `${prefix}Height`),
        },
        caption:
          footer || label
            ? {
                label,
                link: linkUrl && context.link(linkUrl),
                blocks: footer ? htmlBlocks(footer, context) : [],
              }
            : undefined,
        anchor,
      });
      break;
    }
    case 'RESOURCE': {
      const moduleType = string(raw, 'libraryModuleType') ?? '';
      if (moduleType === 'STATUS_TABLE') {
        items.push({ kind: 'status', anchor });
      } else if (TOKEN_MODULES.has(moduleType)) {
        const overrides =
          raw['moduleConfigurationOverrides'] == null
            ? {}
            : record(
                page,
                raw['moduleConfigurationOverrides'],
                'a module configuration',
              );
        checkFields(
          page,
          overrides,
          FIELDS.moduleConfiguration,
          'module configuration',
        );
        const sets = array(page, overrides, 'tokenSets').map(String);
        items.push({
          kind: 'module',
          module: {
            type: moduleType,
            componentId: moduleComponentId(page, string(raw, 'resourceName')),
            ...(sets.length > 0 && { sets }),
          },
          anchor,
        });
      } else {
        refuse(page, `the module type \`${moduleType}\``);
      }
      break;
    }
    case 'SNIPPET': {
      const code = string(raw, 'snippetCode');
      if (code) {
        items.push({
          kind: 'snippet',
          language: string(raw, 'snippetLanguage')?.toLowerCase() ?? '',
          code,
          anchor,
        });
      }
      break;
    }
    default:
  }
}

/** What the copy never holds: an email-like string, or a tracking parameter. */
const SCANNED: readonly RegExp[] = [
  /[\w.%+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}/iu,
  // The Markdown escapes an underscore in text.
  /utm\\?_/u,
];

/** Refuses the page at `address` when `text` holds what the scan looks for. */
function scan(address: string, text: string): void {
  for (const pattern of SCANNED) {
    if (pattern.test(text)) {
      refuse(address, `text that matches ${String(pattern)}`);
    }
  }
}

function isMark(item: Item): item is Mark {
  return item.kind === 'row' || item.kind === 'cell' || item.kind === 'row-end';
}

/** The part of a row's width that a chunk's cell takes. */
function cellShare(page: string, chunk: Raw): number {
  const flex = number(chunk, 'flex');
  if (flex !== 1 && flex !== 2) {
    refuse(page, `the share ${JSON.stringify(chunk['flex'])} of a row's cell`);
  }
  return flex;
}

/** The items without each row that has nothing but its marks. */
function dropEmptyRows(items: readonly Item[]): Item[] {
  const kept: Item[] = [];
  let start = 0;
  for (const item of items) {
    if (item.kind === 'row') {
      start = kept.length;
    }
    kept.push(item);
    if (item.kind === 'row-end' && kept.slice(start).every(isMark)) {
      kept.length = start;
    }
  }
  return kept;
}

/** The callout that opens a tab, if its first item with content is one. */
function openingCallout(tab: ParsedTab): Callout | undefined {
  const first = tab.items.find((item) => !isMark(item));
  return first?.kind === 'block' && first.block.kind === 'callout'
    ? first.block
    : undefined;
}

function isComponentPage(address: string): boolean {
  return address.startsWith('components/');
}

/**
 * Leaves out each baseline heading's part of a component page's tab. A part
 * can start in one row and end in another, so the rows' marks stay.
 */
function leaveOutBaselineParts(
  address: string,
  tab: ParsedTab,
  tabUrl: string,
  leftOut: PartLeftOut[],
): Item[] {
  const kept: Item[] = [];
  let cut: number | undefined;
  for (const item of tab.items) {
    if (isMark(item)) {
      kept.push(item);
      continue;
    }
    const heading =
      item.kind === 'block' && item.block.kind === 'heading'
        ? item.block
        : undefined;
    if (heading && cut != null && heading.level <= cut) {
      cut = undefined;
    }
    if (cut != null) {
      continue;
    }
    if (heading && isComponentPage(address) && BASELINE.test(heading.text)) {
      cut = heading.level;
      leftOut.push({
        what: `"${heading.text.replaceAll('\\', '')}" and its parts`,
        signal: 'a heading with the word baseline',
        tab: tab.name,
        url: item.anchor ? `${tabUrl}#${item.anchor}` : tabUrl,
      });
      continue;
    }
    kept.push(item);
  }
  return kept;
}

/**
 * A variant table without its `M3` column and the rows whose `M3 Expressive`
 * cell says _Not recommended_, or the table itself when it has no such columns.
 */
function expressiveTable(table: Table): Table | undefined {
  // The site writes some tables' heads in bold, and a cell holds its marks.
  const names = table.head.map((cell) => cell.replaceAll('**', '').trim());
  const m3 = names.indexOf('M3');
  const expressive = names.findIndex((name) => /^M3 Expressive$/iu.test(name));
  if (m3 < 0 || expressive < 0) {
    return undefined;
  }
  const keep = (_: string, x: number): boolean => x !== m3;
  return {
    kind: 'table',
    head: table.head.filter(keep),
    rows: table.rows
      .filter((row) => !/not recommended/iu.test(row[expressive] ?? ''))
      .map((row) => row.filter(keep)),
  };
}

function imageName(tab: string, n: number, url: string): string {
  const extension = /\.(png|jpe?g|gif|webp|svg)(?:$|[?#])/iu.exec(
    new URL(url).pathname,
  )?.[1];
  return `${tab}-${n}.${(extension ?? 'png').toLowerCase()}`;
}

function renderMedia(
  address: string,
  media: Media,
  name: string | undefined,
): string {
  const size =
    media.width && media.height
      ? `${media.width}×${media.height}`
      : 'size not given';
  const alt = escapeText(media.alt.replace(/\s+/gu, ' ').trim());
  if (media.kind === 'video') {
    return `Video: ${alt || 'no alt text'} — ${size}, <${media.url}>`;
  }
  return `![${alt}](<${media.url}>) — ${size}, \`just m3-spec-images ${address}\` → \`.m3-spec-cache/images/${address}/${name}\``;
}

function renderCaption(caption: Caption): string {
  const text = caption.label ? escapeText(caption.label) : '';
  const label = text
    ? `**${caption.link ? `[${text}](${caption.link})` : text}**`
    : '';
  const blocks = caption.blocks.map(renderBlock);
  return [label, ...blocks].filter(Boolean).join('\n\n');
}

/** The start of a token module's generated part, which the build reads. */
export function moduleMarker(module: TokenModule): string {
  return `<!-- m3-spec:tokens ${JSON.stringify(module)} -->`;
}

export const MODULE_END = '<!-- /m3-spec:tokens -->';

function renderMark(mark: Mark): string {
  switch (mark.kind) {
    case 'row':
      return '<!-- m3-spec:row -->';
    case 'cell':
      return `<!-- m3-spec:cell ${JSON.stringify({ share: mark.share })} -->`;
    case 'row-end':
    default:
      return '<!-- /m3-spec:row -->';
  }
}

function renderItems(address: string, tab: ParsedTab, tabUrl: string): string {
  const out: string[] = [];
  let images = 0;
  for (const item of tab.items) {
    switch (item.kind) {
      case 'row':
      case 'cell':
      case 'row-end':
        out.push(renderMark(item));
        break;
      case 'block':
        out.push(renderBlock(item.block));
        break;
      case 'media': {
        const name =
          item.media.kind === 'image'
            ? imageName(tab.slug, (images += 1), item.media.url)
            : undefined;
        out.push(renderMedia(address, item.media, name));
        if (item.caption) {
          out.push(renderCaption(item.caption));
        }
        break;
      }
      case 'module':
        // The build writes the module's table between the two markers.
        out.push(`${moduleMarker(item.module)}\n${MODULE_END}`);
        break;
      case 'status':
        out.push(
          `The status of this component on each platform is on the official page: <${tabUrl}>.`,
        );
        break;
      case 'snippet':
      default:
        out.push(
          `\`\`\`${item.language}\n${item.code.replace(/\n$/u, '')}\n\`\`\``,
        );
        break;
    }
  }
  return out.join('\n\n');
}

export const PRECEDENCE =
  'This is a copy. The official page wins wherever this copy differs.';

/** The opening words of a page's attribution paragraph, which `head()` writes. */
export const ATTRIBUTION = 'Material Design 3 content by Google LLC';

function head(
  converted: Common,
  release: string,
  pulled: string,
  leftOut: readonly PartLeftOut[],
): string {
  const lines = [
    `# ${escapeText(converted.title)}`,
    '',
    ...(converted.tabs.length === 1
      ? [`${PRECEDENCE} Official page: <${converted.tabs[0]!.url}>`]
      : [
          `${PRECEDENCE} Official pages:`,
          '',
          ...converted.tabs.map(
            (tab) => `- ${escapeText(tab.name)}: <${tab.url}>`,
          ),
        ]),
    '',
    `${ATTRIBUTION}, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release ${release}, pulled on ${pulled}.`,
  ];
  if (leftOut.length > 0) {
    lines.push(
      '',
      'Left out of this copy:',
      '',
      ...leftOut.map(
        (part) =>
          `- ${part.what}, ${part.tab} tab, ${part.signal} — <${part.url}>`,
      ),
    );
  }
  return lines.join('\n');
}

/** The replacement that a note names: its first link to a page of the site. */
function noteReplacement(
  page: string,
  noteHtml: string | undefined,
  site: SiteMap,
): PageLeftOut['replacement'] {
  const match = /<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/u.exec(noteHtml ?? '');
  if (!match) {
    return undefined;
  }
  const target = /\/pages\/([^/]+)/u.exec(match[1]!)?.[1];
  const address = target ? site.get(target)?.address : undefined;
  return address
    ? { name: match[2]!.replace(/<[^>]+>/gu, ''), address }
    : refuse(page, `the replacement link \`${match[1]}\` to no known page`);
}

/**
 * Converts one content file. `site` maps every known page's content slug to
 * its address, so that a link to it goes to the copy or to its official page.
 */
export function convertPage(source: PageSource, site: SiteMap): Conversion {
  const { address, release, pulled } = source;
  const raw = record(address, source.content, 'a content file');
  checkFields(address, raw, FIELDS.page, 'page');

  const unknownLinks: string[] = [];
  const hidden = { sections: 0, blocks: 0 };
  const context: HtmlContext = {
    page: address,
    link: (href) =>
      rewriteLink(href, address, site, (_, absolute) => {
        unknownLinks.push(absolute);
      }),
  };

  // A page that a ruling leaves out gives the copy its record only, so its
  // blocks aren't read and refuse nothing.
  const ruling = LEFT_OUT_PAGES.find((entry) => entry.address === address);
  const tabs: ParsedTab[] = [];
  const noteHtml: Array<string | undefined> = [];
  for (const rawSection of array(address, raw, 'sections')) {
    const section = record(address, rawSection, 'a section');
    checkFields(address, section, FIELDS.section, 'section');
    if (section['isVisible'] === false) {
      hidden.sections += 1;
      continue;
    }
    const name = plainText(address, string(section, 'name') ?? '');
    const items: Item[] = [];
    let firstHtml: string | undefined;
    const blocks = ruling ? [] : array(address, section, 'contentBlocks');
    for (const rawBlock of blocks) {
      const block = record(address, rawBlock, 'a block');
      checkFields(address, block, FIELDS.block, 'block');
      if (block['isHidden'] === true) {
        hidden.blocks += 1;
      }
      const anchor = string(block, 'pageContentBlockCanonId');
      const chunks = array(address, block, 'contentChunks');
      const isRow = block['isHidden'] !== true && chunks.length > 1;
      if (isRow) {
        items.push({ kind: 'row' });
      }
      for (const rawChunk of chunks) {
        const chunk = record(address, rawChunk, 'a chunk');
        if (block['isHidden'] === true) {
          checkFields(address, chunk, FIELDS.chunk, 'chunk');
          continue;
        }
        firstHtml ??= string(chunk, 'htmlValue');
        if (isRow) {
          items.push({ kind: 'cell', share: cellShare(address, chunk) });
        }
        parseChunk(address, chunk, context, anchor, items);
      }
      if (isRow) {
        items.push({ kind: 'row-end' });
      }
    }
    tabs.push({ name, slug: tabSlug(name), items });
    noteHtml.push(firstHtml);
  }

  const multiTab = tabs.length > 1;
  const common: Common = {
    address,
    slug: string(raw, 'slug') ?? '',
    // The site's heading is `headerTitle` where the page has one.
    title: plainText(
      address,
      string(raw, 'headerTitle') ?? string(raw, 'title') ?? '',
    ),
    tabs: tabs.map((tab) => ({
      name: tab.name,
      url: officialAddress(address, multiTab ? tab.slug : undefined),
    })),
    updated: string(raw, 'updatedTimestamp') ?? '',
    latestChunk: latestChunk(raw),
  };

  if (ruling) {
    return {
      ...common,
      kind: 'left-out',
      reason: `left out by the owner's ruling (${ruling.question}): ${ruling.reason}`,
      replacement: { name: ruling.replacement, address: ruling.replacement },
    };
  }

  const opening = tabs.map(openingCallout);
  const notRecommended = opening.map(
    (callout) =>
      callout?.note === true && NO_LONGER_RECOMMENDED.test(callout.text),
  );
  if (isComponentPage(address) && notRecommended.some(Boolean)) {
    if (!notRecommended.every(Boolean)) {
      refuse(
        address,
        'a "no longer recommended" note that opens some of its tabs and not all',
      );
    }
    const reason = opening[0]!.text.replaceAll('\\', '');
    const replacement = noteReplacement(address, noteHtml[0], site);
    // The reason and the replacement go into `index.md`.
    scan(address, `${reason}\n${replacement?.name ?? ''}`);
    return { ...common, kind: 'left-out', reason, replacement };
  }

  const leftOut: PartLeftOut[] = [];
  const unruled: Unruled[] = [];
  const parts: string[] = [];
  for (const [i, tab] of tabs.entries()) {
    const tabUrl = common.tabs[i]!.url;
    const items = dropEmptyRows(
      leaveOutBaselineParts(address, tab, tabUrl, leftOut),
    ).map((item): Item => {
      if (item.kind !== 'block' || item.block.kind !== 'table') {
        return item;
      }
      const table = expressiveTable(item.block);
      if (!table) {
        return item;
      }
      const dropped = item.block.rows.length - table.rows.length;
      leftOut.push({
        what: `the M3 column of a variant table${dropped > 0 ? `, and the ${dropped} ${dropped === 1 ? 'row' : 'rows'} marked Not recommended` : ''}`,
        signal: 'an M3 and an M3 Expressive column',
        tab: tab.name,
        url: item.anchor ? `${tabUrl}#${item.anchor}` : tabUrl,
      });
      return { ...item, block: table };
    });
    for (const item of items) {
      if (item.kind !== 'block') {
        continue;
      }
      const { block } = item;
      if (block.kind === 'callout' && NO_LONGER_RECOMMENDED.test(block.text)) {
        unruled.push({
          tab: tab.name,
          signal: 'a "no longer recommended" note',
          text: block.text.replaceAll('\\', ''),
        });
      }
    }
    const body = renderItems(address, { ...tab, items }, tabUrl);
    parts.push(
      multiTab || tab.name !== 'Tab 1'
        ? `## ${escapeText(tab.name)}\n\n${body}`
        : body,
    );
  }

  // The site shows the lead whatever `isDescriptionVisible` says.
  const lead = string(raw, 'description');
  const description = lead && plainText(address, lead);
  const markdown = [
    head(common, release, pulled, leftOut),
    ...(description ? [escapeText(description)] : []),
    ...parts,
  ]
    .filter(Boolean)
    .join('\n\n')
    .concat('\n');

  scan(address, markdown);

  return {
    ...common,
    kind: 'page',
    markdown,
    leftOut,
    unruled,
    hidden,
    unknownLinks,
  };
}

export { SITE };
