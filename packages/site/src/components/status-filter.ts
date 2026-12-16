/**
 * The Components page's filter by status (`repo:RD-172` property 3): the
 * chosen status shows only its tiles and the groups that hold one. _All_ is
 * chosen when the page loads, and the choice is neither stored nor in the
 * address.
 */
import { effect, signal } from '@preact/signals-core';

type Choice = HTMLElement & { value: string | null };

export function setUpStatusFilter(document: Document): void {
  const group = document.querySelector<Choice>('.status-filter');

  if (!group) {
    return;
  }

  const sections = [
    ...document.querySelectorAll<HTMLElement>('.components-group'),
  ].map((section) => ({
    section,
    items: [...section.querySelectorAll<HTMLElement>('li[data-status]')],
  }));
  const chosen = signal('all');

  // While the group has a value, it decides which member is checked.
  group.addEventListener('change', ({ target }) => {
    chosen.value = (target as Choice).value!;
  });

  effect(() => {
    const status = chosen.value;

    // Each write is a change, so that loading the page changes nothing.
    if (group.value !== status) {
      group.value = status;
    }

    for (const { section, items } of sections) {
      let shown = 0;

      for (const item of items) {
        const hidden = status !== 'all' && item.dataset['status'] !== status;
        shown += hidden ? 0 : 1;

        if (item.hidden !== hidden) {
          item.hidden = hidden;
        }
      }

      if (section.hidden !== (shown === 0)) {
        section.hidden = shown === 0;
      }
    }
  });
}
