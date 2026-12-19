/**
 * Every browser command that material-x's tests use. Both the package's own
 * Vitest config and the root config register this one map, so a command added
 * here reaches both.
 */
import type { BrowserCommand } from 'vitest/node';
import { accessibilityBrowserCommands } from './accessibility-commands.node.ts';
import { inputBrowserCommands } from './input-commands.node.ts';
import { memoryBrowserCommands } from './memory-commands.node.ts';
import { paintBrowserCommands } from './paint-commands.node.ts';
import { tokenContractCommands } from './visual-contracts.node.ts';

export const materialXBrowserCommands: Readonly<
  Record<string, BrowserCommand<any[]>>
> = {
  ...tokenContractCommands,
  ...inputBrowserCommands,
  ...accessibilityBrowserCommands,
  ...memoryBrowserCommands,
  ...paintBrowserCommands,
};
