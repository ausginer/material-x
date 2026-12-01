/**
 * Layer (b), lowered in the trait's own build. In each module-scope class
 * declaration decorated `@trait` whose accessors are decorated
 * `@attribute(Converter)`, with `attribute` imported from core's
 * `traits/attribute-traits` and `trait` from its `traits/composition`:
 *
 * - each `@attribute(C) accessor name!: T` becomes a getter that reads the
 *   attribute through `C`, and a setter that writes it through `C` and core's
 *   `setAttribute`;
 * - a static `observedAttributes`, first in the class body, lists the
 *   accessors' names in source order;
 * - an exported module constant with a build-only name, after the class, maps
 *   each name to its converter, in the same order. `converters(Trait)` links
 *   to it;
 * - `@trait` stays for the trait module's transform.
 *
 * The result is a plain layer (a) trait.
 */
import type {
  AccessorProperty,
  Class,
  ClassElement,
  Decorator,
  Program,
} from '@oxc-project/types';
import { RolldownMagicString } from 'rolldown';
import {
  attributeTraitsLocals,
  converterTableName,
  isAttributeTraitsModule,
  traitLocalsOf,
} from '../composition/trait-module.ts';
import { CODE, fail } from '../diagnostics.ts';
import {
  collectImports,
  collectTopClasses,
  forEachValueReference,
  addImportRemovals,
  removeImports,
  type ImportRemovals,
  unwrapTS,
  walk,
} from '../syntax.ts';

/** The local name the lowered module binds core's `setAttribute` to. */
const SET_ATTRIBUTE_LOCAL = '__mxflat_setAttribute';

/**
 * The specifier of core's `attribute` module, beside the module that
 * `attribute` is imported from: `…/traits/attribute-traits.js` gives
 * `…/attribute.js`, and core's own `./attribute-traits.ts` gives
 * `../attribute.ts`.
 */
export function attributeModuleSpecifier(attributeSpecifier: string): string {
  const inPackage = /^(.*)traits\/attribute-traits(\.[cm]?[jt]sx?)?$/u.exec(
    attributeSpecifier,
  );
  if (inPackage) {
    return `${inPackage[1]}attribute${inPackage[2] ?? ''}`;
  }
  const sibling = /^\.\/attribute-traits(\.[cm]?[jt]sx?)?$/u.exec(
    attributeSpecifier,
  );

  return sibling
    ? `../attribute${sibling[1] ?? ''}`
    : '@ydinjs/core/attribute.js';
}

/** Whether a module imports `attribute` from core's layer (b). */
export function importsAttribute(program: Program): boolean {
  return attributeTraitsLocals(collectImports(program), 'attribute').size > 0;
}

/** One `@attribute(C) accessor name!: T` line. */
type AttributeAccessor = Readonly<{
  element: AccessorProperty;
  name: string;
  /** The converter's source, without a type assertion. */
  converter: string;
}>;

/** Where a decorator stands: on a class, or on one of its elements. */
type DecoratorSite = Readonly<{
  decorator: Decorator;
  node: Class;
  element: ClassElement | null;
}>;

/** Whether `decorator` is `@trait`, bare. */
function isTraitDecorator(
  decorator: Decorator | undefined,
  traitLocals: ReadonlySet<string>,
): boolean {
  return (
    decorator?.expression.type === 'Identifier' &&
    traitLocals.has(decorator.expression.name)
  );
}

/** The site of each decorator's identifier or callee. */
function decoratorSites(program: Program): Map<object, DecoratorSite> {
  const sites = new Map<object, DecoratorSite>();
  const add = (
    decorator: Decorator,
    node: Class,
    element: ClassElement | null,
  ): void => {
    const { expression } = decorator;
    if (expression.type === 'Identifier') {
      sites.set(expression, { decorator, node, element });
    } else if (
      expression.type === 'CallExpression' &&
      expression.callee.type === 'Identifier'
    ) {
      sites.set(expression.callee, { decorator, node, element });
    }
  };
  walk(program, (node) => {
    if (node.type !== 'ClassDeclaration' && node.type !== 'ClassExpression') {
      return;
    }
    for (const decorator of node.decorators) {
      add(decorator, node, null);
    }
    for (const element of node.body.body) {
      if ('decorators' in element) {
        for (const decorator of element.decorators) {
          add(decorator, node, element);
        }
      }
    }
  });

  return sites;
}

/** An `accessor name!: T` line's name. */
function accessorName(element: AccessorProperty): string {
  if (
    element.computed ||
    element.key.type !== 'Identifier' ||
    element.value !== null ||
    !element.definite
  ) {
    return fail(
      CODE.ATTRIBUTE_ACCESSOR,
      'an attribute is declared as accessor name!: T, with no initializer',
      element.start,
    );
  }

  return element.key.name;
}

/**
 * Checks that the module uses `attribute` only as `@attribute(C)`, the only
 * decorator of an instance `accessor` in a module-scope class declaration
 * whose only decorator is `@trait`, and fails with `attribute-decorator`
 * otherwise. Returns each such class's attribute accessors, in source order,
 * and fails with `attribute-accessor` for an accessor of the class without
 * one.
 */
function attributeAccessors(
  code: string,
  program: Program,
  locals: ReadonlySet<string>,
  traitLocals: ReadonlySet<string>,
): Map<Class, AttributeAccessor[]> {
  const moduleScope = new Set<Class>();
  for (const { node } of collectTopClasses(program).values()) {
    if (node.type === 'ClassDeclaration') {
      moduleScope.add(node);
    }
  }
  const sites = decoratorSites(program);

  const found = new Map<AccessorProperty, AttributeAccessor>();
  const classes = new Set<Class>();
  forEachValueReference(program, (reference) => {
    const { name } = reference;
    if (!locals.has(name)) {
      return;
    }
    const site = sites.get(reference);
    if (!site) {
      fail(
        CODE.ATTRIBUTE_DECORATOR,
        `${name} is used only as @${name}(Converter) on an accessor`,
        reference.start,
      );
    }
    const { decorator, node, element } = site;
    const { expression } = decorator;
    const [converter, ...rest] =
      expression.type === 'CallExpression' ? expression.arguments : [];
    if (!converter || converter.type === 'SpreadElement' || rest.length > 0) {
      fail(
        CODE.ATTRIBUTE_DECORATOR,
        `the decorator takes one converter: @${name}(Converter)`,
        decorator.start,
      );
    }
    if (
      element?.type !== 'AccessorProperty' ||
      element.static ||
      element.key.type === 'PrivateIdentifier'
    ) {
      fail(
        CODE.ATTRIBUTE_DECORATOR,
        `@${name} decorates an instance accessor`,
        decorator.start,
      );
    }
    if (
      !moduleScope.has(node) ||
      node.decorators.length !== 1 ||
      !isTraitDecorator(node.decorators[0], traitLocals)
    ) {
      fail(
        CODE.ATTRIBUTE_DECORATOR,
        `@${name} decorates an accessor of a module-scope class declaration whose only decorator is @trait`,
        decorator.start,
      );
    }
    if (element.decorators.length !== 1) {
      fail(
        CODE.ATTRIBUTE_DECORATOR,
        `@${name}(Converter) is the accessor's only decorator`,
        decorator.start,
      );
    }
    const value = unwrapTS(converter);
    if (value.type !== 'Identifier' && value.type !== 'MemberExpression') {
      fail(
        CODE.ATTRIBUTE_DECORATOR,
        'the converter is an identifier or a member expression',
        converter.start,
      );
    }
    found.set(element, {
      element,
      name: accessorName(element),
      converter: code.slice(value.start, value.end),
    });
    classes.add(node);
  });

  const accessors = new Map<Class, AttributeAccessor[]>();
  for (const node of classes) {
    const list: AttributeAccessor[] = [];
    for (const element of node.body.body) {
      if (element.type !== 'AccessorProperty') {
        continue;
      }
      const accessor = found.get(element);
      if (!accessor) {
        fail(
          CODE.ATTRIBUTE_ACCESSOR,
          'an accessor of an attribute trait is declared @attribute(Converter) accessor name!: T',
          element.start,
        );
      }
      list.push(accessor);
    }
    accessors.set(node, list);
  }

  return accessors;
}

/**
 * Lowers each attribute trait of a module. Returns `null` when the module
 * doesn't import `attribute` or decorates no accessor with it.
 *
 * @param createMagic - Gives the magic string of `code` that the edits go to.
 */
export function lowerAttributes(
  code: string,
  program: Program,
  createMagic: () => RolldownMagicString = () => new RolldownMagicString(code),
): RolldownMagicString | null {
  const imports = collectImports(program);
  const locals = attributeTraitsLocals(imports, 'attribute');
  if (locals.size === 0) {
    return null;
  }
  const traits = attributeAccessors(
    code,
    program,
    locals,
    traitLocalsOf(program),
  );
  if (traits.size === 0) {
    return null;
  }
  const magic = createMagic();
  const statements = new Map(
    [...collectTopClasses(program).values()].map(({ node, statement }) => [
      node,
      statement,
    ]),
  );

  for (const [node, accessors] of traits) {
    for (const { element, name, converter } of accessors) {
      const attribute = JSON.stringify(name);
      magic.overwrite(
        element.start,
        element.end,
        `get ${name}() { return ${converter}.from(this.getAttribute(${attribute})); }\n  set ${name}(value) { ${SET_ATTRIBUTE_LOCAL}(this, ${attribute}, ${converter}.to(value)); }`,
      );
    }
    magic.appendRight(
      node.body.start + 1,
      `\n  static observedAttributes = ${JSON.stringify(accessors.map(({ name }) => name))};`,
    );
    // After the class, so that the class's JSDoc stays in front of it.
    const entries = accessors
      .map(({ name, converter }) => `${name}: ${converter}`)
      .join(', ');
    magic.appendLeft(
      statements.get(node)!.end,
      `\nexport const ${converterTableName(node.id!.name)} = { ${entries} };`,
    );
  }

  // Every other use of `attribute` is an error, so the lowered module has
  // none left.
  const removals: ImportRemovals = new Map();
  for (const node of program.body) {
    if (node.type === 'ImportDeclaration') {
      addImportRemovals(removals, node, locals);
    }
  }
  removeImports(magic, code, removals);
  const { specifier } = [...imports.values()].find(
    ({ imported, specifier: from }) =>
      imported === 'attribute' && isAttributeTraitsModule(from),
  )!;
  magic.prepend(
    `import { setAttribute as ${SET_ATTRIBUTE_LOCAL} } from ${JSON.stringify(attributeModuleSpecifier(specifier))};\n`,
  );

  return magic;
}
