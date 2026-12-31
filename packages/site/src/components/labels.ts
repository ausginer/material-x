import type { Category } from './categories.ts';
import type { ComponentStatus } from './status.ts';

/** A status as a label that leads a line, such as _In progress_. */
export const STATUS_TITLES: Readonly<Record<ComponentStatus, string>> = {
  available: 'Available',
  'in-progress': 'In progress',
  planned: 'Planned',
  'not-started': 'Not started',
};

/**
 * The id of a category's heading on the Components page, such as
 * `category-text-input`.
 */
export function categoryId(category: Category): string {
  return `category-${category
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/gu, '-')
    .replaceAll(/^-|-$/gu, '')}`;
}
