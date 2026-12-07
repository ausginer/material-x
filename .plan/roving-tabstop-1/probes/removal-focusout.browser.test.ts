// The architect's probe for the ruling of 2026-12-07 on the blocker of the
// report. Run from packages/core as a test file, with MX_TEST_ENGINES set to
// each engine: where is a focused item, removed from a host's slot, when a
// `focusout` reaches the host?
import { expect, it } from 'vitest';

it('probe: where a removed focused item is when focusout reaches the host', async () => {
  const host = document.createElement('div');
  const root = host.attachShadow({ mode: 'open' });
  const slot = document.createElement('slot');
  root.append(slot);
  const items = [0, 1, 2].map((i) => {
    const button = document.createElement('button');
    button.textContent = String(i);
    return button;
  });
  host.append(...items);
  document.body.append(host);
  await new Promise((resolve) => requestAnimationFrame(resolve));
  const log: unknown[] = [];
  host.addEventListener('focusout', (event) => {
    log.push({
      inHost: items[1]!.parentNode === host,
      assigned: slot.assignedElements().includes(items[1]!),
      isConnected: items[1]!.isConnected,
      related: event.relatedTarget,
    });
  });
  slot.addEventListener('slotchange', () => log.push('slotchange'));
  items[1]!.focus();
  items[1]!.remove();
  log.push('after remove');
  await new Promise((resolve) => requestAnimationFrame(resolve));
  // The assertion fails on purpose, so the log is printed.
  expect(log).toEqual([]);
});
