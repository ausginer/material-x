/**
 * The playground (`repo:RD-172` property 7): a change of a control sets or
 * removes the subject's attribute, and the code shows the subject's start tag
 * at once. The copy button copies the code as shown. A subject that only a
 * script opens has a _Show_ button that opens it.
 */
import { announce } from '../spec/status.ts';
import { ABSENT } from './playground-values.ts';
import { setAttribute, writeStartTag, type Attribute } from './start-tag.ts';

type Control = HTMLElement & { value: string | null; checked: boolean };

export function setUpPlayground(document: Document): void {
  const playground = document.querySelector<HTMLElement>('.playground');

  if (!playground) {
    return;
  }

  const tag = playground.dataset['subject']!;
  const subject = playground.querySelector(`.playground-instance ${tag}`)!;
  const startTag = playground.querySelector('.playground-tag')!;
  const code = playground.querySelector('.code-block')!;
  let attributes = JSON.parse(
    playground.dataset['attributes']!,
  ) as readonly Attribute[];

  playground.addEventListener('change', ({ target }) => {
    const control = (target as Element).closest<Control>('[data-attribute]');

    if (!control) {
      return;
    }

    const attribute = control.dataset['attribute']!;
    let value: string | null;

    if (control.localName === 'mx-switch') {
      // The switch is controlled: it takes the state that it asked for.
      control.checked = !control.checked;
      value = control.checked ? '' : null;
    } else {
      // The pressed member's value is the choice.
      const choice = (target as Control).value!;
      control.value = choice;
      value = choice === ABSENT ? null : choice;
    }

    attributes = setAttribute(attributes, attribute, value);

    if (value === null) {
      subject.removeAttribute(attribute);
    } else {
      subject.setAttribute(attribute, value);
    }

    startTag.textContent = writeStartTag(tag, attributes);
  });

  // A subject that only a script opens, such as a dialog, has a button that
  // shows it.
  playground
    .querySelector('.playground-show')
    ?.addEventListener('click', () => {
      const opener = subject as Element &
        Partial<Record<'show' | 'showModal', () => void>>;

      (opener.showModal ?? opener.show)!.call(subject);
    });

  playground.querySelector('.copy-code')!.addEventListener('click', () => {
    navigator.clipboard.writeText(code.textContent).then(
      () => {
        announce(document, 'Copied the code');
      },
      () => {
        announce(document, 'The code couldn’t be copied');
      },
    );
  });
}
