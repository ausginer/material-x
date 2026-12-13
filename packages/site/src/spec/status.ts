/** The page's one status for what was copied (`repo:RD-162` property 3). */
export function announce(document: Document, message: string): void {
  document.querySelector('.spec-status')!.textContent = message;
}
