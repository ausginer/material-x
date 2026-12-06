import { Buffer } from 'node:buffer';
import { pathToFileURL } from 'node:url';
import type { Macro } from '../src/types.ts';

/** The trace helper's URL, which the test wrap macro imports. */
export const TRACE_URL: string = pathToFileURL(
  new URL('./trace.ts', import.meta.url).pathname,
).href;

/**
 * A test wrap macro, `@traced`: it wraps a method per instance with `trace`,
 * which it imports from `specifier`.
 */
export function traced(specifier = './trace.ts'): Macro {
  return {
    decorator(context) {
      const trace = context.addImport(specifier, 'trace');
      context.wrapInstanceValue((method) => `${trace}(${method})`);
    },
  };
}

/** Evaluates a JavaScript module from its text, and returns its exports. */
export async function run<T>(code: string): Promise<T> {
  return (await import(
    `data:text/javascript;base64,${Buffer.from(code).toString('base64')}`
  )) as T;
}

/** The offset of the first `text` in `source`, which must hold it. */
export function at(source: string, text: string): number {
  const offset = source.indexOf(text);

  if (offset < 0) {
    throw new Error(`no '${text}' in the source`);
  }

  return offset;
}
