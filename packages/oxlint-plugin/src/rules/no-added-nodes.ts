import { createSelectorRule, type Rule } from '../rule.ts';

/** The DOM methods that add, move or copy a node. */
const ADDING_METHODS = [
  'createElement',
  'append',
  'appendChild',
  'prepend',
  'insertBefore',
  'insertAdjacentElement',
  'insertAdjacentHTML',
  'insertAdjacentText',
  'replaceChildren',
  'replaceWith',
  'before',
  'after',
  'cloneNode',
  'importNode',
];

/**
 * Reports a call of a DOM method that adds, moves or copies a node, and an
 * assignment to `innerHTML` or `outerHTML` (`repo:RD-136` property 11).
 */
const noAddedNodes: Rule = createSelectorRule(
  `CallExpression > MemberExpression.callee[computed=false][property.name=/^(?:${ADDING_METHODS.join('|')})$/], AssignmentExpression > MemberExpression.left[computed=false][property.name=/^(?:innerHTML|outerHTML)$/]`,
  "CONTRIBUTING.md Part I, Shadow tree structure: a component's template holds every element of its shadow tree, with the parts that the build composes into it (repo:RD-136)",
);

export default noAddedNodes;
