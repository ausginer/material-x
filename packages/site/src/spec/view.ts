/**
 * _Rendered_ or _Markdown_, and _Copy as Markdown_ (`repo:RD-162` property
 * 5). The page loads the highlighted copy of its `.md` file when a reader first
 * chooses _Markdown_ (`repo:RD-245` property 5), and the `.md` file when a
 * reader first copies, and neither before. The choice is neither stored nor in
 * the address.
 */
import { effect, signal } from '@preact/signals-core';
import { announce, announceFailure, showCopied } from './status.ts';

type View = 'rendered' | 'markdown';

type Choice = HTMLElement & { value: string | null };

async function fetchText(address: string): Promise<string> {
  const response = await fetch(address);

  if (!response.ok) {
    throw new Error(`${address} answered ${response.status}`);
  }

  return await response.text();
}

export function setUpView(document: Document): void {
  const group = document.querySelector<Choice>('.spec-view');

  // `/material-x/spec/` itself has no toolbar.
  if (!group) {
    return;
  }

  const article = document.querySelector<HTMLElement>('.spec-article')!;
  const source = document.querySelector<HTMLElement>('.spec-markdown')!;
  const { href } = document.querySelector<HTMLLinkElement>(
    'link[rel="alternate"][type="text/markdown"]',
  )!;
  const view = signal<View>('rendered');
  let markdown: Promise<string> | undefined;
  let drawing: Promise<void> | undefined;

  // While the group has a value, it decides which member is checked, so the
  // pressed member's value is the choice, and pressing the chosen one again
  // keeps it.
  group.addEventListener('change', ({ target }) => {
    view.value = (target as Choice).value as View;
  });

  effect(() => {
    const shown = view.value;

    // Each write is a change, so that loading the page changes nothing.
    if (group.value !== shown) {
      group.value = shown;
    }

    if (article.hidden !== (shown === 'markdown')) {
      article.hidden = shown === 'markdown';
      source.hidden = !article.hidden;
    }

    if (shown === 'markdown') {
      // The build wrote the file, with the copy's text escaped.
      drawing ??= fetchText(source.dataset['highlighted']!).then((html) => {
        source.querySelector('code')!.innerHTML = html;
      });
      drawing.catch(() => {
        announceFailure(document, 'The Markdown couldn’t be loaded');
      });
    }
  });

  const copy = document.querySelector('.copy-markdown')!;

  copy.addEventListener('click', () => {
    // The item takes the text's promise, so the press still allows the
    // write once the file has loaded.
    markdown ??= fetchText(href);
    const blob = markdown.then(
      (text) => new Blob([text], { type: 'text/plain' }),
    );

    navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })]).then(
      () => {
        showCopied(copy);
        announce(document, 'Copied the page as Markdown');
      },
      () => {
        announceFailure(document, 'The Markdown couldn’t be copied');
      },
    );
  });
}
