import { createSelectorRule, type Rule } from '../rule.ts';

const DETACHED_OVERLOAD =
  "MethodDefinition[value.type='TSEmptyBodyFunctionExpression'][value.params.0.name='this'][value.params.0.typeAnnotation.typeAnnotation.type='TSVoidKeyword']";

const BOUND_IMPLEMENTATION =
  "MethodDefinition[value.type='FunctionExpression']:has(> Decorator[expression.name='bind'])";

/**
 * Reports a class member that follows a `this: void` overload and is neither
 * another `this: void` overload nor an implementation with `@bind`. The overload
 * says that the method works detached, and only `@bind` on the implementation
 * right below it makes that true (`repo:RD-150` property 4).
 */
const bindOverload: Rule = createSelectorRule(
  `${DETACHED_OVERLOAD} + MethodDefinition:not(${DETACHED_OVERLOAD}, ${BOUND_IMPLEMENTATION})`,
  'The `this: void` overloads sit directly above the implementation, which has `@bind` (repo:RD-150 property 4).',
);

export default bindOverload;
