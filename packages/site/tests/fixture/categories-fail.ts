import {
  COMPONENT_CATEGORIES as CATEGORIES,
  type Category,
} from '../../src/components/categories.ts';

/**
 * The categories with a component in another one than its stories, which the
 * build refuses (`repo:RD-258` property 4). One of its story files is named
 * after no element.
 */
export const COMPONENT_CATEGORIES: Readonly<Record<string, Category>> = {
  ...CATEGORIES,
  'components/cards': 'Communication',
};
