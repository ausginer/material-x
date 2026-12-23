/**
 * What the commands share that take several things in one JSON argument. A wrong
 * form refuses the whole call. After that each entry stands alone: what is
 * refused, or can't be read, doesn't hold the others.
 */
import { Refusal } from './coordinator-checkout.ts';

export function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** What `check` refuses, or its failure as a refusal. */
export async function attempt(
  check: () => Promise<readonly string[]>,
): Promise<readonly string[]> {
  try {
    return await check();
  } catch (error) {
    return [`a condition couldn't be read: ${messageOf(error)}`];
  }
}

export function isObject(
  value: unknown,
): value is Readonly<Record<string, unknown>> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Whether `value` can be the number of an issue or a pull request. */
export function isNumber(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) > 0;
}

/** What is wrong with an entry's fields, or `null`. */
export function readFieldsFault(
  value: unknown,
  required: readonly string[],
  optional: readonly string[] = [],
): string | null {
  if (!isObject(value)) {
    return "it isn't an object";
  }

  const missing = required.filter((name) => !(name in value));
  const unknown = Object.keys(value).filter(
    (name) => !required.includes(name) && !optional.includes(name),
  );

  return missing.length > 0
    ? `it has no field "${missing.join('", "')}"`
    : unknown.length > 0
      ? `it has the unknown field "${unknown.join('", "')}"`
      : null;
}

/**
 * The entries of a call's argument. `readFault` says what is wrong with one, and
 * `keys` give what no two entries can share.
 */
export function parseEntries<T>(
  json: string,
  things: string,
  outcome: string,
  readFault: (value: unknown) => string | null,
  keys: ReadonlyArray<(entry: T) => string>,
): readonly T[] {
  let entries: unknown;

  try {
    entries = JSON.parse(json);
  } catch (error) {
    throw new Refusal(`${things} aren't JSON: ${String(error)}`);
  }

  if (!Array.isArray(entries)) {
    throw new Refusal(`${things} aren't a JSON array`);
  }

  const faults = entries.flatMap((entry: unknown, index) => {
    const fault = readFault(entry);
    return fault === null ? [] : [`entry ${index + 1}: ${fault}`];
  });

  if (faults.length > 0) {
    throw new Refusal(`${outcome}\n${faults.join('\n')}`);
  }

  for (const key of keys) {
    const names = (entries as readonly T[]).map(key);
    const twice = names.find((name, index) => names.indexOf(name) !== index);

    if (twice !== undefined) {
      throw new Refusal(`${outcome}\n${twice} is given twice`);
    }
  }

  return entries as readonly T[];
}
