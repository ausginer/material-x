import { afterEach, describe, expect, it } from 'vitest';
import '../../src/button-group/connected-button-group.ts';
import '../../src/button/button.ts';
import '../../src/button/split-button.ts';
import { nextFrame } from '../browser.ts';

// A connected group gives its end members their outer corners, and a member's
// `.host` transitions its `border-radius`. A page that reads a style or a
// layout value in the task that inserts the group gives the members their
// first style then, so the ends must be marked before that read (#611).

/** The shadow roots under `node`, nested ones included. */
function shadowRoots(node: Node): ShadowRoot[] {
  const children = [...node.childNodes].flatMap(shadowRoots);
  const root = node instanceof Element ? node.shadowRoot : null;

  return root ? [root, ...shadowRoots(root), ...children] : children;
}

/** The `border-radius` transitions running in the shadow roots under `roots`. */
function cornerTransitions(roots: readonly Element[]): string[] {
  return roots
    .flatMap(shadowRoots)
    .flatMap((root) => root.getAnimations())
    .filter(
      (animation): animation is CSSTransition =>
        animation instanceof CSSTransition &&
        animation.transitionProperty.endsWith('radius'),
    )
    .map((animation) => {
      const target = (animation.effect as KeyframeEffect).target!;
      const { host } = target.getRootNode() as ShadowRoot;

      return `${host.localName} ${animation.transitionProperty}`;
    });
}

const inserted: Element[] = [];

afterEach(() => {
  for (const element of inserted.splice(0)) {
    element.remove();
  }
});

/** A connected group and a split button, inserted in one task. */
function insertGroups(): readonly HTMLElement[] {
  const group = document.createElement('mx-connected-button-group');

  for (const label of ['One', 'Two', 'Three']) {
    const button = document.createElement('mx-button');
    button.textContent = label;
    group.append(button);
  }

  const split = document.createElement('mx-split-button');
  split.setAttribute('secondarylabel', 'More');
  split.textContent = 'Save';
  document.body.append(group, split);
  inserted.push(group, split);

  return [group, split];
}

/** A container whose `innerHTML` is `html`, in the document. */
function insertHTML(html: string): HTMLElement {
  const container = document.createElement('div');
  document.body.append(container);
  inserted.push(container);
  container.innerHTML = html;

  return container;
}

describe('mx-connected-button-group first frame', () => {
  it.each([
    [
      'getComputedStyle()',
      (member: HTMLElement) =>
        getComputedStyle(member).getPropertyValue('border-radius'),
    ],
    ['offsetWidth', (member: HTMLElement) => member.offsetWidth],
  ])(
    "should start no corner transition when the page reads a member's %s as it inserts the group",
    async (_, read) => {
      const groups = insertGroups();
      read(groups[0]!.firstElementChild as HTMLElement);

      await nextFrame();

      expect(cornerTransitions(groups)).toEqual([]);
    },
  );

  it("should start no corner transition when the page reads a member's style as it inserts the group through innerHTML", async () => {
    const container = insertHTML(
      '<mx-connected-button-group><mx-button>One</mx-button><mx-button>Two</mx-button><mx-button>Three</mx-button></mx-connected-button-group>' +
        '<mx-split-button secondarylabel="More">Save</mx-split-button>',
    );
    getComputedStyle(container.querySelector('mx-button')!).getPropertyValue(
      'border-radius',
    );

    await nextFrame();

    expect(cornerTransitions([...container.children])).toEqual([]);
  });

  // A member that precedes the last one makes the group read its slot.
  it("should start no corner transition when a member is prepended in the task that inserts the group and the page reads a member's style", async () => {
    const group = document.createElement('mx-connected-button-group');
    document.body.append(group);
    inserted.push(group);
    const [first, ...rest] = ['One', 'Two', 'Three'].map((label) => {
      const button = document.createElement('mx-button');
      button.textContent = label;

      return button;
    });
    group.append(...rest);
    group.prepend(first!);
    getComputedStyle(first!).getPropertyValue('border-radius');

    await nextFrame();

    expect(cornerTransitions([group])).toEqual([]);
  });
});

/** What a page's element nested in slotted content records of the stack. */
const records: string[] = [];

/** Whether a material-x read of a slot, `useChildren`'s, is on the stack. */
function insideSlotRead(): boolean {
  const { stackTraceLimit } = Error;
  Error.stackTraceLimit = Infinity;
  const { stack = '' } = new Error();
  Error.stackTraceLimit = stackTraceLimit;

  return stack.includes('useChildren');
}

class PageElement extends HTMLElement {
  constructor() {
    super();
    records.push(`${this.id} constructed`, String(insideSlotRead()));
  }

  connectedCallback(): void {
    records.push(`${this.id} connected`, String(insideSlotRead()));
  }
}

customElements.define('x-page-element', PageElement);

describe('mx-connected-button-group slot read', () => {
  it('should construct and connect no page element nested in slotted content while it reads its slot (#611)', async () => {
    records.length = 0;
    insertHTML(
      '<mx-connected-button-group>' +
        '<mx-button>One<x-page-element id="in-member"></x-page-element></mx-button>' +
        '<x-never-defined><x-page-element id="in-undefined"></x-page-element></x-never-defined>' +
        '<mx-button>Two</mx-button>' +
        '</mx-connected-button-group>',
    );

    await nextFrame();

    expect(records).toEqual([
      'in-member constructed',
      'false',
      'in-member connected',
      'false',
      'in-undefined constructed',
      'false',
      'in-undefined connected',
      'false',
    ]);
  });
});
