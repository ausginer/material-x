import { createSelectorRule, type Rule } from '../rule.ts';

/**
 * Reports a call of `internals`, `use` or a `use*` hook whose first argument
 * isn't `this` or `host`. The rule reads names and not types, so a hook names
 * its own host `host` (`repo:RD-204` property 1).
 */
const hostFirst: Rule = createSelectorRule(
  "CallExpression[callee.name=/^(?:internals|use(?:[A-Z].*)?)$/]:not([arguments.0.type='ThisExpression']):not([arguments.0.name='host'])",
  'A component and its hooks call `internals`, `use` and a `use*` hook only on their own host, given as `this` or `host`. A parent gives its child a value and the child writes its own states (repo:RD-204 property 1).',
);

export default hostFirst;
