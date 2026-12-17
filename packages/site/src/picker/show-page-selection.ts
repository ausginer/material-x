/**
 * Shows the page's selection and scheme in Home's recolour bar at its first
 * frame (`repo:RD-170` property 9). The head's script has left both on the
 * root, and storage can hold another tab's by now (`repo:RD-186`). Home inlines
 * this function's source after the bar, so it runs before the elements are
 * defined and refers to nothing outside itself. Home's stylesheet displays the
 * bar's controls only once the parser has passed this script, because an engine
 * can style or draw the bar before it parses the script. It writes what the
 * elements' own scripts later read and write: their attributes, and the states
 * that the snapshot gives them as `marker`.
 */
export function showPageSelection(
  marker: string,
  hexes: Readonly<Record<string, string>>,
  labels: Readonly<Record<string, string>>,
): void {
  const bar = document.querySelector('.recolour')!;
  const check = (control: Element, isChecked: boolean) => {
    const states = new Set(control.getAttribute(marker)?.split(' '));

    if (isChecked) {
      states.add('checked');
    } else {
      states.delete('checked');
    }

    control.toggleAttribute('checked', isChecked);
    control.setAttribute(marker, [...states].join(' '));
  };

  const { scheme, seed, variant } = document.documentElement.dataset;

  if (
    scheme
      ? scheme === 'dark'
      : matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    check(bar.querySelector('mx-switch')!, true);
  }

  // The head's script checks the theme's colours, and not its names.
  if (
    seed &&
    variant &&
    Object.hasOwn(hexes, seed) &&
    Object.hasOwn(labels, variant)
  ) {
    bar.querySelector<HTMLInputElement>(`input[value="${seed}"]`)!.checked =
      true;
    bar
      .querySelector('mx-connected-button-group')!
      .setAttribute('value', variant);

    for (const member of bar.querySelectorAll('mx-switch-button')) {
      check(member, member.getAttribute('value') === variant);
    }

    bar.querySelector('.selection')!.textContent =
      `${hexes[seed]} · ${labels[variant]}`;
  }
}
