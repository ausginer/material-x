// Runs the library's built JavaScript, which needs no plugin.
import type { Counter } from './src/counter.ts';
import type { PublicCounter } from './src/public.ts';

type Built = Readonly<{
  Counter: typeof Counter;
  PublicCounter: typeof PublicCounter;
}>;

const dist = new URL('dist/', import.meta.url);
const [{ Counter: BuiltCounter }, { PublicCounter: BuiltPublic }] =
  await Promise.all([
    import(new URL('counter.js', dist).href) as Promise<Built>,
    import(new URL('public.js', dist).href) as Promise<Built>,
  ]);

const counter = new BuiltCounter();
const report = counter.reporter();
counter.increment();
// eslint-disable-next-line @typescript-eslint/unbound-method -- @bind binds it to each instance
const { increment } = new BuiltPublic();
increment();

process.stdout.write(
  `the built Counter, its detached private method: ${report()}\n` +
    `the built PublicCounter, its detached public method: ${increment()}\n`,
);
