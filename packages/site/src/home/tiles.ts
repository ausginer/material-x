/**
 * The tiles of Home's coverage section (`repo:RD-173` property 6), in order.
 *
 * `SITE_HOME_COMPONENTS` names the module that exports their components as
 * `HOME_COMPONENTS`, relative to the site's root, and is
 * `src/components/home-components.ts` by default. The site's rows build fixture
 * lists through it.
 */
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readComponentPages, type Tile } from '../components/pages.ts';

const LIST_FILE =
  process.env['SITE_HOME_COMPONENTS'] ?? 'src/components/home-components.ts';

/**
 * The tile of each component that Home shows, as `/material-x/components/`
 * draws it. Throws, naming the component, when one isn't available.
 */
export async function readHomeTiles(): Promise<readonly Tile[]> {
  const [{ HOME_COMPONENTS }, { tiles }] = await Promise.all([
    import(
      /* @vite-ignore */ pathToFileURL(resolve(process.cwd(), LIST_FILE)).href
    ) as Promise<{ HOME_COMPONENTS: readonly string[] }>,
    readComponentPages(),
  ]);

  return HOME_COMPONENTS.map((address) => {
    const tile = tiles.find((each) => each.address === address);

    if (tile?.status !== 'available') {
      throw new Error(
        `Home shows ${address}, which isn't available: change it in packages/site/${LIST_FILE}`,
      );
    }

    return tile;
  });
}
