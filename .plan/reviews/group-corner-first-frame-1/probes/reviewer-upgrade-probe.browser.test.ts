// #614's feature proof: what useChildren's customElements.upgrade() reaches.
// Copied into packages/material-x/tests/ only while it runs.
import { describe, expect, it } from 'vitest';
import '../src/button-group/connected-button-group.ts';
import '../src/button/button.ts';
import '../src/button/split-button.ts';
import { nextFrame } from './browser.ts';

const log: string[] = [];

/** Whether the current call stack runs inside useChildren.ts. */
const insideUseChildren = (): boolean =>
  /useChildren/.test(new Error().stack ?? '');

class PageProbe extends HTMLElement {
  constructor() {
    super();
    log.push(
      `${this.id} constructed${insideUseChildren() ? ' inside useChildren' : ''}`,
    );
  }

  connectedCallback(): void {
    log.push(
      `${this.id} connected${insideUseChildren() ? ' inside useChildren' : ''}`,
    );
  }
}

customElements.define('x-page-probe', PageProbe);

function cornerTransitions(roots: readonly Element[]): string[] {
  const shadowRoots = (node: Node): ShadowRoot[] => {
    const children = [...node.childNodes].flatMap(shadowRoots);
    const root = node instanceof Element ? node.shadowRoot : null;
    return root ? [root, ...shadowRoots(root), ...children] : children;
  };

  return roots
    .flatMap(shadowRoots)
    .flatMap((root) => root.getAnimations())
    .filter(
      (a): a is CSSTransition =>
        a instanceof CSSTransition && a.transitionProperty.endsWith('radius'),
    )
    .map((a) => {
      const target = (a.effect as KeyframeEffect).target!;
      return `${(target.getRootNode() as ShadowRoot).host.localName} ${a.transitionProperty}`;
    })
    .sort();
}

describe('reviewer probe', () => {
  it('innerHTML: corner transitions after a style read', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    host.innerHTML =
      '<mx-connected-button-group><mx-button>One</mx-button><mx-button>Two</mx-button><mx-button>Three</mx-button></mx-connected-button-group>' +
      '<mx-split-button secondarylabel="More">Save</mx-split-button>';
    getComputedStyle(host.querySelector('mx-button')!).borderRadius;
    await nextFrame();
    const found = cornerTransitions([...host.children]);
    console.log('PROBE innerHTML transitions', JSON.stringify(found));
    host.remove();
    expect(true).toBe(true);
  });

  it("innerHTML: a page's element inside a member, and inside an undefined assigned element", async () => {
    log.length = 0;
    const host = document.createElement('div');
    document.body.append(host);
    host.innerHTML =
      '<mx-connected-button-group>' +
      '<mx-button>One<x-page-probe id="in-member"></x-page-probe></mx-button>' +
      '<x-never-defined><x-page-probe id="in-undefined"></x-page-probe></x-never-defined>' +
      '<mx-button>Two</mx-button>' +
      '</mx-connected-button-group>';
    await nextFrame();
    console.log('PROBE order', JSON.stringify(log));
    host.remove();
    expect(true).toBe(true);
  });
});
