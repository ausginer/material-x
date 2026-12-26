import {
  COMPONENT_CATEGORIES as CATEGORIES,
  type Category,
} from '../../src/components/categories.ts';

/**
 * The categories with a component without a page in another one than its
 * element's stories, which the build refuses (`repo:RD-258` property 4).
 */
export const COMPONENT_CATEGORIES: Readonly<Record<string, Category>> = {
  ...CATEGORIES,
  'components/navigation-drawer': 'Containment',
};
