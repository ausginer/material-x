/**
 * The playground and the variants (`repo:RD-172` properties 7 and 8). A
 * change of a control sets or removes the subject's attribute, or selects a
 * radio button as a press does. The page keeps the state of each instance, and
 * the playground's code and controls show the attributes at once. The copy
 * button copies the code as shown. A subject that only a script opens has a
 * _Show_ button that opens it, and the buttons of its markup close it.
 */
import type Snackbar from '@ydinjs/material-x/snackbar/snackbar.js';
import { pieceClass, syntaxClass } from '../code/syntax.ts';
import {
  announce,
  announceFailure,
  showCopied,
  showSnackbar,
} from '../spec/status.ts';
import {
  keepState,
  selectRadio,
  type WriteAttribute,
} from './instance-state.ts';
import { ABSENT } from './playground-values.ts';
import { startTagPieces } from './start-tag.ts';

type Control = HTMLElement & { value: string | null; checked: boolean };

/** A dialog, a bottom sheet or a snackbar. */
type Openable = Element & {
  showModal?: () => void;
  close: () => void;
};

const writeAttribute: WriteAttribute = (element, name, value) => {
  if (value === null) {
    element.removeAttribute(name);
  } else {
    element.setAttribute(name, value);
  }
};

export function setUpPlayground(document: Document): void {
  const playground = document.querySelector<HTMLElement>('.playground');

  if (!playground) {
    return;
  }

  const instance = playground.querySelector('.playground-instance')!;
  const code = playground.querySelector('.code-block')!;
  const elements = [...instance.querySelectorAll('*')];
  const subject = instance.querySelector(playground.dataset['subject']!)!;
  const startTags = code.querySelectorAll('.playground-tag');
  const controls = playground.querySelector('.playground-controls');
  // The elements that the code writes, with the attributes that it shows. An
  // element of the instance also has those that it and the build write on it.
  const markup = document.createElement('template');
  markup.innerHTML = code.textContent;
  const written = markup.content.querySelectorAll('*');

  const createSpan = (
    className: string,
    ...nodes: ReadonlyArray<Node | string>
  ) => {
    const span = document.createElement('span');
    span.className = className;
    span.append(...nodes);
    return span;
  };

  const write: WriteAttribute = (element, name, value) => {
    const index = elements.indexOf(element);
    const shown = written[index]!;

    writeAttribute(element, name, value);
    writeAttribute(shown, name, value);
    startTags[index]!.replaceChildren(
      ...startTagPieces(
        shown.localName,
        Array.from(shown.attributes, (each) => [each.name, each.value]),
      ).flatMap(({ kind: piece, parts }) => {
        const nodes = parts.map(([text, kind]) =>
          kind ? createSpan(syntaxClass(kind), text) : text,
        );

        return piece ? createSpan(pieceClass(piece), ...nodes) : nodes;
      }),
    );

    if (element === subject) {
      const control = controls?.querySelector<Control>(
        `[data-attribute="${name}"]`,
      );

      // Each control is controlled: it takes the state that it is given.
      if (control?.localName === 'mx-switch') {
        control.checked = value !== null;
      } else if (control) {
        control.value = value ?? ABSENT;
      }
    }
  };

  keepState(instance, write);

  for (const variant of document.querySelectorAll('.variant-instance')) {
    keepState(variant, writeAttribute);
  }

  controls?.addEventListener('change', ({ target }) => {
    const control = (target as Element).closest<Control>('[data-attribute]')!;
    const attribute = control.dataset['attribute']!;

    if (control.localName === 'mx-switch') {
      // The switch still has the state from before the press.
      if (
        subject.localName === 'mx-radio' &&
        attribute === 'checked' &&
        !control.checked
      ) {
        selectRadio(subject, instance, write);
      } else {
        write(subject, attribute, control.checked ? null : '');
      }
    } else {
      // The pressed member's value is the choice.
      const { value } = target as Control;
      write(subject, attribute, value === ABSENT ? null : value);
    }
  });

  const show = playground.querySelector('.playground-show');

  if (show) {
    const opened = subject as Openable;

    show.addEventListener('click', () => {
      if (opened.showModal) {
        opened.showModal();
      } else {
        // The page's other snackbar, the copy's message, closes.
        showSnackbar(document, opened as Snackbar);
      }
    });
    opened.addEventListener('click', ({ target }) => {
      // A press on a bottom sheet's drag handle has the sheet as its target.
      if (
        (target as Element).closest(
          'mx-button, mx-icon-button, mx-list-button-item',
        )
      ) {
        opened.close();
      }
    });
  }

  const copy = playground.querySelector('.copy-code')!;

  copy.addEventListener('click', () => {
    navigator.clipboard.writeText(code.textContent).then(
      () => {
        showCopied(copy);
        announce(document, 'Copied the code');
      },
      () => {
        announceFailure(document, 'The code couldn’t be copied');
      },
    );
  });
}
