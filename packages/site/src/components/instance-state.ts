/**
 * The state of a live instance (`repo:RD-172` properties 7 and 8).
 * material-x's checkable elements, select, tabs and navigation items report an
 * activation and leave their state to the page, so the page answers as each
 * element's documentation says.
 */

/** Sets an attribute of an instance's element, or removes it for `null`. */
export type WriteAttribute = (
  element: Element,
  name: string,
  value: string | null,
) => void;

/** Gives `chosen` the boolean attribute `name`, and takes it from the others. */
function choose(
  chosen: Element,
  group: Iterable<Element>,
  name: string,
  write: WriteAttribute,
): void {
  for (const element of group) {
    if (element.hasAttribute(name) !== (element === chosen)) {
      write(element, name, element === chosen ? '' : null);
    }
  }
}

/** Answers each activation of an element in `instance` through `write`. */
export function keepState(instance: Element, write: WriteAttribute): void {
  instance.addEventListener('change', (event) => {
    const target = event.target as Element;

    switch (target.localName) {
      case 'mx-checkbox':
      case 'mx-switch':
        if (target.hasAttribute('indeterminate')) {
          write(target, 'indeterminate', null);
        }

        write(target, 'checked', target.hasAttribute('checked') ? null : '');
        break;
      case 'mx-radio':
        choose(
          target,
          [...instance.querySelectorAll('mx-radio')].filter(
            (radio) =>
              radio.getAttribute('name') === target.getAttribute('name'),
          ),
          'checked',
          write,
        );
        break;
      case 'mx-option':
        write(
          target.closest('mx-select')!,
          'value',
          (target as Element & { value: string }).value,
        );
        break;
      default:
    }
  });

  instance.addEventListener('click', (event) => {
    const item = (event.target as Element).closest(
      'mx-tab, mx-navigation-item',
    );

    if (item) {
      // A navigation item's link leads to a place in an app, not on this page.
      event.preventDefault();
      choose(
        item,
        item.parentElement!.querySelectorAll(item.localName),
        'selected',
        write,
      );
    }
  });
}
