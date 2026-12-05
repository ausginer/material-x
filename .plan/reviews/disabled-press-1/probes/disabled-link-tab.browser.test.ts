// Feature proof of #559 (#166 r2): Tab past a disabled link element, and a
// disabled mx-link-button whose host has a consumer's `tabindex="0"`.
//
// Copy it to packages/material-x/tests/ and run, from packages/material-x,
// one engine at a time:
//   MX_TEST_ENGINES=<engine> aube exec vitest run -c vitest.config.ts \
//     tests/disabled-link-tab.browser.test.ts --silent=false
// Each case logs one `READ` line. Reading: ../checks/disabled-link-tab.txt.
import { afterEach, it } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import '../src/button-group/button-group.ts';
import '../src/button/link-button.ts';
import '../src/list/list-link-item.ts';
import '../src/list/list.ts';
import { nextFrame } from './browser.ts';

const CASES = {
  'mx-link-button own': '<mx-link-button href="#x" disabled>L</mx-link-button>',
  'mx-link-button in disabled group':
    '<mx-button-group disabled><mx-link-button href="#x">L</mx-link-button></mx-button-group>',
  'mx-list-link-item own':
    '<mx-list><mx-list-link-item href="#x" disabled>I</mx-list-link-item></mx-list>',
  'mx-link-button own, host tabindex=0':
    '<mx-link-button href="#x" disabled tabindex="0">L</mx-link-button>',
  'mx-link-button enabled (control)':
    '<mx-link-button href="#x">L</mx-link-button>',
  'mx-list-link-item enabled (control)':
    '<mx-list><mx-list-link-item href="#x">I</mx-list-link-item></mx-list>',
} as const;

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
  document.body.replaceChildren();
});

function name(element: Element | null): string {
  if (element == null) return 'null';
  return element.id || element.localName;
}

async function setup(html: string) {
  const before = Object.assign(document.createElement('button'), {
    id: 'before',
    textContent: 'before',
  });
  const wrapper = document.createElement('div');
  wrapper.innerHTML = html;
  const after = Object.assign(document.createElement('button'), {
    id: 'after',
    textContent: 'after',
  });
  document.body.append(before, wrapper, after);
  await nextFrame();
  await nextFrame();
  const element = wrapper.querySelector<HTMLElement>(
    'mx-link-button, mx-list-link-item',
  )!;
  before.focus();
  return { before, element };
}

for (const [label, html] of Object.entries(CASES)) {
  it(label, async () => {
    const reads: string[] = [];

    let { element } = await setup(html);
    await userEvent.keyboard('{Tab}');
    reads.push(`tab=${name(document.activeElement)}`);
    document.body.replaceChildren();

    ({ element } = await setup(html));
    const host = element.shadowRoot!.querySelector<HTMLElement>('a, .host')!;
    const { left, top, width, height } = host.getBoundingClientRect();
    await commands.pointerMove(left + width / 2, top + height / 2, 1);
    await commands.pointerPress(left + width / 2, top + height / 2);
    await commands.pointerRelease();
    await nextFrame();
    reads.push(`press=${name(document.activeElement)}`);
    document.body.replaceChildren();

    ({ element } = await setup(html));
    element.focus();
    reads.push(`focus()=${name(document.activeElement)}`);

    console.log(`READ ${label}: ${reads.join(' ')}`);
  });
}
