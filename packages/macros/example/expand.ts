// What a macro's author reads: a source and its expansion by `expand()`, with
// `@bind` and a test macro that wraps a private method per instance through an
// import that it adds.
import { expand, type Macro } from '@ydinjs/macros';
import { bind } from '@ydinjs/macros/bind.macro.js';

const traced: Macro = {
  decorator(context) {
    const { target } = context;
    if (
      target.type !== 'MethodDefinition' ||
      target.key.type !== 'PrivateIdentifier'
    ) {
      return context.error(
        context.decorator,
        'traced-target',
        'private methods only',
      );
    }
    const trace = context.addImport('./trace.ts', 'trace');
    const renamed = context.uniqueName(`#${target.key.name}`);
    context.rename(target, renamed);
    context.insertAtBodyStart(
      `\n  #${target.key.name} = ${trace}(this.${renamed}.bind(this));`,
    );

    return undefined;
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
console.log(`--- source\n${source}`);
console.log(`--- expansion\n${result.code}`);

const refused = await expand(
  `import { bind } from '@ydinjs/macros/bind.js';
class A {
  @bind get value(): number { return 1; }
}
`,
  macros,
  'refused.ts',
);
console.log('--- @bind on a getter\n', refused.diagnostics);
