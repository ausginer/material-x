import { useShadowDOM } from '@ydinjs/core/controllers/useShadowDOM.js';
import { internals, type ControlledElement } from '@ydinjs/core/element.js';
import documentStyles from '../styles/document/document.css.ts' with { type: 'css' };
import hostStyles from '../styles/host/host.css.ts' with { type: 'css' };
import { useFocusVisible } from './useFocusVisible.ts';

/*
 * The reduced-motion multiplier is the document's (`repo:RD-153`): this sheet
 * sets it on the document's root, and every element inherits it. The engine
 * evaluates the sheet's rule at a change of the preference before any listener
 * of the change runs, so a page that renders in its own listener gets elements
 * that follow the new setting (#671). `push` keeps the page's adopted sheets.
 *
 * The build compiles a `.css.ts` module to a sheet. The typecheck types the
 * import as one, and ESLint's type program doesn't resolve it, so the
 * assertions give both the sheet's type.
 */
// oxlint-disable-next-line typescript/no-unnecessary-type-assertion
document.adoptedStyleSheets.push(documentStyles as unknown as CSSStyleSheet);

/**
 * Gives the host its default ARIA and its shadow root, with the templates and
 * the sheets. A host whose root delegates focus gets the `focus-visible` custom
 * state. A component that takes focus through its shadow tree and doesn't
 * delegate it calls {@link useFocusVisible} itself (`repo:RD-203`).
 *
 * @returns The host's shadow root.
 */
export function useCore(
  host: ControlledElement,
  templates: readonly HTMLTemplateElement[],
  aria: Partial<ARIAMixin>,
  styles: ReadonlyArray<CSSStyleSheet | string>,
  init?: Partial<ShadowRootInit>,
): ShadowRoot {
  Object.assign(internals(host), aria);

  const root = useShadowDOM(
    host,
    templates,
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    [...styles, hostStyles] as readonly CSSStyleSheet[],
    init,
  );

  if (root.delegatesFocus) {
    useFocusVisible(host, root);
  }

  return root;
}
