import { internals, type ControlledElement } from '@ydinjs/core/element.js';
import { afterEach, describe, expect, it } from 'vitest';
import '../src/button-group/button-group.ts';
import '../src/button-group/connected-button-group.ts';
import '../src/button/icon-button.ts';
import '../src/button/switch-button.ts';
import '../src/carousel/carousel-button-item.ts';
import '../src/carousel/carousel.ts';
import '../src/chip/chip-set.ts';
import '../src/chip/filter-chip.ts';
import '../src/list/list-item.ts';
import '../src/list/sortable-list.ts';
import '../src/navigation/navigation-bar.ts';
import '../src/navigation/navigation-item.ts';
import '../src/tabs/link-tab.ts';
import '../src/tabs/link-tabs.ts';
import '../src/tabs/tab-panel.ts';
import '../src/tabs/tab.ts';
import '../src/tabs/tabs.ts';
import '../src/select/option.ts';
import '../src/select/select.ts';
import '../src/toolbar/docked-toolbar.ts';
import '../src/toolbar/floating-toolbar.ts';
import { nextFrame } from './browser.ts';

// PC-T11 (`repo:RD-126` properties 3 and 4): every sequence of one to three
// moves of a child X within one task. X starts held by A, a parent in the
// document. B is a parent of the same link that isn't in the document, C a
// second parent in the document, and N a plain element in the document. After
// the task, X has the values and the registrations of the parent whose slot
// it is assigned to, or none, and a change of each parent's value reaches X
// from that parent alone. The row computes that parent from where the
// sequence put X and from X's `slot` attribute.

const DESCRIPTION = 'Use the arrow keys to move';

type ParentName = 'A' | 'B' | 'C';
type Place = ParentName | 'N' | null;

type Operation =
  | 'into A'
  | 'into B'
  | 'into C'
  | 'into N'
  | 'remove'
  | 'slot off'
  | 'slot on'
  | 'B into the document'
  | "A's value";

type Fixture = {
  readonly parents: Readonly<Record<ParentName, HTMLElement>>;
  readonly n: HTMLElement;
  readonly x: HTMLElement;
  /** A child of each parent, and an element in N, that never moves. */
  readonly references: Readonly<Record<ParentName | 'N', HTMLElement | null>>;
  readonly holder: () => ParentName | null;
  readonly run: (operation: Operation) => void;
};

type Link = Readonly<{
  name: string;
  /** A in the document with X first; B out of it; C in it. */
  parents: Readonly<Record<ParentName, string>>;
  /** N's content. */
  n: string;
  /** The slot of the parent that takes the children, or the default one. */
  slot?: string;
  /** What a child shows of its parent's values. */
  observe: (child: HTMLElement) => unknown;
  /** What X should show, held by `holder` or by none. */
  expected?: (fixture: Fixture, holder: ParentName | null) => unknown;
  /** Changes a parent's value, which then reaches its children. */
  change?: (parent: HTMLElement) => void;
  /** The parents whose ends are checked. */
  connected?: readonly ParentName[];
}>;

const SIZES = ['xsmall', 'medium', 'large', 'xlarge'];

const LINKS: readonly Link[] = [
  {
    name: 'the button groups and their members',
    parents: {
      A: '<mx-connected-button-group size="xsmall"><mx-switch-button value="x">X</mx-switch-button><mx-switch-button value="a">A</mx-switch-button></mx-connected-button-group>',
      // B's member is hidden, so X moved into B is both of B's ends.
      B: '<mx-connected-button-group size="medium"><mx-switch-button value="b" hidden>B</mx-switch-button></mx-connected-button-group>',
      C: '<mx-button-group size="large"><mx-switch-button value="c">C</mx-switch-button></mx-button-group>',
    },
    n: '<mx-switch-button value="n">N</mx-switch-button>',
    observe: (child) =>
      SIZES.filter((size) => child.matches(`:state(${size})`)),
    change(parent) {
      parent.setAttribute('size', 'xlarge');
    },
    connected: ['A', 'B'],
  },
  {
    name: 'the navigation bar and its items',
    parents: {
      A: '<mx-navigation-bar layout="horizontal"><mx-navigation-item href="#x">X</mx-navigation-item><mx-navigation-item href="#a">A</mx-navigation-item></mx-navigation-bar>',
      B: '<mx-navigation-bar layout="horizontal"><mx-navigation-item href="#b">B</mx-navigation-item></mx-navigation-bar>',
      C: '<mx-navigation-bar><mx-navigation-item href="#c">C</mx-navigation-item></mx-navigation-bar>',
    },
    n: '<mx-navigation-item href="#n">N</mx-navigation-item>',
    observe: (child) => child.matches(':state(layout-horizontal)'),
    change(parent) {
      if (parent.hasAttribute('layout')) {
        parent.removeAttribute('layout');
      } else {
        parent.setAttribute('layout', 'horizontal');
      }
    },
  },
  {
    name: 'the tabs and their tabs',
    parents: {
      A: '<mx-tabs variant="secondary"><mx-tab>X</mx-tab><mx-tab>A</mx-tab></mx-tabs>',
      B: '<mx-tabs variant="secondary"><mx-tab>B</mx-tab></mx-tabs>',
      C: '<mx-tabs><mx-tab>C</mx-tab></mx-tabs>',
    },
    n: '<mx-tab>N</mx-tab>',
    observe: (child) => child.matches(':state(tabs-secondary)'),
    change(parent) {
      if (parent.hasAttribute('variant')) {
        parent.removeAttribute('variant');
      } else {
        parent.setAttribute('variant', 'secondary');
      }
    },
  },
  {
    name: 'the link tabs and their tabs',
    parents: {
      A: '<mx-link-tabs variant="secondary"><mx-link-tab href="#x">X</mx-link-tab><mx-link-tab href="#a">A</mx-link-tab></mx-link-tabs>',
      B: '<mx-link-tabs variant="secondary"><mx-link-tab href="#b">B</mx-link-tab></mx-link-tabs>',
      C: '<mx-link-tabs><mx-link-tab href="#c">C</mx-link-tab></mx-link-tabs>',
    },
    n: '<mx-link-tab href="#n">N</mx-link-tab>',
    observe: (child) => child.matches(':state(tabs-secondary)'),
    change(parent) {
      if (parent.hasAttribute('variant')) {
        parent.removeAttribute('variant');
      } else {
        parent.setAttribute('variant', 'secondary');
      }
    },
  },
  {
    name: 'the tabs and their panels',
    parents: {
      A: '<mx-tabs><mx-tab-panel slot="panel">X</mx-tab-panel><mx-tab-panel slot="panel">A</mx-tab-panel><mx-tab selected>A1</mx-tab><mx-tab>A2</mx-tab></mx-tabs>',
      B: '<mx-tabs><mx-tab-panel slot="panel">B</mx-tab-panel><mx-tab>B1</mx-tab><mx-tab selected>B2</mx-tab></mx-tabs>',
      C: '<mx-tabs><mx-tab-panel slot="panel">C</mx-tab-panel><mx-tab selected>C1</mx-tab></mx-tabs>',
    },
    n: '<mx-tab-panel slot="panel">N</mx-tab-panel>',
    slot: 'panel',
    observe: (child) => [
      child.matches(':state(tab-selected)'),
      internals(child as ControlledElement).ariaLabelledByElements?.map(
        (tab) => tab.textContent,
      ) ?? [],
    ],
    // A panel's tab is the one of the same position.
    expected({ parents, x }, holder) {
      const children = holder ? [...parents[holder].children] : [];
      const index = children
        .filter((element) => element.slot === 'panel')
        .indexOf(x);
      const tab = children.filter(({ localName }) => localName === 'mx-tab')[
        index
      ];

      return [!!tab?.hasAttribute('selected'), tab ? [tab.textContent] : []];
    },
    change(parent) {
      for (const tab of parent.querySelectorAll('mx-tab')) {
        tab.toggleAttribute('selected');
      }
    },
  },
  {
    name: 'the chip set and its chips',
    parents: {
      A: '<mx-chip-set><mx-filter-chip>X</mx-filter-chip><mx-filter-chip>A</mx-filter-chip></mx-chip-set>',
      B: '<mx-chip-set><mx-filter-chip>B</mx-filter-chip></mx-chip-set>',
      C: '<mx-chip-set><mx-filter-chip>C</mx-filter-chip></mx-chip-set>',
    },
    n: '<mx-filter-chip>N</mx-filter-chip>',
    observe: tabIndexOf,
    expected: expectedTabIndex,
  },
  {
    name: 'the carousel and its items',
    parents: {
      A: '<mx-carousel><mx-carousel-button-item>X</mx-carousel-button-item><mx-carousel-button-item>A</mx-carousel-button-item></mx-carousel>',
      B: '<mx-carousel><mx-carousel-button-item>B</mx-carousel-button-item></mx-carousel>',
      C: '<mx-carousel><mx-carousel-button-item>C</mx-carousel-button-item></mx-carousel>',
    },
    n: '<mx-carousel-button-item>N</mx-carousel-button-item>',
    observe: tabIndexOf,
    expected: expectedTabIndex,
  },
  {
    name: 'the sortable list and its items',
    parents: {
      A: '<mx-sortable-list><mx-list-item>X</mx-list-item><mx-list-item>A</mx-list-item></mx-sortable-list>',
      B: '<mx-sortable-list><mx-list-item>B</mx-list-item></mx-sortable-list>',
      C: '<mx-sortable-list><mx-list-item>C</mx-list-item></mx-sortable-list>',
    },
    n: '<mx-list-item>N</mx-list-item>',
    observe: (child) => child.getAttribute('aria-description'),
    expected: (_, holder) => (holder ? DESCRIPTION : null),
  },
  {
    name: 'the select and its options',
    parents: {
      A: '<mx-select><mx-option value="x">X</mx-option></mx-select>',
      B: '<mx-select></mx-select>',
      C: '<mx-select></mx-select>',
    },
    n: '',
    observe: (child) => child.matches(':state(selected)'),
    expected: ({ parents }, holder) =>
      holder !== null && (parents[holder] as HTMLInputElement).value === 'x',
    change(parent) {
      (parent as HTMLInputElement).value = 'x';
    },
  },
  ...(['mx-docked-toolbar', 'mx-floating-toolbar'] as const).map(
    (tag): Link => ({
      name: `the ${tag} and its buttons`,
      parents: {
        A: `<${tag}><mx-icon-button aria-label="X"></mx-icon-button><mx-icon-button aria-label="A"></mx-icon-button></${tag}>`,
        B: `<${tag}><mx-icon-button aria-label="B"></mx-icon-button></${tag}>`,
        C: `<${tag}><mx-icon-button aria-label="C"></mx-icon-button></${tag}>`,
      },
      n: '<mx-icon-button aria-label="N"></mx-icon-button>',
      observe: tabIndexOf,
      expected: expectedTabIndex,
    }),
  ),
];

/**
 * The tab index attribute of X's control. A held child is its parent's one tab
 * stop when no other child of the parent is one, and a child that no parent
 * holds is its own.
 */
function expectedTabIndex(
  { parents, x }: Fixture,
  holder: ParentName | null,
): string | null {
  if (holder === null) {
    return null;
  }

  const others = [...parents[holder].children].filter(
    (element) => element !== x && tabIndexOf(element) === null,
  );

  return others.length > 0 ? '-1' : null;
}

/** The tab index attribute of a button's or a chip's control. */
function tabIndexOf(button: Element): string | null {
  return button.shadowRoot!.querySelector('.host')!.getAttribute('tabindex');
}

/**
 * How many sequences have their fixtures in the document at a time. A frame of
 * WebKit takes the longer the more components the document holds, and with all
 * of a link's sequences at once a row comes near its time limit.
 */
const GROUP_SIZE = 60;

const OPERATIONS: readonly Operation[] = [
  'into A',
  'into B',
  'into C',
  'into N',
  'remove',
  'slot off',
  'slot on',
  'B into the document',
  "A's value",
];

/** Every sequence of one to three operations, B into the document once at most. */
function sequences(link: Link): Operation[][] {
  const operations = OPERATIONS.filter(
    (operation) => operation !== "A's value" || link.change,
  );
  const all: Operation[][] = [];
  const extend = (sequence: Operation[]): void => {
    if (sequence.length > 0) {
      all.push(sequence);
    }
    if (sequence.length === 3) {
      return;
    }
    for (const operation of operations) {
      if (
        operation !== 'B into the document' ||
        !sequence.includes(operation)
      ) {
        extend([...sequence, operation]);
      }
    }
  };
  extend([]);

  return all;
}

function fragment(html: string): HTMLElement {
  const template = document.createElement('template');
  template.innerHTML = html;

  return document.importNode(
    template.content.firstElementChild!,
    true,
  ) as HTMLElement;
}

function build(link: Link, root: HTMLElement): Fixture {
  const parents = {
    A: fragment(link.parents.A),
    B: fragment(link.parents.B),
    C: fragment(link.parents.C),
  };
  const n = document.createElement('div');
  n.innerHTML = link.n;
  root.append(parents.A, parents.C, n);
  const x = parents.A.firstElementChild as HTMLElement;
  const reference = (element: Element): HTMLElement | null =>
    (element.lastElementChild as HTMLElement | null) ?? null;
  let place: Place = 'A';
  let slotted = true;

  return {
    parents,
    n,
    x,
    references: {
      A: reference(parents.A),
      B: reference(parents.B),
      C: reference(parents.C),
      N: reference(n),
    },
    holder: () => (slotted && place !== 'N' ? place : null),
    run(operation) {
      const into = (parent: ParentName): void => {
        place = parent;
        parents[parent].append(x);
      };
      const operations: Record<Operation, () => void> = {
        'into A': () => {
          into('A');
        },
        'into B': () => {
          into('B');
        },
        'into C': () => {
          into('C');
        },
        'into N': () => {
          place = 'N';
          n.append(x);
        },
        remove: () => {
          place = null;
          x.remove();
        },
        'slot off': () => {
          slotted = false;
          x.slot = 'none';
        },
        'slot on': () => {
          slotted = true;
          x.slot = link.slot ?? '';
        },
        'B into the document': () => {
          root.append(parents.B);
        },
        "A's value": () => {
          link.change!(parents.A);
        },
      };
      operations[operation]();
    },
  };
}

/** The connected groups' members that their ends are on. */
function ends(link: Link, fixture: Fixture): string[] {
  const found: string[] = [];
  const elements = [
    fixture.x,
    ...Object.values(fixture.references).filter((element) => element !== null),
  ];
  const expected = new Map<Element, string[]>();
  for (const name of link.connected ?? []) {
    const members = [...fixture.parents[name].children].filter(
      (element) => element.slot === '' && !(element as HTMLElement).hidden,
    );
    if (members.length > 0) {
      expected.set(members[0]!, ['group-first']);
      const last = expected.get(members.at(-1)!) ?? [];
      expected.set(members.at(-1)!, [...last, 'group-last']);
    }
  }
  for (const element of elements) {
    const states = ['group-first', 'group-last'].filter((state) =>
      element.matches(`:state(${state})`),
    );
    const wanted = expected.get(element) ?? [];
    if (states.join() !== wanted.join()) {
      found.push(
        `${element.textContent}: ${states.join() || 'none'}, not ${wanted.join() || 'none'}`,
      );
    }
  }

  return found;
}

function mismatches(
  link: Link,
  fixtures: ReadonlyArray<readonly [Operation[], Fixture]>,
  step: string,
): string[] {
  return fixtures.flatMap(([sequence, fixture]) => {
    const holder = fixture.holder();
    const expected = link.expected
      ? link.expected(fixture, holder)
      : link.observe(fixture.references[holder ?? 'N']!);
    const actual = link.observe(fixture.x);
    const wrong =
      JSON.stringify(actual) === JSON.stringify(expected)
        ? []
        : [`X: ${JSON.stringify(actual)}, not ${JSON.stringify(expected)}`];
    const all = [...wrong, ...(link.connected ? ends(link, fixture) : [])];

    return all.length > 0
      ? [`${step}, ${sequence.join(' → ')}: ${all.join('; ')}`]
      : [];
  });
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('a child moved by every sequence of up to three operations in one task', () => {
  it.each(LINKS)(
    'should have the values of the parent it is assigned to in $name',
    async (link) => {
      const all = sequences(link);
      const found: string[] = [];

      for (let start = 0; start < all.length; start += GROUP_SIZE) {
        found.push(
          // oxlint-disable-next-line no-await-in-loop -- one group in the document at a time
          ...(await runGroup(link, all.slice(start, start + GROUP_SIZE))),
        );
      }

      expect(found).toEqual([]);
    },
    60_000,
  );
});

/**
 * Runs each of `group`'s sequences on a fixture of its own, all in one task,
 * and gives what is wrong after it and after a change of each parent's value.
 */
async function runGroup(
  link: Link,
  group: readonly Operation[][],
): Promise<string[]> {
  const root = document.createElement('div');
  document.body.replaceChildren(root);
  const fixtures = group.map(
    (sequence) => [sequence, build(link, root)] as const,
  );
  await nextFrame();
  await nextFrame();

  for (const [sequence, fixture] of fixtures) {
    for (const operation of sequence) {
      fixture.run(operation);
    }
  }
  await nextFrame();

  const found = mismatches(link, fixtures, 'after the task');

  if (link.change) {
    for (const name of ['A', 'B', 'C'] as const) {
      for (const [, fixture] of fixtures) {
        link.change(fixture.parents[name]);
      }
      // oxlint-disable-next-line no-await-in-loop
      await nextFrame();
      found.push(
        ...mismatches(link, fixtures, `after a change of ${name}'s value`),
      );
    }
  }

  if (link.name === 'the select and its options') {
    found.push(...(await labels(fixtures)));
  }

  return found;
}

/**
 * With each select's `value` at X's, a change of X's label reaches the field
 * of the select it is assigned to, and no other.
 */
async function labels(
  fixtures: ReadonlyArray<readonly [Operation[], Fixture]>,
): Promise<string[]> {
  for (const [, fixture] of fixtures) {
    (fixture.x.firstChild as Text).data = 'Z';
  }
  await nextFrame();

  return fixtures.flatMap(([sequence, fixture]) => {
    const holder = fixture.holder();
    const fields = (['A', 'B', 'C'] as const).map(
      (name) =>
        fixture.parents[name].shadowRoot!.querySelector('.input')!.textContent,
    );
    const expected = (['A', 'B', 'C'] as const).map((name) =>
      name === holder ? 'Z' : '',
    );

    return JSON.stringify(fields) === JSON.stringify(expected)
      ? []
      : [
          `the label, ${sequence.join(' → ')}: ${JSON.stringify(fields)}, not ${JSON.stringify(expected)}`,
        ];
  });
}
