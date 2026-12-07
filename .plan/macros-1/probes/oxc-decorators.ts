// What a decorator macro reads from oxc's tree: the decorator on a public and a
// private method, its expression, the member's key and the class body's start.
import { parseSync } from 'oxc-parser';

const source = `import { bind as b } from '@ydinjs/macros/bind.js';
class X extends HTMLElement {
  other = 1;
  @b method(): void {}
  @b #handle(event: Event): void { this.#handle; }
}`;
const { program, errors } = parseSync('x.ts', source);
console.log('errors:', errors.length);
const cls = program.body[1];
if (cls.type !== 'ClassDeclaration') throw new Error(cls.type);
console.log(
  'body starts at',
  cls.body.start,
  JSON.stringify(source[cls.body.start]),
);
for (const m of cls.body.body) {
  if (m.type !== 'MethodDefinition') continue;
  const d = m.decorators[0];
  console.log(
    m.key.type,
    'name' in m.key ? m.key.name : '',
    'decorator',
    d.expression.type,
    'name' in d.expression ? d.expression.name : '',
    'span',
    d.start,
    d.end,
    JSON.stringify(source.slice(d.start, d.end)),
  );
}
