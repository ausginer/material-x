import { describe, expect, it } from 'vitest';
import files from '../files.json' with { type: 'json' };
import { nextFrame } from './browser.ts';

// An element that reads a private custom property which its host doesn't
// always declare takes the value of any ancestor that declares the same name,
// so the components around it change how it draws (#217). Each element
// declares on its host, unconditionally, every private custom property that its
// adopted stylesheets read.

/** The private custom properties that are exactly `names`. */
function exactly(...names: readonly string[]): RegExp {
  return new RegExp(`^(?:${names.join('|')})$`, 'u');
}

/** The `--_menu-item-` tokens, which `mx-menu` declares on its host. */
const MENU_ITEM_TOKENS = /^--_menu-item-/u;
const MENU_ITEM_REASON =
  'mx-menu declares its items’ tokens on its host, and its items inherit them';

/**
 * The private custom properties that an element reads from an ancestor on
 * purpose, by element, with the reason.
 */
const INHERITED: Readonly<
  Record<string, ReadonlyArray<readonly [names: RegExp, reason: string]>>
> = {
  'mx-menu-item': [[MENU_ITEM_TOKENS, MENU_ITEM_REASON]],
  'mx-fab-menu-item': [
    [
      /^--_fab-menu-/u,
      'mx-fab-menu declares its items’ tokens and motion on its host and gives each item its place in the opening, and its items inherit them (repo:RD-196)',
    ],
  ],
  // The select's menu is an `mx-menu`, which the options are slotted into.
  'mx-option': [[MENU_ITEM_TOKENS, MENU_ITEM_REASON]],
  'mx-navigation-item': [
    [
      exactly(
        '--_active-indicator-height',
        '--_active-indicator-icon-label-space',
        '--_active-indicator-leading-space',
        '--_active-indicator-trailing-space',
        '--_active-indicator-width',
        '--_badge-align',
        '--_badge-area',
        '--_badge-position',
        '--_badge-slot-position',
        '--_badge-space',
        '--_container-between-space',
        '--_indicator-align',
        '--_indicator-end-track',
        '--_item-active-focused-state-layer-color',
        '--_item-active-hovered-state-layer-color',
        '--_item-active-icon-color',
        '--_item-active-indicator-color',
        '--_item-active-indicator-shape',
        '--_item-active-label-text-color',
        '--_item-active-label-text-weight',
        '--_item-active-pressed-state-layer-color',
        '--_item-container-height',
        '--_item-focused-state-layer-opacity',
        '--_item-hovered-state-layer-opacity',
        '--_item-icon-size',
        '--_item-inactive-focused-state-layer-color',
        '--_item-inactive-hovered-state-layer-color',
        '--_item-inactive-icon-color',
        '--_item-inactive-label-text-color',
        '--_item-inactive-pressed-state-layer-color',
        '--_item-pressed-state-layer-opacity',
        '--_label-text-font-font-name',
        '--_label-text-font-font-size',
        '--_label-text-font-font-tracking',
        '--_label-text-font-font-weight',
        '--_label-text-font-line-height',
        '--_padding-inline',
      ),
      'mx-navigation-bar and mx-navigation-rail declare their items’ tokens on their hosts, and their items inherit them',
    ],
  ],
  ...Object.fromEntries(
    [
      'mx-button',
      'mx-link-button',
      'mx-switch-button',
      'mx-icon-button',
      'mx-link-icon-button',
      'mx-switch-icon-button',
      'mx-fab',
      'mx-link-fab',
    ].map((name) => [
      name,
      [
        [
          /^--_toolbar-/u,
          'a toolbar declares its colors, its FAB values and its items’ targets on its host, on the floating toolbar’s container or on its items, and a button or a FAB with no color of its own reads them (repo:RD-199)',
        ],
      ],
    ]),
  ),
  ...Object.fromEntries(
    [
      'mx-carousel-item',
      'mx-carousel-button-item',
      'mx-carousel-link-item',
    ].map((name) => [
      name,
      [
        [
          exactly('--_carousel-padding'),
          'an item holds its box at the inline padding of the carousel around it',
        ],
        [
          exactly('--_rearrange', '--_rearrange-speed'),
          'the carousel moves all its items to their new places by one spring',
        ],
      ],
    ]),
  ),
  ...Object.fromEntries(
    ['mx-list-item', 'mx-list-button-item', 'mx-list-link-item'].map((name) => [
      name,
      [
        [
          exactly('--_drag-duration', '--_drag-easing'),
          'the item’s lift transition follows the drag timing of the list around it',
        ],
      ],
    ]),
  ),
};

/**
 * The private custom properties that every element reads from the document on
 * purpose, with the reason.
 */
const FROM_DOCUMENT: ReadonlyArray<readonly [names: RegExp, reason: string]> = [
  [
    exactly('--_motion'),
    'the reduced-motion multiplier is set on the document’s root, and every element inherits it (repo:RD-153)',
  ],
];

// Every element that the package defines, with no list to edit: the define
// calls of the package's runtime entrypoints are recorded.
const names: string[] = [];
const defineElement = customElements.define.bind(customElements);
customElements.define = (name, ...rest) => {
  names.push(name);
  defineElement(name, ...rest);
};

const modules = import.meta.glob('../src/*/*.ts');

await Promise.all(
  files.runtime.map(async (entry) => await modules[`../src/${entry}.ts`]!()),
);
customElements.define = defineElement;

const READ = /var\(\s*(--_[\w-]+)/gu;

/**
 * The private custom properties that `element`'s adopted stylesheets read and
 * that no `:host` rule of them declares outside a condition.
 */
function readUndeclared(element: Element): readonly string[] {
  const read = new Set<string>();
  const declared = new Set<string>();

  const visit = (rules: CSSRuleList, isUnconditional: boolean) => {
    for (const rule of rules) {
      if (rule instanceof CSSLayerBlockRule) {
        visit(rule.cssRules, isUnconditional);
        continue;
      }

      for (const [, name] of rule.cssText.matchAll(READ)) {
        read.add(name!);
      }

      if (
        isUnconditional &&
        rule instanceof CSSStyleRule &&
        rule.selectorText === ':host'
      ) {
        for (const name of rule.style) {
          declared.add(name);
        }
      }
    }
  };

  for (const sheet of element.shadowRoot?.adoptedStyleSheets ?? []) {
    visit(sheet.cssRules, true);
  }

  const inherited = [...FROM_DOCUMENT, ...(INHERITED[element.localName] ?? [])];

  return [...read]
    .filter(
      (name) =>
        !declared.has(name) && !inherited.some(([names]) => names.test(name)),
    )
    .sort();
}

describe('private custom properties (#217)', () => {
  it('should find the elements of the package', () => {
    expect(names.length).toBeGreaterThan(0);
  });

  it.each(names)(
    'should declare on the host of %s every private custom property that its stylesheets read, unconditionally',
    (name) => {
      const element = document.createElement(name);

      expect(
        readUndeclared(element),
        `${name} reads these private custom properties and doesn't declare them on :host outside a condition, so it takes an ancestor's values`,
      ).toEqual([]);
    },
  );
});

/**
 * The properties that an element doesn't inherit and that a component draws
 * with its private custom properties: none of them changes with the container
 * except through those properties.
 */
const DRAWN = [
  'opacity',
  'background-color',
  'box-shadow',
  'border-top-width',
  'border-bottom-width',
  'margin-inline-start',
  'margin-inline-end',
  'column-gap',
] as const;

/** What `host` draws: {@link DRAWN} of each element of its shadow tree. */
function drawn(host: Element): readonly string[] {
  return [host, ...host.shadowRoot!.querySelectorAll('*')].flatMap(
    (element, index) =>
      ['', '::before', '::after'].map((pseudo) => {
        const style = getComputedStyle(element, pseudo || undefined);

        return `${index}${pseudo} ${DRAWN.map((name) => style.getPropertyValue(name)).join(' ')}`;
      }),
  );
}

type Container = Readonly<{
  name: string;
  /** Builds the container, and returns the element that `content` goes in. */
  create: () => HTMLElement;
}>;

/** A list item whose level is a lifted one, as its drag state gives it. */
function liftedListItem(): HTMLElement {
  const list = document.createElement('mx-list');
  const item = document.createElement('mx-list-item');
  item.textContent = 'Item';
  item.style.setProperty('--_level', '4');
  list.append(item);
  document.body.append(list);

  return item;
}

function inContainer(name: string, attributes = ''): () => HTMLElement {
  return () => {
    const template = document.createElement('template');
    template.innerHTML = `<${name} ${attributes}></${name}>`;
    const container = template.content.firstElementChild as HTMLElement;
    document.body.append(container);

    return container;
  };
}

type Case = Readonly<{
  content: string;
  containers: readonly Container[];
  /** The slot of the container that the content goes in. */
  slot?: string;
}>;

const CASES: readonly Case[] = [
  {
    content: '<mx-button>Button</mx-button>',
    containers: [{ name: 'a lifted list item', create: liftedListItem }],
    slot: 'trail',
  },
  {
    content: '<mx-checkbox></mx-checkbox>',
    containers: [
      { name: 'a list item', create: inContainer('mx-list-item') },
      { name: 'a text field', create: inContainer('mx-text-field') },
      { name: 'a top app bar', create: inContainer('mx-top-app-bar') },
    ],
    slot: 'trail',
  },
  {
    content: '<mx-text-field></mx-text-field>',
    containers: [
      { name: 'a text field', create: inContainer('mx-text-field') },
      {
        name: 'a disabled text field',
        create: inContainer('mx-text-field', 'disabled'),
      },
    ],
    slot: 'trail',
  },
  {
    content:
      '<mx-list><mx-list-button-item>Item</mx-list-button-item><mx-list-link-item href="#">Item</mx-list-link-item></mx-list>',
    containers: [
      {
        name: 'a disabled text field',
        create: inContainer('mx-text-field', 'disabled'),
      },
    ],
    slot: 'trail',
  },
];

/** The content's element, connected in `parent`. */
function place(content: string, parent: HTMLElement, slot?: string): Element {
  const template = document.createElement('template');
  template.innerHTML = content;
  const element = template.content.firstElementChild!;

  if (slot) {
    element.setAttribute('slot', slot);
  }

  parent.append(element);

  return element;
}

/** What the content's element and each custom element in it draw. */
function drawnTree(root: Element): readonly string[] {
  return [root, ...root.querySelectorAll('*')]
    .filter((element) => element.shadowRoot)
    .flatMap(drawn);
}

describe.each(CASES)(
  '$content in a container (#217)',
  ({ content, containers, slot }) => {
    it.each(containers)(
      'should draw in $name as it does alone',
      async ({ create }) => {
        const alone = place(content, document.body);
        const contained = place(content, create(), slot);
        await nextFrame();

        expect(drawnTree(contained)).toEqual(drawnTree(alone));
      },
    );
  },
);
