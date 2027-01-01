import type { Rule } from './rule.ts';
import bindOverload from './rules/bind-overload.ts';
import hostFirst from './rules/host-first.ts';
import jsdocForm from './rules/jsdoc-form.ts';
import noAddedNodes from './rules/no-added-nodes.ts';
import noAlias from './rules/no-alias.ts';
import noMutationObserver from './rules/no-mutation-observer.ts';
import noUseThis from './rules/no-use-this.ts';

/**
 * The repository's own lint rules (`repo:RD-209`). The root `.oxlintrc.json`
 * loads this module, so a configuration names a rule as `ydin/<rule>`. An
 * exception is a suppression with its reason on the line above:
 * `// oxlint-disable-next-line ydin/<rule> -- <reason>`.
 */
const plugin: Readonly<{
  meta: Readonly<{ name: string }>;
  rules: Readonly<Record<string, Rule>>;
}> = {
  meta: { name: 'ydin' },
  rules: {
    'bind-overload': bindOverload,
    'host-first': hostFirst,
    'jsdoc-form': jsdocForm,
    'no-added-nodes': noAddedNodes,
    'no-alias': noAlias,
    'no-mutation-observer': noMutationObserver,
    'no-use-this': noUseThis,
  },
};

export default plugin;
