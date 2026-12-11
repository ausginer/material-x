// What a macro's author reads: a source and its expansion by `expand()`, with
// `@bind`, a test macro that wraps a method per instance through an import
// that it adds, and two call macros.
import { nameOf } from './src/name-of.macro.ts';
import { expand, type Macro } from '@ydinjs/macros';
import { bind } from '@ydinjs/macros/bind.macro.js';

const traced: Macro = {
  decorator(context) {
    const trace = context.addImport('./trace.ts', 'trace');
    context.wrapInstanceValue((method) => `${trace}(${method})`);
  },
};

// `sum(a, b)` gives `a + b`, which the plugin writes in parentheses.
const sum: Macro = {
  call(context) {
    context.replace(
      context.arguments
        .map((argument) => context.source.slice(argument.start, argument.end))
        .join(' + '),
    );
  },
};

const macros = {
  '@ydinjs/macros/bind.js': { bind },
  './traced.ts': { traced },
  './name-of.ts': { nameOf },
  './sum.ts': { sum },
};

const source = `import { bind as b } from '@ydinjs/macros/bind.js';
import { traced } from './traced.ts';

export class Button extends HTMLElement {
  readonly label = 'Save';

  @b handleClick(event: MouseEvent): void {
    this.#onKey(event);
  }

  @traced @b #onKey(event: Event): void {
    console.log(this.label, event.type);
  }
}
`;

const result = await expand(source, macros, 'button.ts');
process.stdout.write(`--- source\n${source}\n--- expansion\n${result.code}\n`);

const refused = await expand(
  `import { bind } from '@ydinjs/macros/bind.js';
class A {
  @bind get value(): number { return 1; }
}
`,
  macros,
  'refused.ts',
);
process.stdout.write(
  `--- @bind on a getter\n${JSON.stringify(refused.diagnostics, null, 2)}\n`,
);

const calls = `import { nameOf } from './name-of.ts';
import { sum } from './sum.ts';

export const label = nameOf(button.label);
export const total = 2 * sum(price, tax);
`;
const called = await expand(calls, macros, 'calls.ts');
process.stdout.write(`--- calls\n${calls}\n--- expansion\n${called.code}\n`);
