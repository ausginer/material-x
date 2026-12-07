/**
 * After a navigation away and back, with the page kept out of the
 * back/forward cache, the text fields and the slider have back the value that
 * the user gave them, as a native field beside them has (#214). The form runs
 * in an iframe whose history the row walks.
 */
import { describe, expect, it, onTestFinished } from 'vitest';
import { userEvent } from 'vitest/browser';

type Case = Readonly<{
  tag: string;
  module: string;
  /** What the user does in the element's focused control. */
  keys: string;
  /** The value that the user gave the element. */
  expected: string | number;
  /** Whether the element draws the value, read after the restore. */
  draws: (element: HTMLElement) => boolean;
}>;

const CASES: readonly Case[] = [
  {
    tag: 'mx-text-field',
    module: new URL('../src/text-field/text-field.ts', import.meta.url).href,
    keys: 'typed',
    expected: 'typed',
    draws: (element) => element.matches(':state(populated)'),
  },
  {
    tag: 'mx-multiline-text-field',
    module: new URL(
      '../src/text-field/multiline-text-field.ts',
      import.meta.url,
    ).href,
    keys: 'typed',
    expected: 'typed',
    draws: (element) => element.matches(':state(populated)'),
  },
  {
    tag: 'mx-slider',
    module: new URL('../src/slider/slider.ts', import.meta.url).href,
    keys: '{ArrowRight}{ArrowRight}',
    expected: 52,
    draws: (element) =>
      element
        .shadowRoot!.querySelector<HTMLElement>('.track')!
        .style.getPropertyValue('--_fraction') === '0.52',
  },
];

const CHECKBOX = new URL('../src/checkbox/checkbox.ts', import.meta.url).href;

type FrameWindow = Window &
  Readonly<{
    events: readonly string[];
    HTMLFormElement: typeof HTMLFormElement;
  }>;

/**
 * A page with a form of a native field, the element and a checked
 * `mx-checkbox`, whose state isn't the element's. The `unload` listener keeps
 * the page out of the back/forward cache. The page records each `input` and
 * `change` that reaches its document.
 */
function formPage({ tag, module }: Case): string {
  const page = `<!doctype html><form><input name=native><${tag} name=element></${tag}><mx-checkbox name=checkbox></mx-checkbox></form>
<script type=module>
window.events = [];
for (const type of ['input', 'change']) {
  document.addEventListener(type, (event) => events.push(type + ':' + event.target.localName), true);
}
addEventListener('unload', () => {});
await import(${JSON.stringify(module)});
await import(${JSON.stringify(CHECKBOX)});
document.body.dataset.ready = '';
</script>`;

  return `${URL.createObjectURL(new Blob([page], { type: 'text/html' }))}#form`;
}

async function whenAt(frame: HTMLIFrameElement, href: string): Promise<void> {
  await expect
    .poll(
      () => {
        try {
          const { contentDocument, contentWindow } = frame;

          return (
            contentWindow!.location.href === href &&
            (!href.endsWith('#form') ||
              contentDocument!.body.dataset['ready'] === '')
          );
        } catch {
          return false;
        }
      },
      { timeout: 10_000 },
    )
    .toBe(true);
}

function control(element: Element): HTMLElement {
  return element.shadowRoot!.querySelector<HTMLElement>('input, textarea')!;
}

describe('a restore after a navigation (#214)', () => {
  it.each(CASES)(
    'should give $tag back the value that the user gave it',
    async (testCase) => {
      const formURL = formPage(testCase);
      const otherURL = URL.createObjectURL(
        new Blob(['other'], { type: 'text/html' }),
      );
      const frame = document.createElement('iframe');
      document.body.append(frame);
      onTestFinished(() => {
        frame.remove();
      });
      frame.src = formURL;
      await whenAt(frame, formURL);

      const page = frame.contentDocument!;
      page.querySelector<HTMLInputElement>('[name=native]')!.focus();
      await userEvent.keyboard('native');
      control(page.querySelector('[name=element]')!).focus();
      await userEvent.keyboard(testCase.keys);
      page.querySelector<HTMLElement & { checked: boolean }>(
        'mx-checkbox',
      )!.checked = true;

      frame.contentWindow!.location.href = otherURL;
      await whenAt(frame, otherURL);
      frame.contentWindow!.history.back();
      await whenAt(frame, formURL);

      const view = frame.contentWindow as FrameWindow;
      const restored = frame.contentDocument!;
      const element = restored.querySelector<HTMLElement & { value: unknown }>(
        '[name=element]',
      )!;
      const data = new FormData(restored.querySelector('form')!);

      expect({
        native: data.get('native'),
        value: element.value,
        formValue: data.get('element'),
        draws: testCase.draws(element),
        events: [...view.events],
      }).toStrictEqual({
        native: 'native',
        value: testCase.expected,
        formValue: String(testCase.expected),
        draws: true,
        events: [],
      });
    },
  );
});
