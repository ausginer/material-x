/**
 * PROTOTYPE P1 of `repo:RD-143` (#570): renders `mx-link-button` and
 * `mx-navigation-item` as a declarative shadow root, in Node, without a DOM.
 *
 * The render reads the templates and the sheets that the package's build
 * compiles, from the same modules that the elements import, under a shim of
 * the two DOM calls that those modules make at evaluation:
 * `document.createElement('template')` and `new CSSStyleSheet()`. No element's
 * module imports this entry.
 *
 * The root's own copy of the sheets matches the host's custom states before
 * the upgrade through a marker attribute, `data-mx-state`, on the host: each
 * `:state(name)` of the copy reads `[data-mx-state~="name"]`. The upgrade
 * removes the copy with the declarative root's other children, and the adopted
 * sheets read the custom states again. The marker stays on the host, unread.
 */

type TemplateModule = Readonly<{ default: { innerHTML: string } }>;
type SheetModule = Readonly<{ default: { text: string } | string }>;

type Spec = Readonly<{
  /** The template's module, as the package's build compiles it. */
  template: () => Promise<unknown>;
  /** The sheets' modules, in the order in which the element adopts them. */
  sheets: ReadonlyArray<() => Promise<unknown>>;
  /** The modules that register custom properties that the sheets read. */
  registrations?: ReadonlyArray<() => Promise<unknown>>;
  /** The custom states that the host has from its attributes and context. */
  states: (
    attributes: PrerenderAttributes,
    context: PrerenderContext,
  ) => readonly string[];
  /** The anchor's attributes, as the element's script writes them. */
  anchor: (attributes: PrerenderAttributes) => PrerenderAttributes;
}>;

/** A host's attributes, by name. A boolean attribute's value is `''`. */
export type PrerenderAttributes = Readonly<Record<string, string>>;

/** A container whose sheet styles the elements that it slots. */
export type PrerenderContainer = 'mx-navigation-rail' | 'mx-navigation-bar';

/**
 * What the element reads from its container, which its attributes don't say:
 * the container's tag and its attributes as the page renders them. A
 * navigation item's layout is `horizontal` in an expanded rail or a bar with
 * `layout="horizontal"`, and `vertical` otherwise.
 */
export type PrerenderContext = Readonly<{
  container?: PrerenderContainer;
  containerAttributes?: PrerenderAttributes;
}>;

/**
 * Where the root's styles come from: `inline`, a `<style>` with the sheets'
 * text in each root, or `link`, a `<link rel="stylesheet">` to `href(tag)`,
 * whose text {@link prerenderStylesheet} gives.
 */
export type PrerenderStyles =
  | 'inline'
  | Readonly<{ link: (tag: PrerenderTag) => string }>;

export type PrerenderOptions = Readonly<{
  styles?: PrerenderStyles;
  context?: PrerenderContext;
}>;

/** A rendered element: the marker for its host, and its root's HTML. */
export type Prerendered = Readonly<{
  /** Attributes to add to the host. */
  attributes: PrerenderAttributes;
  /** The `<template shadowrootmode>`, the host's first child. */
  html: string;
}>;

/** `aria-*` attributes, which `useARIA` writes to the anchor. */
function ariaOf(attributes: PrerenderAttributes): PrerenderAttributes {
  return Object.fromEntries(
    Object.entries(attributes).filter(([name]) => name.startsWith('aria-')),
  );
}

function linkOf(attributes: PrerenderAttributes): PrerenderAttributes {
  const { href, target } = attributes;

  return {
    ...(href === undefined ? {} : { href }),
    ...(target === undefined ? {} : { target }),
  };
}

/** The elements that the prototype renders. */
export type PrerenderTag = 'mx-link-button' | 'mx-navigation-item';

const SPECS: Readonly<Record<PrerenderTag, Spec>> = {
  'mx-link-button': {
    template: async () =>
      await import('../button/link-button.tpl.html', {
        with: { type: 'html' },
      }),
    // `useButtonCore`'s order, then the link button's, then `useCore`'s.
    sheets: [
      async () =>
        await import('../button/styles/shape/main.css.ts', {
          with: { type: 'css' },
        }),
      async () =>
        await import('../button/styles/default/main.css.ts', {
          with: { type: 'css' },
        }),
      async () =>
        await import('../core/styles/elevation/elevation.css.ts', {
          with: { type: 'css' },
        }),
      async () =>
        await import('../core/styles/focus/focus.css.ts', {
          with: { type: 'css' },
        }),
      async () =>
        await import('../core/styles/press-target/press-target.css.ts', {
          with: { type: 'css' },
        }),
      async () =>
        await import('../button/styles/size/main.css.ts', {
          with: { type: 'css' },
        }),
      async () =>
        await import('../button/styles/elevated/main.css.ts', {
          with: { type: 'css' },
        }),
      async () =>
        await import('../button/styles/outlined/main.css.ts', {
          with: { type: 'css' },
        }),
      async () =>
        await import('../button/styles/text/main.css.ts', {
          with: { type: 'css' },
        }),
      async () =>
        await import('../button/styles/tonal/main.css.ts', {
          with: { type: 'css' },
        }),
      async () =>
        await import('../button/styles/default/disabled.css.ts', {
          with: { type: 'css' },
        }),
      async () =>
        await import('../core/styles/host/host.css.ts', {
          with: { type: 'css' },
        }),
      // `useRipple` pushes the ripple's sheet after the others.
      async () =>
        await import('../core/animations/ripple/styles/main.css.ts', {
          with: { type: 'css' },
        }),
    ],
    registrations: [
      async () => await import('../core/styles/elevation/elevation.runtime.ts'),
    ],
    states: (attributes) => [
      ...['color', 'size', 'shape'].flatMap((name) =>
        attributes[name] ? [attributes[name]] : [],
      ),
      ...('disabled' in attributes ? ['disabled'] : []),
    ],
    anchor: (attributes) =>
      'disabled' in attributes
        ? { ...ariaOf(attributes), role: 'link', 'aria-disabled': 'true' }
        : { ...linkOf(attributes), ...ariaOf(attributes) },
  },
  'mx-navigation-item': {
    template: async () =>
      await import('../navigation/navigation-item.tpl.html', {
        with: { type: 'html' },
      }),
    sheets: [
      async () =>
        await import('../navigation/styles/item/main.css.ts', {
          with: { type: 'css' },
        }),
      async () =>
        await import('../core/styles/host/host.css.ts', {
          with: { type: 'css' },
        }),
      // `useRipple` pushes the ripple's sheet after the others.
      async () =>
        await import('../core/animations/ripple/styles/main.css.ts', {
          with: { type: 'css' },
        }),
    ],
    states: (attributes, { container, containerAttributes = {} }) => [
      (container === 'mx-navigation-rail' &&
        'expanded' in containerAttributes) ||
      (container === 'mx-navigation-bar' &&
        containerAttributes['layout'] === 'horizontal')
        ? 'horizontal'
        : 'vertical',
      ...('selected' in attributes ? ['selected'] : []),
    ],
    anchor: (attributes) => ({
      ...linkOf(attributes),
      ...('selected' in attributes ? { 'aria-current': 'page' } : {}),
      ...ariaOf(attributes),
    }),
  },
};

type Assets = Readonly<{ template: string; css: string; properties: string }>;

type PropertyDefinition = Readonly<{
  name: string;
  syntax?: string;
  inherits: boolean;
  initialValue?: string;
}>;

const assets = new Map<PrerenderTag, Promise<Assets>>();

/**
 * Runs `evaluate` under a shim of the DOM calls that the built modules make
 * at evaluation, and gives the custom properties that they register.
 */
async function shimmed<T>(
  evaluate: () => Promise<T>,
): Promise<readonly [T, readonly PropertyDefinition[]]> {
  const scope = globalThis as Record<string, unknown>;
  const saved = {
    document: scope['document'],
    sheet: scope['CSSStyleSheet'],
    css: scope['CSS'],
  };
  const properties: PropertyDefinition[] = [];

  scope['document'] ??= {
    createElement: () => ({ innerHTML: '' }),
  };
  scope['CSSStyleSheet'] ??= class {
    text = '';

    replaceSync(text: string): void {
      this.text = text;
    }
  };
  scope['CSS'] ??= {
    registerProperty: (definition: PropertyDefinition) =>
      properties.push(definition),
  };

  try {
    return [await evaluate(), properties];
  } finally {
    // An absent global stays absent: `'document' in globalThis` is how code
    // tells a browser from Node.
    for (const [name, value] of [
      ['document', saved.document],
      ['CSSStyleSheet', saved.sheet],
      ['CSS', saved.css],
    ] as const) {
      if (value === undefined) {
        Reflect.deleteProperty(scope, name);
      } else {
        scope[name] = value;
      }
    }
  }
}

function textOf(module: unknown): string {
  const { default: sheet } = module as SheetModule;

  return typeof sheet === 'string' ? sheet : sheet.text;
}

/** Reads the text of a template and its sheets from their built modules. */
async function load(spec: Spec): Promise<Assets> {
  const [[template, ...sheets], properties] = await shimmed(
    async () =>
      await Promise.all([
        spec.template(),
        ...spec.sheets.map(async (sheet) => await sheet()),
        ...(spec.registrations ?? []).map(async (module) => await module()),
      ]),
  );

  return {
    template: (template as TemplateModule).default.innerHTML,
    css: sheets.slice(0, spec.sheets.length).map(textOf).join('\n'),
    properties: properties
      .map(
        ({ name, syntax = '*', inherits, initialValue }) =>
          `@property ${name}{syntax:"${syntax}";inherits:${inherits}${
            initialValue === undefined ? '' : `;initial-value:${initialValue}`
          }}`,
      )
      .join(''),
  };
}

const CONTAINER_SHEETS: Readonly<
  Record<PrerenderContainer, () => Promise<unknown>>
> = {
  'mx-navigation-rail': async () =>
    await import('../navigation/styles/rail/main.css.ts', {
      with: { type: 'css' },
    }),
  'mx-navigation-bar': async () =>
    await import('../navigation/styles/bar/main.css.ts', {
      with: { type: 'css' },
    }),
};

const containerSheets = new Map<PrerenderContainer, Promise<string>>();

async function containerSheetOf(
  container: PrerenderContainer,
): Promise<string> {
  let pending = containerSheets.get(container);

  if (!pending) {
    pending = shimmed(CONTAINER_SHEETS[container]).then(([module]) =>
      textOf(module),
    );
    containerSheets.set(container, pending);
  }

  return await pending;
}

/** Whether a host with `attributes` matches `condition`, `[a]`, `[a=v]` or `:not(…)`. */
function matchesHost(
  condition: string,
  attributes: PrerenderAttributes,
): boolean {
  if (condition === '') {
    return true;
  }

  const negated = /^:not\((.*)\)$/u.exec(condition);

  if (negated) {
    return !matchesHost(negated[1]!, attributes);
  }

  const attribute = /^\[([\w-]+)(?:=['"]?([^'"\]]*)['"]?)?\]$/u.exec(condition);

  if (!attribute) {
    return false;
  }

  const [, name = '', value] = attribute;

  return value === undefined ? name in attributes : attributes[name] === value;
}

/**
 * What a container's sheet gives a slotted `tag` before the container
 * upgrades, as declarations for the element's own `:host`: the declarations
 * of the rules for `::slotted(tag)`, and the custom properties of the
 * container's `:host`, which those read, both for the container's attributes.
 * The sheet is the build's minified CSS, whose nesting this walks; a rule in
 * an at-rule is left out.
 */
function fromContainer(
  css: string,
  tag: PrerenderTag,
  attributes: PrerenderAttributes,
): string {
  const rule = new RegExp(
    `^(?::host(?:\\((.*?)\\))?)?(\\s*::slotted\\(${tag}\\))?$`,
    'u',
  );
  const stack: string[] = [];
  const declarations: string[] = [];
  let text = '';

  const flush = (): void => {
    const declaration = text.trim();
    text = '';

    if (declaration === '' || stack.some((part) => part.startsWith('@'))) {
      return;
    }

    const selector = stack.reduce((parent, part) =>
      part.includes('&') ? part.replaceAll('&', parent) : `${parent} ${part}`,
    );
    const match = rule.exec(selector);

    if (
      match &&
      selector !== '' &&
      matchesHost(match[1] ?? '', attributes) &&
      (match[2] !== undefined || declaration.startsWith('--'))
    ) {
      declarations.push(declaration);
    }
  };

  for (const char of css) {
    if (char === '{') {
      stack.push(text.trim());
      text = '';
    } else if (char === ';') {
      flush();
    } else if (char === '}') {
      flush();
      stack.pop();
    } else {
      text += char;
    }
  }

  return declarations.length > 0 ? `:host{${declarations.join(';')}}` : '';
}

async function assetsOf(tag: PrerenderTag): Promise<Assets> {
  let pending = assets.get(tag);

  if (!pending) {
    pending = load(SPECS[tag]);
    assets.set(tag, pending);
  }

  return await pending;
}

/** The sheets' text, with each `:state(name)` read from the host's marker. */
function forRoot(css: string): string {
  return css.replaceAll(
    /:state\(([\w-]+)\)/gu,
    (_, name: string) => `[data-mx-state~="${name}"]`,
  );
}

function escapeAttribute(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;');
}

function attributesText(attributes: PrerenderAttributes): string {
  return Object.entries(attributes)
    .map(([name, value]) =>
      value === '' ? ` ${name}` : ` ${name}="${escapeAttribute(value)}"`,
    )
    .join('');
}

/**
 * The `@property` rules of the custom properties that the elements' scripts
 * register, for the document's styles: a shadow tree's `@property` is ignored,
 * so the roots' copy can't carry them. A module registers on its first
 * evaluation only, so this reads the registrations once per process.
 */
export async function prerenderProperties(
  tags: readonly PrerenderTag[],
): Promise<string> {
  const all = await Promise.all(tags.map(async (tag) => await assetsOf(tag)));

  return [...new Set(all.map(({ properties }) => properties))].join('');
}

/** The text of the stylesheet that a `link` root reads. */
export async function prerenderStylesheet(tag: PrerenderTag): Promise<string> {
  return forRoot((await assetsOf(tag)).css);
}

/**
 * Renders `tag` with `attributes`, the host's own attributes, as a declarative
 * shadow root that holds the element's anchor.
 */
export async function prerender(
  tag: PrerenderTag,
  attributes: PrerenderAttributes,
  { styles = 'inline', context = {} }: PrerenderOptions = {},
): Promise<Prerendered> {
  const spec = SPECS[tag];
  const { template, css } = await assetsOf(tag);
  const { container, containerAttributes = {} } = context;
  // The container's part depends on its attributes, so it is inline in either
  // delivery.
  const contained = container
    ? fromContainer(await containerSheetOf(container), tag, containerAttributes)
    : '';
  const style =
    (styles === 'inline'
      ? `<style>${forRoot(css)}</style>`
      : `<link rel="stylesheet" href="${escapeAttribute(styles.link(tag))}">`) +
    (contained ? `<style>${contained}</style>` : '');
  // The template's first tag is the anchor, `<a class=host part=impl>`.
  const root = template.replace(
    /^<a\b([^>]*)>/u,
    (_, own: string) => `<a${own}${attributesText(spec.anchor(attributes))}>`,
  );

  return {
    attributes: { 'data-mx-state': spec.states(attributes, context).join(' ') },
    html: `<template shadowrootmode="open" shadowrootdelegatesfocus>${style}${root}</template>`,
  };
}
