import { internals } from '@ydinjs/core/element.js';
import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import '../../src/select/select.ts';
import type Option from '../../src/select/option.ts';

function createOption(html: string): Option {
  const select = document.createElement('mx-select');
  select.innerHTML = html;
  document.body.append(select);

  return select.querySelector('mx-option')!;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('mx-option', () => {
  it('should have the option role', () => {
    const option = createOption('<mx-option>Apple</mx-option>');

    expect(internals(option).role).toBe('option');
  });

  it('should not be selected while its value isn’t the select’s', () => {
    const option = createOption('<mx-option>Apple</mx-option>');

    expect([
      internals(option).ariaSelected,
      option.matches(':state(selected)'),
    ]).toEqual(['false', false]);
  });

  it('should be selected while its value is the select’s', () => {
    const option = createOption('<mx-option>Apple</mx-option>');
    option.parentElement!.setAttribute('value', 'Apple');

    expect([
      internals(option).ariaSelected,
      option.matches(':state(selected)'),
    ]).toEqual(['true', true]);
  });

  it('should be aria-disabled while disabled', () => {
    const option = createOption('<mx-option disabled>Apple</mx-option>');

    expect(internals(option).ariaDisabled).toBe('true');
  });

  it('should not be aria-disabled once enabled', () => {
    const option = createOption('<mx-option disabled>Apple</mx-option>');

    option.disabled = false;

    expect(internals(option).ariaDisabled).toBeNull();
  });

  it('should take its label’s text as its value by default', () => {
    const option = createOption(
      '<mx-option><span slot="lead">L</span>  Green \n apple <span slot="trail">T</span></mx-option>',
    );

    expect(option.value).toBe('Green apple');
  });

  it('should take its value attribute', () => {
    const option = createOption('<mx-option value="a">Apple</mx-option>');

    expect(option.value).toBe('a');
  });

  it('should set its value attribute from the property', () => {
    const option = createOption('<mx-option>Apple</mx-option>');

    option.value = 'a';

    expect(option.getAttribute('value')).toBe('a');
  });

  it('should take no focus from a script', () => {
    const option = createOption('<mx-option>Apple</mx-option>');

    option.focus();

    expect(document.activeElement).not.toBe(option);
  });

  it('should take no focus from a press', async () => {
    const option = createOption('<mx-option>Apple</mx-option>');
    const select = option.parentElement!;
    select.focus();
    await userEvent.keyboard('{ArrowDown}');

    await userEvent.click(option);

    expect(document.activeElement).toBe(select);
  });

  it('should be active only while the menu is open', async () => {
    const option = createOption('<mx-option>Apple</mx-option>');
    const select = option.parentElement!;
    const states: boolean[] = [];

    select.focus();
    await userEvent.keyboard('{ArrowDown}');
    states.push(option.matches(':state(active)'));
    await userEvent.keyboard('{Escape}');
    states.push(option.matches(':state(active)'));

    expect(states).toEqual([true, false]);
  });
});
