/**
 * The code cards' behaviour (`repo:RD-173` property 4): a pressed tab is the
 * selected one, and the copy button copies the snippet that the card shows.
 */
import '@ydinjs/material-x/button/icon-button.js';
import '@ydinjs/material-x/tabs/tab-panel.js';
import '@ydinjs/material-x/tabs/tab.js';
import '@ydinjs/material-x/tabs/tabs.js';

function setUpCodeCard(card: HTMLElement): void {
  const tabs = [...card.querySelectorAll('mx-tab')];
  const snippets = [...card.querySelectorAll('pre > code')];
  const status = card.querySelector('.code-status')!;

  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      for (const other of tabs) {
        other.selected = other === tab;
      }
    });
  }

  card.querySelector('.code-copy')!.addEventListener('click', () => {
    // A card without tabs shows its one snippet.
    const shown = Math.max(
      tabs.findIndex(({ selected }) => selected),
      0,
    );
    const label = tabs[shown]?.textContent.trim() ?? 'the code';

    navigator.clipboard.writeText(snippets[shown]!.textContent).then(
      () => {
        status.textContent = `Copied ${label}`;
      },
      () => {
        status.textContent = `Couldn’t copy ${label}`;
      },
    );
  });

  // A control of the preview is controlled: its `change` asks for the other value.
  card.querySelector('.code-well')?.addEventListener('change', ({ target }) => {
    const control = target as HTMLElementTagNameMap['mx-switch-button'];
    control.checked = !control.checked;
  });
}

for (const card of document.querySelectorAll<HTMLElement>('.code-card')) {
  setUpCodeCard(card);
}
