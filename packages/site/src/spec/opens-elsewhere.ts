/**
 * Whether a press on a link has one of the keys with which the browser opens the
 * link elsewhere or downloads it. Such a press is the browser's.
 */
export function opensElsewhere({
  ctrlKey,
  metaKey,
  shiftKey,
  altKey,
}: MouseEvent): boolean {
  return ctrlKey || metaKey || shiftKey || altKey;
}
