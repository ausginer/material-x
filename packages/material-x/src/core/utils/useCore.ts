import { useShadowDOM } from '@ydinjs/core/controllers/useShadowDOM.js';
import { internals, type ControlledElement } from '@ydinjs/core/element.js';
import hostStyles from '../styles/host/host.css.ts' with { type: 'css' };

// The build compiles a `.css.ts` module to a sheet. The typecheck types the
// import as one, and ESLint's type program doesn't resolve it, so the
// assertion gives both the sheet's type.
// oxlint-disable-next-line typescript/no-unnecessary-type-assertion
const hostSheet = hostStyles as unknown as CSSStyleSheet;

/*
 * WebKit keeps the result of an adopted sheet's `@media` rule from before a
 * change of reduced motion for a shadow root that connects afterwards, when
 * an earlier root had been drawn and no connected root adopted the sheet at
 * the change (#401). A change to a sheet that a root adopts makes WebKit
 * evaluate the root's `@media` rules again, those of its other sheets too.
 * Every element adopts `hostSheet`, so a rule inserted into it and deleted
 * at each change of the setting covers every component.
 */
matchMedia('(prefers-reduced-motion: reduce)').addEventListener(
  'change',
  () => {
    hostSheet.insertRule(':host{}');
    hostSheet.deleteRule(0);
  },
);

export function useCore(
  host: ControlledElement,
  templates: readonly HTMLTemplateElement[],
  aria: Partial<ARIAMixin>,
  styles: ReadonlyArray<CSSStyleSheet | string>,
  init?: Partial<ShadowRootInit>,
): ShadowRoot {
  Object.assign(internals(host), aria);

  return useShadowDOM(
    host,
    templates,
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    [...styles, hostSheet] as readonly CSSStyleSheet[],
    init,
  );
}
