import { describe, expect, it } from 'vitest';
import { Typeahead } from '../../src/utils/Typeahead.ts';

const FRUITS = [
  'Apple',
  'Apricot',
  'Banana',
  'Bandana',
  'Blueberry',
  'Cherry',
  'Ice cream',
  'Ice tea',
] as const;

type Fruit = (typeof FRUITS)[number];

function createTypeahead(): Typeahead<Fruit> {
  return new Typeahead<Fruit>((fruit) => fruit);
}

/** Types each character 100 ms after the last, from `start`. */
function type(
  typeahead: Typeahead<Fruit>,
  text: string,
  active: Fruit | undefined,
  start = 0,
  items: readonly Fruit[] = FRUITS,
): Fruit | undefined {
  let current = active;
  let time = start;

  for (const character of text) {
    current = typeahead.find(character, time, items, current) ?? current;
    time += 100;
  }

  return current;
}

describe('Typeahead', () => {
  it('should match the start of a label case-insensitively', () => {
    expect(type(createTypeahead(), 'c', undefined)).toBe('Cherry');
  });

  it('should match a string of several characters', () => {
    expect(type(createTypeahead(), 'band', undefined)).toBe('Bandana');
  });

  it('should keep the item that the string matched while more of its label is typed', () => {
    expect(type(createTypeahead(), 'ap', 'Apple')).toBe('Apricot');
  });

  it('should search from the item after the active one', () => {
    expect(type(createTypeahead(), 'b', 'Banana')).toBe('Bandana');
  });

  it('should wrap to the first items', () => {
    expect(type(createTypeahead(), 'a', 'Cherry')).toBe('Apple');
  });

  it('should move through the items that start with a repeated character', () => {
    const typeahead = createTypeahead();

    expect(type(typeahead, 'bbb', undefined)).toBe('Blueberry');
  });

  it('should wrap a repeated character to the first item that starts with it', () => {
    expect(type(createTypeahead(), 'bbbb', undefined)).toBe('Banana');
  });

  it('should start a new string after a pause of 500 ms', () => {
    const typeahead = createTypeahead();

    const first = type(typeahead, 'b', undefined, 0);
    const second = type(typeahead, 'c', first, 600);

    expect(second).toBe('Cherry');
  });

  it('should continue the string after a pause of less than 500 ms', () => {
    const typeahead = createTypeahead();

    const first = type(typeahead, 'b', undefined, 0);
    const second = type(typeahead, 'l', first, 499);

    expect(second).toBe('Blueberry');
  });

  it('should match a space inside a string', () => {
    expect(type(createTypeahead(), 'ice t', undefined)).toBe('Ice tea');
  });

  it('should be typing within 500 ms of the last character', () => {
    const typeahead = createTypeahead();

    typeahead.find('i', 1000, FRUITS, undefined);

    expect(typeahead.isTyping(1499)).toBe(true);
  });

  it('should not be typing 500 ms after the last character', () => {
    const typeahead = createTypeahead();

    typeahead.find('i', 1000, FRUITS, undefined);

    expect(typeahead.isTyping(1500)).toBe(false);
  });

  it('should not be typing before the first character', () => {
    expect(createTypeahead().isTyping(0)).toBe(false);
  });

  it('should return no item when nothing matches', () => {
    expect(createTypeahead().find('z', 0, FRUITS, 'Apple')).toBeUndefined();
  });

  it('should skip the items it is not given, such as disabled ones', () => {
    const enabled = FRUITS.filter((fruit) => fruit !== 'Banana');

    expect(type(createTypeahead(), 'b', undefined, 0, enabled)).toBe('Bandana');
  });
});
