import type { Page } from 'playwright';
import { expect } from 'vitest';

/** A result of the site's search, as the search view lists it. */
export type SearchResult = Readonly<{
  href: string | null;
  section: string | undefined;
}>;

/**
 * How long a row waits for the results of a search, in ms. The first search of
 * a page loads Pagefind's files one after another, and their delays add up on a
 * busy machine (#1376).
 *
 * The row's own limit must leave this time for each search, beside the load of
 * its pages. Otherwise a search whose results never come ends in the row's
 * timeout, and not in what the search view shows.
 */
export const SEARCH_TIMEOUT = 15_000;

/**
 * Searches for `word` from a page whose search is closed, and returns the
 * results in their order.
 */
export async function searchSite(
  page: Page,
  word: string,
): Promise<readonly SearchResult[]> {
  await page.keyboard.press('Control+K');
  await page.keyboard.type(word);
  await expect
    .poll(() => page.locator('mx-search-view [role="status"]').textContent(), {
      timeout: SEARCH_TIMEOUT,
    })
    .toMatch(/result/u);

  return await page
    .locator('mx-search-view mx-list-link-item')
    .evaluateAll((items) =>
      items.map((item) => ({
        href: item.getAttribute('href'),
        section: item.querySelector('[slot="overline"]')?.textContent.trim(),
      })),
    );
}
