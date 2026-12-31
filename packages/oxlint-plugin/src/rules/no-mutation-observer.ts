import { createSelectorRule, type Rule } from '../rule.ts';

/**
 * Reports `new MutationObserver` and `useMutationObserver`. The rule can't
 * tell what an observer observes, so one on a shadow tree is suppressed with
 * that reason (`repo:RD-207` property 5).
 */
const noMutationObserver: Rule = createSelectorRule(
  "NewExpression[callee.name='MutationObserver'], CallExpression[callee.name='useMutationObserver']",
  "A `MutationObserver` observes a shadow tree only. A component follows its host's known attributes through `observedAttributes`, and a child reports its changes to its parent (repo:RD-207 property 5).",
);

export default noMutationObserver;
