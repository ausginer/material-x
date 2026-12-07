// The type of @bind's declaration: TypeScript checks a standard decorator on a
// public and a private method against it, and rejects it elsewhere.
export function bind<This, T extends (this: This, ...args: any[]) => any>(
  _value: T,
  _context: ClassMethodDecoratorContext<This, T> & { static: false },
): void {
  throw new Error('@bind is a macro: the build expands it');
}

export class Example {
  @bind method(): this {
    return this;
  }

  @bind #handle(event: Event): void {
    void event;
  }

  // @ts-expect-error a getter is not a method
  @bind get value(): number {
    return 1;
  }

  // @ts-expect-error a static method is refused by `static: false`
  @bind static create(): void {}
}
