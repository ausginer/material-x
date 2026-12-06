/** Raises a failed build before a row reads the built site. */
import { inject } from 'vitest';

const failure = inject('siteBuildFailure');

if (failure !== null) {
  throw new Error(failure);
}
