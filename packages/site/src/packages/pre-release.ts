/**
 * The copy that is true only before material-x's first release
 * (`repo:RD-173` property 3). The release's pull request removes each text from
 * here and from its page. Until then, the build of the released package fails.
 */
import type { Snippet } from '../code/snippets.ts';
import { REPOSITORY_URL } from '../site.ts';
import { readMaterialX } from './packages.ts';

type PreReleaseCopy = Readonly<{
  note: string;
  closing: string;
  banner: string;
  install: Readonly<{ text: string; snippet: Snippet }>;
}>;

/** Where each text is, as the failed build names it. */
const PLACES: Readonly<Record<keyof PreReleaseCopy, string>> = {
  note: "Home's note",
  closing: "the closing band's heading",
  banner: "Get started's banner",
  install: "step 1's default",
};

/**
 * The pre-release copy, which names the coming release. Throws, naming each
 * text, when material-x isn't pre-release.
 */
export async function readPreReleaseCopy(): Promise<PreReleaseCopy> {
  const { name, version, status } = await readMaterialX();

  if (status !== 'pre-release') {
    throw new Error(
      `${name} ${version} is ${status}, and the site still has its pre-release copy: ${Object.values(PLACES).join(', ')}. Change it in packages/site/src/packages/pre-release.ts`,
    );
  }

  const release = version.split('.').slice(0, 2).join('.');

  return {
    note: `Pre-release, not on npm yet. Watch the repository for ${release}.`,
    closing: `Start reading now, before ${release} is released.`,
    banner:
      "Material X isn't on npm yet. Step 1 builds it from the repository with aube, the repository's package manager. The other tabs are the commands from the first release.",
    install: {
      text: `Until ${release}, build it from the repository, with Node 24 or later and aube. Until then, a TypeScript project with React also maps react to its own types in tsconfig.json: "paths": { "react": ["./node_modules/@types/react"] }. From ${release}, it comes from npm, and the other tabs have those commands.`,
      snippet: {
        label: 'From the repository',
        code: [
          {
            language: 'shellscript',
            text: `git clone ${REPOSITORY_URL}.git
cd material-x
aube install
aube exec nx build @ydinjs/material-x
cd ..

mkdir my-app
cd my-app
aube add ../material-x/packages/core ../material-x/packages/material-x`,
          },
        ],
      },
    },
  };
}
