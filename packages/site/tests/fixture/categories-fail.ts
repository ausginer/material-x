import {
  COMPONENT_CATEGORIES as CATEGORIES,
  type Category,
} from '../../src/components/categories.ts';

/**
 * The categories with two components in another one than their stories, which
 * the build refuses (`repo:RD-258` property 4): one without a page, and one
 * with a story file that is named after no element.
 */
export const COMPONENT_CATEGORIES: Readonly<Record<string, Category>> = {
  ...CATEGORIES,
  'components/navigation-drawer': 'Containment',
  'components/cards': 'Communication',
};
