/**
 * A setup file that runs a test file's first test and skips the others: the page
 * loads the file and its modules as in the suite, without the time of its tests.
 */
import { beforeEach } from 'vitest';

let hasRun = false;

beforeEach(({ skip }) => {
  if (hasRun) {
    skip();
  }

  hasRun = true;
});
