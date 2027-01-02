/**
 * The page tree's filter (`repo:RD-162` property 4): it leaves the pages
 * whose title contains the text, updates each group's count, opens each group
 * with a match while it filters, and says in a status when nothing matches.
 */
import { computed, effect, signal } from '@preact/signals-core';

type Group = Readonly<{
  details: HTMLDetailsElement;
  count: HTMLElement;
  /** Whether the group is open when nothing is filtered. */
  open: boolean;
  items: ReadonlyArray<Readonly<{ item: HTMLElement; title: string }>>;
}>;

// Each write is a change, so that loading the page changes nothing.
function setHidden(element: HTMLElement, hidden: boolean): void {
  if (element.hidden !== hidden) {
    element.hidden = hidden;
  }
}

function setText(element: HTMLElement, text: string): void {
  if (element.textContent !== text) {
    element.textContent = text;
  }
}

export function setUpTreeFilter(document: Document): void {
  const field = document.querySelector<HTMLElement & { value: string }>(
    '.tree-filter',
  );

  if (!field) {
    return;
  }

  const status = document.querySelector<HTMLElement>('.tree-status')!;
  const groups: readonly Group[] = [
    ...document.querySelectorAll<HTMLDetailsElement>('.tree-group'),
  ].map((details) => ({
    details,
    count: details.querySelector<HTMLElement>('.tree-count')!,
    open: details.open,
    // A page's own item, whose first link is the page's: the sections under it
    // are items too.
    items: Array.from(
      details.querySelectorAll<HTMLElement>(':scope > ul > li'),
      (item) => ({
        item,
        title: item
          .querySelector('a')!
          .textContent.trim()
          .toLocaleLowerCase('en'),
      }),
    ),
  }));
  // A reader may have typed in the prerendered field before this script ran,
  // which fires no `input` (#778).
  const query = signal(field.value);
  const matches = computed(() => {
    const text = query.value.trim().toLocaleLowerCase('en');

    return groups.map(({ items }) =>
      items.map(({ title }) => title.includes(text)),
    );
  });

  field.addEventListener('input', () => {
    query.value = field.value;
  });

  effect(() => {
    const filtering = query.value.trim() !== '';
    let total = 0;

    groups.forEach(({ details, count, open, items }, index) => {
      const shown = matches.value[index]!;
      const found = shown.filter(Boolean).length;
      total += found;
      items.forEach(({ item }, at) => {
        setHidden(item, !shown[at]);
      });
      setText(count, String(found));
      setHidden(details, found === 0);

      if (details.open !== (filtering ? found > 0 : open)) {
        details.open = !details.open;
      }
    });

    setText(
      status,
      filtering && total === 0
        ? `No page’s title contains “${query.value.trim()}”`
        : '',
    );
  });
}
