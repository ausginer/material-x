import { afterEach, describe, expect, it } from 'vitest';
import { useShadowDOM } from '../../src/controllers/useShadowDOM.ts';
import { ControlledElement } from '../../src/element.ts';
import { cleanupDOM, defineCE, host, nameCE } from '../browser.ts';

function createTemplate(html: string): HTMLTemplateElement {
  const template = document.createElement('template');
  template.innerHTML = html;

  return template;
}

describe('useShadowDOM', () => {
  it('should attach an open shadow root and clone all template contents', () => {
    const first = createTemplate('<div id="first"></div>');
    const second = createTemplate('<div id="second"></div>');
    const el = host((h) => {
      useShadowDOM(h, [first, second], []);
    });

    expect(el.shadowRoot).not.toBeNull();
    expect(el.shadowRoot?.querySelector('#first')).not.toBeNull();
    expect(el.shadowRoot?.querySelector('#second')).not.toBeNull();
  });

  it('should adopt the provided stylesheets', () => {
    const template = createTemplate('<div></div>');
    const sheet = new CSSStyleSheet();
    const el = host((h) => {
      useShadowDOM(h, [template], [sheet]);
    });

    // A copy, because Firefox's `adoptedStyleSheets` is an observable array
    // that deep equality doesn't match against an array, though it holds the
    // same sheet.
    expect([...(el.shadowRoot?.adoptedStyleSheets ?? [])]).toEqual([sheet]);
  });

  it('should apply provided shadow root init options', () => {
    const template = createTemplate('<div></div>');
    const el = host((h) => {
      useShadowDOM(h, [template], [], { delegatesFocus: true });
    });

    expect(el.shadowRoot?.delegatesFocus).toBeTruthy();
  });

  it('should preserve template order when appending contents', () => {
    const first = createTemplate('<div id="first"></div>');
    const second = createTemplate('<div id="second"></div>');
    const el = host((h) => {
      useShadowDOM(h, [first, second], []);
    });
    const ids = Array.from(el.shadowRoot?.children ?? []).map(
      (child) => child.id,
    );

    expect(ids).toEqual(['first', 'second']);
  });

  describe('over a declarative root', () => {
    afterEach(cleanupDOM);

    /**
     * An undefined element with a declarative root that holds `tree`, the
     * element at `focused` in it focused, and its definition, whose root
     * clones `template`.
     */
    function prepare(tree: string, focused: string, template: string) {
      const name = nameCE();
      const container = document.createElement('div');
      container.setHTMLUnsafe(
        `<${name}><template shadowrootmode="open" shadowrootdelegatesfocus>${tree}</template></${name}>`,
      );
      const element = container.firstElementChild!;
      document.body.append(container);
      element.shadowRoot!.querySelector<HTMLElement>(focused)!.focus();
      const cloned = createTemplate(template);

      return {
        element,
        define: () => {
          defineCE(
            name,
            class extends ControlledElement {
              constructor() {
                super();
                useShadowDOM(this, [cloned], [], { delegatesFocus: true });
              }
            },
          );
        },
      };
    }

    it('should focus the element at the focused place in the new tree', async () => {
      const { element, define } = prepare(
        '<span></span><div><a href="#a">a</a><a href="#b" id="old">b</a></div>',
        '#old',
        '<span></span><div><a href="#a">a</a><a href="#b" id="new">b</a></div>',
      );

      define();
      await Promise.resolve();

      expect(document.activeElement).toBe(element);
      expect(element.shadowRoot!.activeElement?.id).toBe('new');
    });

    it('should find the place when style elements precede the tree', async () => {
      const { element, define } = prepare(
        '<style>a{color:red}</style><style>a{color:blue}</style><a href="#a">a</a><a href="#b" id="old">b</a>',
        '#old',
        '<a href="#a">a</a><a href="#b" id="new">b</a>',
      );

      define();
      await Promise.resolve();

      expect(element.shadowRoot!.activeElement?.id).toBe('new');
    });

    it('should focus nothing when nothing in the root was focused', async () => {
      const { element, define } = prepare(
        '<a href="#a" id="old">a</a>',
        '#old',
        '<a href="#a" id="new">a</a>',
      );

      (document.activeElement as HTMLElement).blur();
      define();
      await Promise.resolve();

      expect(element.shadowRoot!.activeElement).toBeNull();
    });
  });
});
