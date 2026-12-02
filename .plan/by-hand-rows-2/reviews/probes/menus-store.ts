// The `md.comp.menus` item measurements and disabled label opacity, with their
// deprecation and selected value. Run from packages/tproc:
//     node ../../.plan/by-hand-rows-2/reviews/probes/menus-store.ts
import store from '@ydinjs/tproc/store/index.js';

const NAMES =
  /^md\.comp\.menus\.(menu-item\.(between|leading|trailing|top|bottom)-space|menu-item\.height|standard\.menu-item\.disabled\.label-text\.opacity)$/u;

for (const token of store.tokens) {
  if (!NAMES.test(token.tokenName)) continue;
  const selection = store.select(token);
  console.log(
    [
      token.tokenName,
      store.getTokenSet(token)?.tokenSetName,
      JSON.stringify(selection?.entry?.resolvedValue ?? selection?.value),
      store.isTokenDeprecated(token) ? 'DEPRECATED' : 'current',
    ].join('\t'),
  );
}
