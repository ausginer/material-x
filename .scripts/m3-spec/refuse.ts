/** A content file that the copy's rules don't cover, named by page and item. */
export class RefusalError extends Error {
  readonly page: string;

  constructor(page: string, item: string) {
    super(`${page}: ${item} isn't on the copy's list, so the pull refuses it`);
    this.name = 'RefusalError';
    this.page = page;
  }
}

export function refuse(page: string, item: string): never {
  throw new RefusalError(page, item);
}
