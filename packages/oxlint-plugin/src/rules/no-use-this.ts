import { createSelectorRule, type Rule } from '../rule.ts';

/** Reports `use(this, …)` (`repo:RD-205` property 2). */
const noUseThis: Rule = createSelectorRule(
  "CallExpression[callee.name='use'][arguments.0.type='ThisExpression']",
  "A component's constructor connects each lifecycle callback through a named hook and doesn't call `use` (repo:RD-205 property 2).",
);

export default noUseThis;
