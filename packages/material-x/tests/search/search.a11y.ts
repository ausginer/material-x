import type { AccessibilityNode } from '../support/accessibility-commands.node.ts';

/** The first node of `tree`, itself included, whose role is `role`. */
export function findRole(
  tree: AccessibilityNode,
  role: string,
): AccessibilityNode | undefined {
  if (tree.role === role) {
    return tree;
  }

  for (const child of tree.children) {
    const found = findRole(child, role);

    if (found) {
      return found;
    }
  }

  return undefined;
}
