// What the dialog adds to the field's size (#936, after P1): the built entries of P1, bundled alone and together, in Brotli
// bytes. Build core and material-x first.
//
// node .plan/date-pickers-1/probes/after-p1/size.ts
import { fileURLToPath } from 'node:url';
import { brotliCompressSync } from 'node:zlib';
import { rolldown } from 'rolldown';

const base = new URL('../../../../packages/material-x/', import.meta.url);
const path = (name: string) => fileURLToPath(new URL(`${name}.js`, base));
const ROWS = {
  'text field': ['text-field/text-field'],
  'the field as P1': ['date-picker/docked-date-picker'],
  'the one-date dialog': ['date-picker/modal-date-picker'],
  'the field with the dialog': [
    'date-picker/docked-date-picker',
    'date-picker/modal-date-picker',
  ],
  'text field and dialog': [
    'text-field/text-field',
    'date-picker/modal-date-picker',
  ],
};

for (const [name, entries] of Object.entries(ROWS)) {
  const bundle = await rolldown({
    input: 'entry',
    platform: 'browser',
    plugins: [
      {
        name: 'entry',
        resolveId: (id) => (id === 'entry' ? id : null),
        load: (id) =>
          id === 'entry'
            ? entries
                .map((entry) => `import ${JSON.stringify(path(entry))};`)
                .join('')
            : null,
      },
    ],
  });
  const { output } = await bundle.generate({
    minify: true,
    format: 'esm',
    codeSplitting: false,
  } as object);
  const code = output
    .map((chunk) => ('code' in chunk ? chunk.code : ''))
    .join('');
  console.log(
    `${name}: ${(brotliCompressSync(code).length / 1000).toFixed(2)} kB`,
  );
}
