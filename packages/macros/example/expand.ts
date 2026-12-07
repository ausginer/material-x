// What a macro's author reads: a source and its expansion by `expand()`, with
// `@bind` and a test macro that wraps a method per instance through an import
// that it adds.
import { expand, type Macro } from '@ydinjs/macros';
import { bind } from '@ydinjs/macros/bind.macro.js';

const traced: Macro = {
  decorator(context) {
    const trace = context.addImport('./trace.ts', 'trace');
    context.wrapInstanceValue((method) => `${trace}(${method})`);
  },
};

const macros = {
  '@ydinjs/macros/bind.js': { bind },
  './traced.ts': { traced },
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
