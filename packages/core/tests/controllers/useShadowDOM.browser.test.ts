import { afterEach, describe, expect, it } from 'vitest';
import { useShadowDOM } from '../../src/controllers/useShadowDOM.ts';
import { ControlledElement } from '../../src/element.ts';
import { cleanupDOM, defineCE, host, nameCE, nextFrame } from '../browser.ts';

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

    describe('with components inside', () => {
      const CONTROLS =
        '<a href="#a" id="first">a</a><a href="#b" id="second">b</a>';

      /**
       * Undefined elements with declarative roots, `depth` of them inside one
       * another. The innermost has two controls. Each other one has two
       * elements of the next name, and the second one leads to the focus,
       * which is on the innermost one's second control. `definitions` has the
       * innermost element's first.
       */
      function prepareNested(depth: number) {
        let tree = CONTROLS;
        let html = CONTROLS;
        const definitions: Array<() => void> = [];

        for (let level = 0; level < depth; level++) {
          const name = nameCE();
          const template = createTemplate(tree);
          definitions.push(() => {
            defineCE(
              name,
              class extends ControlledElement {
                constructor() {
                  super();
                  useShadowDOM(this, [template], [], { delegatesFocus: true });
                }
              },
            );
          });
          const prerendered = `<${name}><template shadowrootmode="open" shadowrootdelegatesfocus>${html}</template></${name}>`;
          tree = `<p></p><div><${name} id="first"></${name}><${name} id="second"></${name}></div>`;
          html = `<p></p><div>${prerendered.replace('>', ' id="first">')}${prerendered.replace('>', ' id="second">')}</div>`;

          if (level === depth - 1) {
            document.body.setHTMLUnsafe(
              prerendered.replace('>', ' id="outer">'),
            );
          }
        }

        let root = document.querySelector('#outer')!.shadowRoot!;

        for (let level = 1; level < depth; level++) {
          root = root.querySelector('#second')!.shadowRoot!;
        }

        root.querySelector<HTMLElement>('a#second')!.focus();

        return definitions;
      }

      /** The ids of the focused elements, from the document down. */
      function focusedPath(): readonly string[] {
        const path: string[] = [];

        for (
          let element = document.activeElement;
          element;
          element = element.shadowRoot?.activeElement ?? null
        ) {
          path.push(element.id);
        }

        return path;
      }

      describe.each([
        [2, ['outer', 'second', 'second']],
        [3, ['outer', 'second', 'second', 'second']],
      ] as const)('%i elements deep', (depth, path) => {
        it('should focus the same control when the inner elements are defined first, in one task', async () => {
          for (const define of prepareNested(depth)) {
            define();
          }

          await nextFrame();

          expect(focusedPath()).toEqual(path);
        });

        it('should focus the same control when the inner elements are defined first, each in a task of its own', async () => {
          for (const define of prepareNested(depth)) {
            define();
            // oxlint-disable-next-line no-await-in-loop -- one task per definition
            await nextFrame();
          }

          expect(focusedPath()).toEqual(path);
        });
      });

      it('should focus the same control when microtasks define the outer elements', async () => {
        const [defineInner, defineMiddle, defineOuter] = prepareNested(3);

        // The outer element is defined after the microtask that would focus
        // the inner one's control, and before the middle one's.
        queueMicrotask(defineMiddle!);
        defineInner!();
        queueMicrotask(defineOuter!);
        await nextFrame();

        expect(focusedPath()).toEqual(['outer', 'second', 'second', 'second']);
      });

      it('should focus the same control when an element beside the outer one is defined later in the task', async () => {
        const definitions = prepareNested(2);
        const name = nameCE();
        const container = document.createElement('div');
        container.setHTMLUnsafe(
          `<${name} id="beside"><template shadowrootmode="open">${CONTROLS}</template></${name}>`,
        );
        document.body.append(container);
        const template = createTemplate(CONTROLS);

        for (const define of definitions) {
          define();
        }

        defineCE(
          name,
          class extends ControlledElement {
            constructor() {
              super();
              useShadowDOM(this, [template], []);
            }
          },
        );
        await nextFrame();

        expect(focusedPath()).toEqual(['outer', 'second', 'second']);
      });

      it('should focus the same component when the outer element is defined first, in one task', async () => {
        for (const define of prepareNested(2).reverse()) {
          define();
        }

        await nextFrame();

        expect(focusedPath().slice(0, 2)).toEqual(['outer', 'second']);
      });

      it('should leave the focus on a control of the page that got it before the outer element is defined', async () => {
        const [defineInner, defineOuter] = prepareNested(2);
        const button = document.createElement('button');
        button.id = 'page';
        document.body.append(button);

        defineInner!();
        await nextFrame();
        button.focus();
        defineOuter!();
        await nextFrame();

        expect(focusedPath()).toEqual(['page']);
      });
    });
  });
});
