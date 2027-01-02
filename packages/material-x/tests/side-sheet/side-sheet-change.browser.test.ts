/**
 * `repo:RD-221` properties 7 and 12: the focus at a change of
 * `mx-side-sheet`'s variant, inside a slotted element and in what the page has
 * open over the sheet, S22 and S23 of `.plan/side-sheets-1/side-sheets-plan.md`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import '../../src/chip/input-chip.ts';
import '../../src/text-field/multiline-text-field.ts';
import '../../src/text-field/text-field.ts';
import { clickCentre, nextFrame } from '../browser.ts';
import { TAB } from '../focus-indicator.ts';
import { createLongText, stopsAtScroller } from '../scroller.fixtures.ts';
import {
  createButton,
  createSheet,
  deepActiveElement,
  open,
  start,
  stopsFrom,
  VARIANTS,
  type Sheet,
} from './side-sheet.fixtures.ts';

/** An element of the page with two fields in its shadow tree. */
type Fields = HTMLElement & Readonly<{ fields: readonly HTMLInputElement[] }>;

function defineFields(name: string, init: ShadowRootInit): void {
  customElements.define(
    name,
    class extends HTMLElement {
      readonly fields: readonly HTMLInputElement[] = [
        createField(),
        createField(),
      ];

      constructor() {
        super();
        this.attachShadow(init).append(...this.fields);
      }
    },
  );
}

/** The text fields in which typing goes on, by name. */
const TEXT_FIELDS: ReadonlyArray<
  readonly [name: string, create: () => HTMLElement & { value: string | null }]
> = [
  ['mx-text-field', () => document.createElement('mx-text-field')],
  [
    'mx-multiline-text-field',
    () => document.createElement('mx-multiline-text-field'),
  ],
  ['textarea', () => document.createElement('textarea')],
  ...['text', 'search', 'password', 'email', 'number', 'tel', 'url'].map(
    (type) =>
      [
        `input type="${type}"`,
        () => {
          const field = document.createElement('input');
          field.type = type;

          return field;
        },
      ] as const,
  ),
];

/** A native field whose caret is at 3. */
function createField(): HTMLInputElement {
  const field = document.createElement('input');
  field.value = 'abcdef';
  field.setSelectionRange(3, 3);

  return field;
}

defineFields('test-fields', { mode: 'open' });
defineFields('test-delegating-fields', { mode: 'open', delegatesFocus: true });
defineFields('test-closed-fields', { mode: 'closed' });

/** An open sheet with a frame that its field fills. */
async function openWithFrame(
  modal: boolean,
): Promise<
  readonly [sheet: Sheet, frame: HTMLIFrameElement, field: HTMLInputElement]
> {
  const frame = document.createElement('iframe');
  frame.style.cssText = 'inline-size: 200px; block-size: 60px; border: 0;';
  frame.srcdoc =
    '<!doctype html><style>* { margin: 0; box-sizing: border-box; } input { inline-size: 200px; block-size: 60px; }</style><input value="abcdef">';
  const loaded = new Promise((resolve) => {
    frame.addEventListener('load', resolve);
  });
  const sheet = await createSheet({ content: [frame] });
  await loaded;
  await open(sheet, modal);

  return [sheet, frame, frame.contentDocument!.querySelector('input')!];
}

/** The sheet's close button, which closes it as a page's does. */
function connectClose({ host }: Sheet): HTMLElement {
  const close = host.querySelector<HTMLElement>('[slot=close]')!;
  close.addEventListener('click', () => {
    host.requestClose();
  });

  return close;
}

/** What has focus, whether a Space leaves the sheet open, and Tab's next stop. */
async function pressAfterChange({ host }: Sheet): Promise<readonly unknown[]> {
  const focused = deepActiveElement();
  await userEvent.keyboard(' ');
  const isOpen = host.open;
  await userEvent.keyboard(TAB);

  return [focused, isOpen, document.activeElement];
}

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
});

describe.each(VARIANTS)(
  'mx-side-sheet focus inside a slotted element, at a change to the %s sheet (S22)',
  (_variant, modal) => {
    it.each(TEXT_FIELDS)(
      'should keep the caret and the selection of a field that a person types in, %s',
      async (_name, create) => {
        const field = create();
        const sheet = await createSheet({ content: [field] });
        await open(sheet, !modal);
        field.focus();
        await userEvent.keyboard('123456{ArrowLeft}{ArrowLeft}{ArrowLeft}');
        start(sheet, modal);
        await userEvent.keyboard('7');
        const typed = field.value;
        await userEvent.keyboard(
          '{Shift>}{ArrowLeft}{ArrowLeft}{ArrowLeft}{/Shift}',
        );
        start(sheet, !modal);
        await userEvent.keyboard('8');

        expect([typed, field.value]).toEqual(['1237456', '18456']);
      },
    );

    it('should keep focus on the remove button of an input chip', async () => {
      const chip = document.createElement('mx-input-chip');
      chip.textContent = 'Travel';
      chip.setAttribute('removelabel', 'Remove');
      const sheet = await createSheet({ content: [chip] });
      await open(sheet, !modal);
      const remove = chip.shadowRoot!.querySelector<HTMLElement>('.remove')!;
      remove.focus();
      start(sheet, modal);

      expect(deepActiveElement()).toBe(remove);
    });

    it.each(['test-fields', 'test-delegating-fields'])(
      'should keep focus on the second field of %s, reached by Tab from its first',
      async (name) => {
        const element = document.createElement(name) as Fields;
        const sheet = await createSheet({ content: [element] });
        await open(sheet, !modal);
        const [first, second] = element.fields;
        first!.focus();
        await userEvent.keyboard(TAB);
        second!.setSelectionRange(3, 3);
        start(sheet, modal);
        await userEvent.keyboard('X');

        expect([deepActiveElement(), second!.value]).toEqual([
          second,
          'abcXdef',
        ]);
      },
    );

    it('should keep focus and the caret in a closed shadow tree around the sheet', async () => {
      const field = createField();
      const sheet = await createSheet({ content: [field] });
      const outer = document.createElement('div');
      const root = outer.attachShadow({ mode: 'closed' });
      sheet.row.append(outer);
      root.append(sheet.host);
      await open(sheet, !modal);
      field.focus();
      field.setSelectionRange(3, 3);
      start(sheet, modal);
      await userEvent.keyboard('X');

      expect([root.activeElement, field.value]).toEqual([field, 'abcXdef']);
    });

    it('should keep focus in a frame whose field a press focused', async () => {
      const [sheet, frame, field] = await openWithFrame(!modal);
      let pressed = 'none';
      field.ownerDocument.addEventListener('mousedown', ({ target }) => {
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion
        pressed = (target as Element).localName;
      });
      await clickCentre(frame);
      // The message tells a press that focused nothing in the frame from a page
      // that the browser doesn't take for focused (#1418).
      expect(
        [document.activeElement, field.matches(':focus')],
        `the frame’s active element: ${field.ownerDocument.activeElement?.localName}, the frame’s hasFocus(): ${field.ownerDocument.hasFocus()}, the page’s hasFocus(): ${document.hasFocus()}, the frame’s last mousedown: ${pressed}`,
      ).toEqual([frame, true]);
      start(sheet, modal);
      await nextFrame();

      expect(document.activeElement).toBe(frame);
    });

    it('should let a person type on in a frame’s field that the page focuses right after the change', async () => {
      const [sheet, , field] = await openWithFrame(!modal);
      field.focus();
      field.setSelectionRange(3, 3);
      start(sheet, modal);
      field.focus();
      await userEvent.keyboard('X');

      expect(field.value).toBe('abcXdef');
    });

    it('should keep focus on the scroller that Tab reached, where the browser stops at one', async ({
      skip,
    }) => {
      skip(!(await stopsAtScroller()), 'the browser stops at no scroller');
      const sheet = await createSheet({ content: [createLongText()] });
      const close = sheet.host.querySelector<HTMLElement>('[slot=close]')!;
      await open(sheet, !modal);
      const [before] = await stopsFrom(sheet, close, 1);
      start(sheet, modal);
      const after = deepActiveElement();
      await userEvent.keyboard('{PageDown}');
      await expect.poll(() => sheet.content.scrollTop).toBeGreaterThan(0);
      const [again] = await stopsFrom(sheet, close, 1);

      expect([
        before,
        after,
        again,
        sheet.content.hasAttribute('tabindex'),
      ]).toEqual([sheet.content, sheet.content, sheet.content, false]);
    });

    it('should keep focus on the dialog', async () => {
      const sheet = await createSheet({
        close: false,
        content: [document.createElement('p')],
      });
      await open(sheet, !modal);
      start(sheet, modal);
      await nextFrame();

      expect(deepActiveElement()).toBe(sheet.dialog);
    });

    it('should focus no other element of the sheet meanwhile', async () => {
      const sheet = await createSheet();
      await open(sheet, !modal);
      sheet.first.focus();
      const focused: Array<EventTarget | null> = [];
      sheet.host.addEventListener('focusin', ({ target }) => {
        focused.push(target);
      });
      start(sheet, modal);
      await nextFrame();

      expect(focused).toEqual([sheet.first]);
    });

    it('should move focus to the sheet itself, where a Space presses nothing, when a closed shadow tree takes none', async () => {
      const element = document.createElement('test-closed-fields') as Fields;
      const sheet = await createSheet({ content: [element] });
      const close = connectClose(sheet);
      await open(sheet, !modal);
      element.fields[0]!.focus();
      const before = document.activeElement;
      start(sheet, modal);

      expect([before, ...(await pressAfterChange(sheet))]).toEqual([
        element,
        sheet.dialog,
        true,
        close,
      ]);
    });

    it('should move focus to the sheet itself, where a Space presses nothing, from the item of an auto popover, which closes', async () => {
      const popover = document.createElement('div');
      popover.popover = 'auto';
      const item = createButton('Item');
      popover.append(item);
      const trigger = createButton('Menu');
      trigger.popoverTargetElement = popover;
      const sheet = await createSheet({ content: [trigger, popover] });
      const close = connectClose(sheet);
      await open(sheet, !modal);
      await clickCentre(trigger);
      item.focus();
      const before = [document.activeElement, popover.matches(':popover-open')];
      start(sheet, modal);

      const isShown = popover.matches(':popover-open');

      expect([before, isShown, ...(await pressAfterChange(sheet))]).toEqual([
        [item, true],
        false,
        sheet.dialog,
        true,
        close,
      ]);
    });
  },
);

/** The page's modal dialog, with a button that closes it, in `parent`. */
function createConfirm(
  parent: HTMLElement,
): readonly [confirm: HTMLDialogElement, button: HTMLButtonElement] {
  const confirm = document.createElement('dialog');
  // It overlaps the sheet, and the button is at the overlap.
  confirm.style.cssText =
    'box-sizing: border-box; inline-size: 900px; block-size: 300px; margin: auto; padding: 0; border: 0;';
  const button = createButton('Keep');
  button.style.cssText =
    'position: absolute; inset: 100px 20px auto auto; inline-size: 100px; block-size: 40px;';
  button.addEventListener('click', () => {
    confirm.close();
  });
  confirm.append(button);
  parent.append(confirm);

  return [confirm, button];
}

function centreHit(element: Element): Element | null {
  const { left, top, width, height } = element.getBoundingClientRect();

  return document.elementFromPoint(left + width / 2, top + height / 2);
}

describe('mx-side-sheet change with the page’s dialog open over it (S8, S23)', () => {
  it.each([
    ['of the page', ({ row }: Sheet) => row],
    ['slotted in the sheet', ({ host }: Sheet) => host],
  ])(
    'should leave focus in a dialog %s at a change to the standard sheet',
    async (_place, parentOf) => {
      const sheet = await createSheet();
      const [confirm, button] = createConfirm(parentOf(sheet));
      await open(sheet, true);
      confirm.showModal();
      button.focus();
      start(sheet, false);
      await nextFrame();

      expect([document.activeElement, confirm.open]).toEqual([button, true]);
    },
  );

  it('should cover the dialog at a change to the modal sheet', async () => {
    const sheet = await createSheet({
      content: [document.createElement('mx-text-field')],
    });
    const [confirm, button] = createConfirm(sheet.row);
    await open(sheet, false);
    confirm.showModal();
    const before = centreHit(button);
    start(sheet, true);

    expect([before, sheet.host.contains(centreHit(button))]).toEqual([
      button,
      true,
    ]);
  });

  it('should keep the caret when the page changes the sheet in the dialog’s close event', async () => {
    const field = document.createElement('mx-text-field');
    const sheet = await createSheet({ content: [field] });
    const [confirm, button] = createConfirm(sheet.row);
    confirm.addEventListener('close', () => {
      start(sheet, true);
    });
    await open(sheet, false);
    field.focus();
    await userEvent.keyboard('abcdef{ArrowLeft}{ArrowLeft}{ArrowLeft}');
    confirm.showModal();
    await clickCentre(button);
    await expect.poll(() => sheet.dialog.matches(':modal')).toBe(true);
    await userEvent.keyboard('X');

    expect([confirm.open, field.value]).toEqual([false, 'abcXdef']);
  });
});
