// oxlint-disable typescript/no-unsafe-member-access -- the build-only export has no declaration
import * as openable from '@fixture/forwarding/openable.mjs';
import { Openable } from '@fixture/forwarding/openable.mjs';
import { Bool, Str } from '@ydinjs/core/attribute.js';
import { converters } from '@ydinjs/core/traits/attribute-traits.js';
import { Checkable } from './checkable.ts';
import { Nameable } from './nameable.ts';

// A consumer of three traits' converter tables: two from source and one from
// another package's built JavaScript.
export const tables = {
  ...converters(Checkable),
  ...converters(Nameable),
  ...converters(Openable),
};

// The package's own table. Its converters come from the package's copy of
// core, which the test's module runner loads apart from this module's.
const built = openable.__mxflat_converters_Openable__f78120b2;

export const expected = { checked: Bool, name: Str, count: built.count };
