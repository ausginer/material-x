import type { RuleTester } from 'oxlint/plugins-dev';

/** A rule as oxlint runs it. oxlint exports the type only as this parameter. */
export type Rule = Parameters<RuleTester['run']>[1];

export type Context = Parameters<NonNullable<Rule['create']>>[0];

/** A rule that reports each node that `selector` matches. */
export function createSelectorRule(selector: string, message: string): Rule {
  return {
    meta: { type: 'problem' },
    create: ({ report }) => ({
      [selector]: (node) => {
        report({ node, message });
      },
    }),
  };
}
