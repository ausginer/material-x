/**
 * A page of a row's own in an iframe, whose elements upgrade from its own
 * modules: a form that holds the row's markup, and the events that reach the
 * document. The rows of a form's restore walk the frame's history, and the rows
 * of a prerendered element enter a value before its definition.
 */
import { expect, onTestFinished } from 'vitest';
import { userEvent } from 'vitest/browser';

export type FrameWindow = Window &
  Readonly<{
    /** Each `input` and `change` that reached the document, as `type:tag`. */
    events: string[];
    /** Defines the elements whose definitions the page holds. */
    release: () => void;
  }>;

export type FramePage = Readonly<{
  /** The form's markup after its native field. */
  markup: string;
  /** The modules that define the elements, in the order that they run. */
  modules: readonly string[];
  /**
   * Whether the page holds every definition until `release()`, so that a
   * prerendered element stays undefined.
   */
  isHeld?: boolean;
}>;

/**
 * A page with a form of a native field and `markup`. Its module script, after
 * the form, imports the modules, so the elements upgrade after the form is
 * parsed. The `unload` listener keeps the page out of the back/forward cache.
 */
export function pageURL({
  markup,
  modules,
  isHeld = false,
}: FramePage): string {
  const page = `<!doctype html><form><input name=native>${markup}</form>
<script type=module>
window.events = [];
for (const type of ['input', 'change']) {
  document.addEventListener(type, (event) => events.push(type + ':' + event.target.localName), true);
}
addEventListener('unload', () => {});
const define = customElements.define.bind(customElements);
const held = [];
window.release = () => {
  customElements.define = define;
  for (const definition of held) {
    define(...definition);
  }
};
${isHeld ? 'customElements.define = (...definition) => { held.push(definition); };' : ''}
${modules.map((module) => `await import(${JSON.stringify(module)});`).join('\n')}
document.body.dataset.ready = '';
</script>`;

  return `${URL.createObjectURL(new Blob([page], { type: 'text/html' }))}#form`;
}

/**
 * A page of the row's own, which marks its body a task after its `load` event,
 * when the document is completely loaded.
 */
function startURL(): string {
  const page = `<!doctype html><script>
addEventListener('load', () => setTimeout(() => { document.body.dataset.ready = ''; }));
</script>`;

  return URL.createObjectURL(new Blob([page], { type: 'text/html' }));
}

/** Waits until the frame shows `href`, and, if `isReady`, its body is marked. */
export async function whenAt(
  frame: HTMLIFrameElement,
  href: string,
  isReady = true,
): Promise<void> {
  await expect
    .poll(
      () => {
        try {
          const { contentDocument, contentWindow } = frame;

          return (
            contentWindow!.location.href === href &&
            (!isReady || contentDocument!.body.dataset['ready'] === '')
          );
        } catch {
          return false;
        }
      },
      { timeout: 10_000 },
    )
    .toBe(true);
}

/**
 * Opens `page` in a frame that the row removes when it ends. The frame's first
 * navigation, from its initial `about:blank`, replaces that entry, and WebKit
 * sometimes records it so that going back reaches the frame at `about:blank`.
 * So the frame loads a page of the row's own first, and `page` is a
 * navigation from that completely loaded document, which adds the entry that
 * `history.back()` returns to.
 */
export async function openFrame(
  page: FramePage,
): Promise<Readonly<{ frame: HTMLIFrameElement; url: string }>> {
  const url = pageURL(page);
  const frame = document.createElement('iframe');
  document.body.append(frame);
  onTestFinished(() => {
    frame.remove();
  });
  const start = startURL();
  frame.src = start;
  await whenAt(frame, start);
  frame.contentWindow!.location.href = url;
  await whenAt(frame, url);

  return { frame, url };
}

export type Restored = Readonly<{
  document: Document;
  data: FormData;
  events: readonly string[];
}>;

/**
 * Opens `page`, types into its native field, runs `act`, navigates away and
 * back, and returns the restored document, its form's data and the events
 * that reached it.
 */
export async function navigateAndBack(
  page: FramePage,
  act: (document: Document) => Promise<void> | void,
): Promise<Restored> {
  const { frame, url } = await openFrame(page);
  const otherURL = URL.createObjectURL(
    new Blob(['other'], { type: 'text/html' }),
  );

  const before = frame.contentDocument!;
  before.querySelector<HTMLInputElement>('[name=native]')!.focus();
  await userEvent.keyboard('native');
  await act(before);

  frame.contentWindow!.location.href = otherURL;
  await whenAt(frame, otherURL, false);
  frame.contentWindow!.history.back();
  await whenAt(frame, url);

  const restored = frame.contentDocument!;

  return {
    document: restored,
    data: new FormData(restored.querySelector('form')!),
    events: [...(frame.contentWindow as FrameWindow).events],
  };
}

/** The roots of the components in `root`, at any depth. */
function nestedRoots(root: ShadowRoot): readonly ShadowRoot[] {
  return [...root.querySelectorAll('*')].flatMap(({ shadowRoot }) =>
    shadowRoot ? [shadowRoot, ...nestedRoots(shadowRoot)] : [],
  );
}

/**
 * The markup of `<tag attributes>` with its root serialized as a declarative
 * one, and the roots of the components in it, as a prerendered page has them. `tag` is defined in the row's document.
 */
export function serializePrerendered(tag: string, attributes = ''): string {
  const box = document.createElement('div');
  box.innerHTML = `<${tag} ${attributes}></${tag}>`;
  document.body.append(box);
  const root = box.firstElementChild!.shadowRoot!;
  const html = `<${tag} ${attributes}><template shadowrootmode=open${root.delegatesFocus ? ' shadowrootdelegatesfocus' : ''}>${root.getHTML({ shadowRoots: [...nestedRoots(root)] })}</template></${tag}>`;
  box.remove();

  return html;
}

/**
 * The keys that put the caret at the end of a text control that holds `value`,
 * on one line, from any caret or selection. End doesn't: on macOS it scrolls
 * and moves no caret.
 */
export function keysToEndOf(value: string): string {
  return '{ArrowRight}'.repeat(value.length);
}

/** The control of an element's root: its `<input>` or `<textarea>`. */
export function control(
  element: Element,
): HTMLInputElement | HTMLTextAreaElement {
  return element.shadowRoot!.querySelector<
    HTMLInputElement | HTMLTextAreaElement
  >('input, textarea')!;
}
