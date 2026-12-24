import type { Context, Rule } from '../rule.ts';

type SourceCode = Context['sourceCode'];
type Node = Parameters<SourceCode['getScope']>[0];
type Variable = ReturnType<SourceCode['getDeclaredVariables']>[number];

/** The variable that `node` names, or nothing for any other expression. */
function findVariable(
  { sourceCode }: Context,
  node: Node,
): Variable | null | undefined {
  return sourceCode
    .getScope(node)
    .references.find(({ identifier }) => identifier === node)?.resolved;
}

/** Whether `node` is `this.#field`. */
function isOwnPrivateField(node: Node): boolean {
  return (
    node.type === 'MemberExpression' &&
    node.object.type === 'ThisExpression' &&
    node.property.type === 'PrivateIdentifier'
  );
}

/**
 * Reports three shapes that are mostly aliases (`repo:RD-206`): a `const` whose
 * initializer is `this.#field`, a `this.#field` assigned from a local variable,
 * and a statement that destructures a parameter. A `let` is written again, so it
 * holds a state of its own. A module's constant isn't a local variable.
 */
const noAlias: Rule = {
  meta: { type: 'problem' },
  create: (context) => ({
    VariableDeclarator: (node) => {
      const { id, init, parent } = node;

      if (!init) {
        return;
      }

      if (
        isOwnPrivateField(init) &&
        parent.type === 'VariableDeclaration' &&
        parent.kind === 'const'
      ) {
        context.report({
          node,
          message:
            'Read the private field where it is used. A variable that keeps its earlier state is suppressed with that reason, and a read taken out of a hot loop with a reason that names the loop (repo:RD-206 properties 1 and 2).',
        });
      } else if (
        (id.type === 'ObjectPattern' || id.type === 'ArrayPattern') &&
        findVariable(context, init)?.defs[0]?.type === 'Parameter'
      ) {
        context.report({
          node,
          message:
            "Destructure the parameter in the parameter list, or read its fields in place. An event's fields are read in place only when the function also uses the event whole. A read taken out of a hot loop is suppressed with a reason that names the loop (repo:RD-206 property 4).",
        });
      }
    },
    AssignmentExpression: (node) => {
      if (node.operator !== '=' || !isOwnPrivateField(node.left)) {
        return;
      }

      const variable = findVariable(context, node.right);

      if (
        variable?.defs[0]?.type === 'Variable' &&
        variable.scope.type !== 'module'
      ) {
        context.report({
          node,
          message:
            'Assign the value to the private field directly and read the field, with no local variable beside it (repo:RD-206 property 3).',
        });
      }
    },
  }),
};

export default noAlias;
