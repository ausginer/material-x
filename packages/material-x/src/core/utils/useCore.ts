import { useShadowDOM } from '@ydinjs/core/controllers/useShadowDOM.js';
import { internals, type ControlledElement } from '@ydinjs/core/element.js';
import hostStyles from '../styles/host/host.css.ts' with { type: 'css' };

// The build compiles a `.css.ts` module to a sheet. The typecheck types the
// import as one, and ESLint's type program doesn't resolve it, so the
// assertion gives both the sheet's type.
// oxlint-disable-next-line typescript/no-unnecessary-type-assertion
const hostSheet = hostStyles as unknown as CSSStyleSheet;

/*
 * WebKit and Firefox keep the result of an adopted sheet's `@media` rule from
 * before a change of reduced motion for a shadow root that is alive and
 * disconnected at the change, and connected again afterwards (#401). Such a
 * root still adopts the change sheet from before the change. A change to a
 * sheet that a root adopts makes the engine evaluate the root's `@media` rules
 * again, those of its other sheets too. Every element adopts `hostSheet`, so a
 * rule inserted into it and deleted at each change of the setting reaches
 * every live root, a disconnected one included.
 *
 * WebKit shares one style resolver between shadow roots with the same
 * sheets, and keeps it when no live root has those sheets at the change, so
 * a root connected afterwards takes the result from before (#655). Every root
 * adopts `changeSheet` last, and each change replaces it, so a root attached
 * after a change has a set of sheets that no root had before it. The sheet
 * declares nothing, and its rule keeps WebKit from leaving an empty sheet out
 * of the set. WebKit's cache of parsed sheets gives the contents of one text
 * to every sheet given that text, so the comment that counts the changes
 * makes each text new in the page. The sheet goes once WebKit no longer gives
 * a root connected after a change a resolver from before it (#661).
 */
let changes = 0;

function createChangeSheet(): CSSStyleSheet {
  const sheet = new CSSStyleSheet();
  changes += 1;
  sheet.replaceSync(`:host{}/*${changes}*/`);
  return sheet;
}

let changeSheet = createChangeSheet();

matchMedia('(prefers-reduced-motion: reduce)').addEventListener(
  'change',
  () => {
    hostSheet.insertRule(':host{}');
    hostSheet.deleteRule(0);
    changeSheet = createChangeSheet();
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
    [...styles, hostSheet, changeSheet] as readonly CSSStyleSheet[],
    init,
  );
}
