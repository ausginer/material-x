// P-1 of the roving tab stop plan (#574): can a member of a connected button
// group take itself out of the tab order inside its own shadow tree, with
// `delegatesFocus`, and still be focused by the group's keys, by a script and
// by a pointer? It reads the real `mx-switch-button`, outside any group, in
// two modes, and writes each mode's tab stop by hand:
//
// - `host`: today's mechanism. The tab stop's host has `tabindex="0"`, every
//   other host `tabindex="-1"`, and no inner control has a `tabindex`.
// - `inner`: the repair. No host has a `tabindex`. Every inner `<button>` but
//   the tab stop's has `tabindex="-1"`.
//
// Copy it into packages/material-x/tests/zz-probe/ and run from
// packages/material-x, core built:
//
//   MX_TEST_ENGINES=chromium,firefox,webkit aube exec vitest run \
//     -c vitest.config.ts --project 'browser*' --silent=false tests/zz-probe
//
// Each row prints one `PROBE` line and asserts nothing.
import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import '../../src/button/switch-button.ts';

type Mode = 'host' | 'inner';

const frame = () =>
  new Promise<void>((resolve) => {
    requestAnimationFrame(() => resolve());
  });

function engine(): string {
  return navigator.userAgent.match(/(?:Chrome|Firefox|Version)\/[\d.]+/u)![0];
}

function control(member: HTMLElement): HTMLButtonElement {
  return member.shadowRoot!.querySelector('button')!;
}

/** Makes `stop` the tab stop of `members` in `mode`. */
function setTabStop(
  mode: Mode,
  members: readonly HTMLElement[],
  stop: HTMLElement | undefined,
): void {
  for (const member of members) {
    const target = mode === 'host' ? member : control(member);
    target.tabIndex = member === stop ? 0 : -1;
  }
}

/** The id of the focused element, or of the member whose control has focus. */
function focusedId(): string | null {
  const active = document.activeElement;

  if (!active || active === document.body) {
    return null;
  }

  // A member that delegated focus is the document's active element only when
  // its own control has it.
  if (active.shadowRoot && !active.shadowRoot.activeElement) {
    return `${active.id}(host)`;
  }

  return active.id;
}

async function mount(mode: Mode) {
  const before = document.createElement('button');
  before.id = 'before';
  const after = document.createElement('button');
  after.id = 'after';
  const members = ['m1', 'm2', 'm3'].map((id) => {
    const member = document.createElement('mx-switch-button');
    member.id = id;
    member.textContent = id;
    return member;
  });
  document.body.append(before, ...members, after);
  await frame();
  setTabStop(mode, members, members[0]);
  await frame();

  return { before, after, members };
}

/** The ids that `count` presses of Tab, or of Shift+Tab, focus from `from`. */
async function tabs(
  from: HTMLElement,
  count: number,
  shift = false,
): Promise<Array<string | null>> {
  from.focus();
  const ids: Array<string | null> = [];

  for (let i = 0; i < count; i += 1) {
    // oxlint-disable-next-line no-await-in-loop -- one key press per step
    await userEvent.keyboard(shift ? '{Shift>}{Tab}{/Shift}' : '{Tab}');
    ids.push(focusedId());
  }

  return ids;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('probe', () => {
  it.each(['host', 'inner'] as const)('should read mode %s', async (mode) => {
    const reading: Record<string, unknown> = {};

    {
      const { before } = await mount(mode);
      reading['tab'] = await tabs(before, 2);
    }
    document.body.replaceChildren();

    {
      const { after } = await mount(mode);
      reading['shiftTab'] = await tabs(after, 2, true);
    }
    document.body.replaceChildren();

    {
      // A script focuses a member that isn't the tab stop.
      const { before, members } = await mount(mode);
      before.focus();
      members[1]!.focus();
      reading['scriptFocusOfOther'] = focusedId();
    }
    document.body.replaceChildren();

    {
      // The group's key: the tab stop moves to the member, then it is focused,
      // as `useRovingTabindex` does.
      const { members } = await mount(mode);
      members[0]!.focus();
      setTabStop(mode, members, members[1]);
      members[1]!.focus();
      reading['keyFocus'] = focusedId();
      // Then Tab leaves the members, and Shift+Tab comes back to the stop.
      await userEvent.keyboard('{Tab}');
      reading['keyFocusThenTab'] = focusedId();
      await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
      reading['keyFocusThenShiftTab'] = focusedId();
    }
    document.body.replaceChildren();

    {
      // A pointer presses a member that isn't the tab stop.
      const { before, members } = await mount(mode);
      before.focus();
      await userEvent.click(members[1]!);
      reading['clickOfOther'] = focusedId();
    }
    document.body.replaceChildren();

    {
      // No member is the tab stop, as when none can take focus.
      const { before } = await mount(mode);
      const members = [...document.querySelectorAll('mx-switch-button')];
      setTabStop(mode, members as HTMLElement[], undefined);
      reading['tabWithNoStop'] = await tabs(before, 1);
    }
    document.body.replaceChildren();

    if (mode === 'inner') {
      // The page's own `tabindex` on a host that isn't the tab stop, and on
      // the tab stop.
      {
        const { before, members } = await mount(mode);
        members[1]!.setAttribute('tabindex', '0');
        reading['pageZeroOnOther'] = await tabs(before, 2);
      }
      document.body.replaceChildren();

      {
        const { before, members } = await mount(mode);
        members[0]!.setAttribute('tabindex', '-1');
        reading['pageMinusOneOnStop'] = await tabs(before, 1);
      }
      document.body.replaceChildren();

      {
        // What a row that reads a host's `tabIndex` reads when no host has
        // the attribute.
        const { members } = await mount(mode);
        reading['hostTabIndexProperty'] = members.map(
          (member) => member.tabIndex,
        );
      }
    }

    console.log('PROBE', engine(), mode, JSON.stringify(reading));
    expect(true).toBe(true);
  });
});
