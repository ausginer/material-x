import { describe, expect, it } from 'vitest';
// Called through the namespace: the build refuses any use of `definePart` and
// `withParts` but a part's declaration and a class's decorator, and these
// cases call them unbuilt.
import * as parts from '../src/parts.ts';

describe('parts', () => {
  it('should throw when definePart runs unbuilt', () => {
    expect(() => {
      parts.definePart('ripple', document.createElement('template'));
    }).toThrow('definePart() is compiled by @ydinjs/vite-traits-plugin');
  });

  it('should throw when withParts runs unbuilt', () => {
    expect(() => {
      parts.withParts();
    }).toThrow('@withParts is compiled by @ydinjs/vite-traits-plugin');
  });
});
