/* eslint-disable import-x/no-relative-packages */
import { defineConfig, type Config } from 'eslint/config';
import base, { bindOverloadRestriction } from '../../eslint.config.ts';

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

const RULE =
  "CONTRIBUTING.md Part I, Shadow tree structure: a component's template holds every element of its shadow tree, with the parts that the build composes into it (repo:RD-136)";

const config: readonly Config[] = defineConfig(...base, {
  // A component's elements come from its template and its parts, so its
  // sources add no node by hand. Stories and the token modules under
  // `styles/` build documentation and sheets, not a shadow tree.
  files: ['src/**/*.{ts,tsx}'],
  ignores: ['src/**/*.stories.{ts,tsx}', 'src/**/styles/**/tokens.ts'],
  rules: {
    'no-restricted-syntax': [
      'error',
      {
        selector: `CallExpression > MemberExpression.callee[computed=false][property.name=/^(?:${ADDING_METHODS.join('|')})$/]`,
        message: RULE,
      },
      {
        selector:
          'AssignmentExpression > MemberExpression.left[computed=false][property.name=/^(?:innerHTML|outerHTML)$/]',
        message: RULE,
      },
      // This list replaces the root's for these files (`repo:RD-150`
      // property 4).
      bindOverloadRestriction,
    ],
  },
});

export default config;
