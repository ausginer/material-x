/**
 * What Chromium and WebKit expose to an assistive technology, read from the
 * browser. Node side; `tests/support/browser-commands.ts` declares the commands
 * for the browser.
 *
 * The readings are the browser's, not computed in page script, so they show
 * what it exposes for shadow trees, slots and `display: contents`. Each command
 * works in its own engine alone, and throws for a provider other than
 * Playwright: `readAccessibilityTree` reads Chromium's tree through CDP, and
 * `readWebKitAccessibility` one element through WebKit's inspector.
 */
import { defineBrowserCommand } from '@vitest/browser';
import type { BrowserCommand } from 'vitest/node';

interface CdpSession {
  send(method: string, params?: unknown): Promise<unknown>;
}

interface Page {
  context(): { newCDPSession(page: unknown): Promise<CdpSession> };
}

/**
 * Playwright has no public API for a session with WebKit's inspector, so this
 * is the one that its own implementation of the page holds.
 */
type WebKitPage = Readonly<{
  _connection: Readonly<{
    toImpl(
      page: unknown,
    ): Readonly<{ delegate: Readonly<{ _session: CdpSession }> }>;
  }>;
}>;

type Context = Readonly<{
  provider: Readonly<{ name: string }>;
  page: Page;
  frame(): Promise<Readonly<{ url(): string }>>;
}>;

type DomNode = Readonly<{
  nodeId: number;
  backendNodeId: number;
  frameId?: string;
  documentURL?: string;
  children?: readonly DomNode[];
  shadowRoots?: readonly DomNode[];
  contentDocument?: DomNode;
}>;

type AxNode = Readonly<{
  nodeId: string;
  ignored: boolean;
  role?: Readonly<{ value: string }>;
  name?: Readonly<{ value: string }>;
  description?: Readonly<{ value: string }>;
  value?: Readonly<{ value: unknown }>;
  properties?: ReadonlyArray<
    Readonly<{ name: string; value: Readonly<{ value?: unknown }> }>
  >;
  childIds?: readonly string[];
  backendDOMNodeId?: number;
}>;

/**
 * One node of the tree that the command returns. `properties` holds the
 * node's CDP properties by name, such as `invalid` and `required`. Only the
 * tree's root can be `ignored`.
 */
export type AccessibilityNode = Readonly<{
  ignored: boolean;
  role: string;
  name: string;
  description: string;
  value: unknown;
  properties: Readonly<Record<string, unknown>>;
  children: readonly AccessibilityNode[];
}>;

/** What WebKit exposes for one element. */
export type WebKitAccessibility = Readonly<{ role: string; name: string }>;

const sessions = new WeakMap<Page, CdpSession>();

async function cdpOf(page: Page): Promise<CdpSession> {
  let session = sessions.get(page);

  if (!session) {
    session = await page.context().newCDPSession(page);
    sessions.set(page, session);
  }

  return session;
}

/**
 * The document of the frame at `url`, searched through frames and shadow
 * roots, with the frame's id, which its owner element carries.
 */
function findFrame(
  node: DomNode,
  url: string,
): Readonly<{ document: DomNode; frameId: string }> | undefined {
  const { contentDocument } = node;

  if (contentDocument?.documentURL === url) {
    return { document: contentDocument, frameId: node.frameId! };
  }

  for (const child of [
    ...(node.children ?? []),
    ...(node.shadowRoots ?? []),
    ...(contentDocument ? [contentDocument] : []),
  ]) {
    const found = findFrame(child, url);

    if (found) {
      return found;
    }
  }

  return undefined;
}

// Text nodes carry the names that their ancestors already report.
const TEXT_ROLES = new Set(['StaticText', 'InlineTextBox']);

export const accessibilityBrowserCommands: Readonly<
  Record<string, BrowserCommand<any[]>>
> = {
  /**
   * The accessibility tree below the first element of the test's document
   * that matches `selector`. Ignored nodes are left out and their children
   * take their place, as an assistive technology sees them. Text nodes are
   * left out unless `withText` is true.
   */
  readAccessibilityTree: defineBrowserCommand<[string, boolean?]>(
    async (context, selector, withText = false): Promise<AccessibilityNode> => {
      const { provider, page, frame } = context as unknown as Context;

      if (provider.name !== 'playwright') {
        throw new Error(
          `readAccessibilityTree has no implementation for the ${provider.name} provider`,
        );
      }

      const cdp = await cdpOf(page);
      const { root } = (await cdp.send('DOM.getDocument', {
        depth: -1,
        pierce: true,
      })) as { root: DomNode };
      const { document, frameId } = findFrame(root, (await frame()).url())!;
      const { nodeId } = (await cdp.send('DOM.querySelector', {
        nodeId: document.nodeId,
        selector,
      })) as { nodeId: number };
      const {
        node: { backendNodeId },
      } = (await cdp.send('DOM.describeNode', { nodeId })) as {
        node: DomNode;
      };
      const { nodes } = (await cdp.send('Accessibility.getFullAXTree', {
        frameId,
      })) as { nodes: readonly AxNode[] };
      const byId = new Map(nodes.map((node) => [node.nodeId, node]));
      const childrenOf = (node: AxNode): AccessibilityNode[] =>
        (node.childIds ?? []).flatMap((id) => {
          const child = byId.get(id);

          if (
            !child ||
            (!withText && TEXT_ROLES.has(child.role?.value ?? ''))
          ) {
            return [];
          }

          return child.ignored ? childrenOf(child) : [toTree(child)];
        });
      const toTree = (node: AxNode): AccessibilityNode => ({
        ignored: node.ignored,
        role: node.role?.value ?? '',
        name: node.name?.value ?? '',
        description: node.description?.value ?? '',
        value: node.value?.value,
        properties: Object.fromEntries(
          (node.properties ?? []).map(({ name, value }) => [name, value.value]),
        ),
        children: childrenOf(node),
      });

      // A node that the tree has no entry for is as ignored as one marked so.
      return toTree(
        nodes.find((node) => node.backendDOMNodeId === backendNodeId) ?? {
          nodeId: '',
          ignored: true,
        },
      );
    },
  ),
  /**
   * What WebKit exposes for the first element that matches `selector` in the
   * shadow tree of the first element of the test's document that matches
   * `host`, or `null` when WebKit hides that element from an assistive
   * technology.
   */
  readWebKitAccessibility: defineBrowserCommand<[string, string]>(
    async (context, host, selector): Promise<WebKitAccessibility | null> => {
      const { provider, page, frame } = context as unknown as Context;

      if (provider.name !== 'playwright') {
        throw new Error(
          `readWebKitAccessibility has no implementation for the ${provider.name} provider`,
        );
      }

      const session = (page as unknown as WebKitPage)._connection.toImpl(page)
        .delegate._session;
      const url = JSON.stringify((await frame()).url());
      const {
        result: { objectId },
      } = (await session.send('Runtime.evaluate', {
        expression: `[...document.querySelectorAll('iframe')]
          .find(({ contentWindow }) => contentWindow.location.href === ${url})
          .contentDocument.querySelector(${JSON.stringify(host)})
          .shadowRoot.querySelector(${JSON.stringify(selector)})`,
      })) as { result: { objectId: string } };
      // The inspector gives a node an id only once it has the document.
      await session.send('DOM.getDocument');
      const { nodeId } = (await session.send('DOM.requestNode', {
        objectId,
      })) as { nodeId: number };
      const {
        properties: { exists, ignored, role, label },
      } = (await session.send('DOM.getAccessibilityPropertiesForNode', {
        nodeId,
      })) as {
        properties: Readonly<{
          exists: boolean;
          ignored?: boolean;
          role: string;
          label: string;
        }>;
      };

      // The inspector gives an ignored element's role and label too. An element
      // that isn't rendered has no accessibility object.
      return exists && !ignored ? { role, name: label } : null;
    },
  ),
};
