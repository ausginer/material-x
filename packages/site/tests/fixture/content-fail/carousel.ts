/**
 * The content entry of a component without a page, in a directory that holds
 * no entry for any component with one, so the build that reads it fails
 * (`repo:RD-172` property 12).
 */
import type { ContentEntry } from '../../../src/components/content.ts';

const entry: ContentEntry = {
  summary: 'A fixture entry.',
  preview: '<mx-button>Fixture</mx-button>',
  playground: {
    subject: 'mx-button',
    markup: '<mx-button>Fixture</mx-button>',
  },
  tokenSets: [],
  accessibility: [],
};

export default entry;
