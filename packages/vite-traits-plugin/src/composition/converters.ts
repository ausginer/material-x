/**
 * `converters(Trait)`: a consumer's read of a layer (b) trait's converter
 * table. In every module the flattener transforms, each call becomes a link
 * to the constant that the trait's own build generates, from source and from
 * another package's built JavaScript. `Trait` is declared in the module or
 * imported from the module that declares it.
 *
 * The import of `converters` goes, and so does an import of a trait that only
 * the calls read, so the module keeps no import that only the table needed.
 */
import type { CallExpression, Program } from '@oxc-project/types';
import type { RolldownMagicString } from 'rolldown';
import { CODE, fail } from '../diagnostics.ts';
import type { BindingRef } from '../ir.ts';
import {
  addImportRemovals,
  forEachValueReference,
  type ImportRemovals,
  type ValueReference,
  walk,
} from '../syntax.ts';
import { linkLocal } from './lower.ts';
import {
  consumerSpecifier,
  findTrait,
  loadCtx,
  type ModuleCtx,
  type Resolver,
} from './trait-class.ts';
import { attributeTraitsLocals, converterTableName } from './trait-module.ts';

/** Whether a module may call `converters`, before it is parsed. */
export function mayReadConverters(code: string): boolean {
  return code.includes('converters');
}

/** The table that `converters(name)` reads, in module `ctx`. */
async function tableOf(
  r: Resolver,
  ctx: ModuleCtx,
  name: string,
  pos: number,
): Promise<BindingRef> {
  const refuse = (detail: string): never =>
    fail(CODE.ATTRIBUTE_CONVERTERS, detail, pos);
  let origin = ctx;
  let className = name;
  let rawSpecifier = '';
  if (!ctx.classes.has(name)) {
    const imported = ctx.imports.get(name);
    const id = imported
      ? await r.loader.resolve(imported.specifier, ctx.id)
      : null;
    if (!imported || !id) {
      return refuse(
        `${name} isn't declared in the module or imported from the module that declares it`,
      );
    }
    origin = await loadCtx(r, id);
    className =
      imported.imported === 'default'
        ? ([...origin.exported].find(([, names]) =>
            names.includes('default'),
          )?.[0] ?? name)
        : imported.imported;
    rawSpecifier = imported.specifier;
  }
  const found = findTrait(origin, className);
  const exportName = converterTableName(found?.cls.node.id?.name ?? className);
  if (
    !found ||
    !origin.bindings.has(exportName) ||
    !origin.exported.get(exportName)?.includes(exportName)
  ) {
    return refuse(`${name} isn't a trait that declares @attribute accessors`);
  }
  const specifier = await consumerSpecifier(
    r,
    origin.id,
    rawSpecifier,
    { specifier: rawSpecifier, importer: ctx.id },
    className,
    pos,
  );

  return specifier === ''
    ? { specifier: '', exportName, local: true }
    : { specifier, exportName };
}

/**
 * Replaces each `converters(Trait)` call of the module with a link to the
 * trait's table, and adds the imports the links need at the top. Returns
 * whether the module calls `converters`.
 *
 * @param removals - Receives the import of `converters`, and of each trait
 *   that only the calls read. The caller removes them with `removeImports`.
 * @param magic - Gives the magic string the edits go to.
 */
export async function linkConverters(
  r: Resolver,
  ctx: ModuleCtx,
  removals: ImportRemovals,
  magic: () => RolldownMagicString,
): Promise<boolean> {
  const locals = attributeTraitsLocals(ctx.imports, 'converters');
  if (locals.size === 0) {
    return false;
  }
  const program: Program = ctx.program;
  const calls = new Map<object, CallExpression>();
  walk(program, (node) => {
    if (node.type === 'CallExpression' && node.callee.type === 'Identifier') {
      calls.set(node.callee, node);
    }
  });

  const references: ValueReference[] = [];
  forEachValueReference(program, (reference) => {
    references.push(reference);
  });
  const linked: Array<Readonly<{ call: CallExpression; trait: string }>> = [];
  const refs = new Map<string, BindingRef>();
  for (const reference of references) {
    const { name, start } = reference;
    if (!locals.has(name)) {
      continue;
    }
    const call = calls.get(reference);
    const [argument, ...rest] = call?.arguments ?? [];
    if (!call || argument?.type !== 'Identifier' || rest.length > 0) {
      fail(
        CODE.ATTRIBUTE_CONVERTERS,
        `${name} is called with one identifier: ${name}(Trait)`,
        start,
      );
    }
    if (!refs.has(argument.name)) {
      refs.set(
        argument.name,
        // oxlint-disable-next-line no-await-in-loop
        await tableOf(r, ctx, argument.name, argument.start),
      );
    }
    linked.push({ call, trait: argument.name });
  }

  const edit = magic();
  const imports = new Map<string, BindingRef>();
  for (const { call, trait } of linked) {
    const ref = refs.get(trait)!;
    const local = linkLocal(ref);
    edit.overwrite(call.start, call.end, local);
    if (!ref.local) {
      imports.set(local, ref);
    }
  }

  // An imported trait whose every value reference is a call's argument isn't
  // needed once the calls are links.
  const unread = new Set(locals);
  for (const trait of refs.keys()) {
    const uses = references.filter(({ name }) => name === trait).length;
    const read = linked.filter((each) => each.trait === trait).length;
    if (uses === read && ctx.imports.has(trait)) {
      unread.add(trait);
    }
  }
  for (const node of program.body) {
    if (node.type === 'ImportDeclaration') {
      addImportRemovals(removals, node, unread);
    }
  }

  if (imports.size > 0) {
    edit.prepend(
      `${[...imports]
        .map(
          ([local, ref]) =>
            `import { ${ref.exportName} as ${local} } from ${JSON.stringify(ref.specifier)};`,
        )
        .join('\n')}\n`,
    );
  }

  return true;
}
