import { describe, expect, it } from 'vitest';
import { convert, type SourceTable } from '../../scripts/convert.ts';

const DS = 'designSystems/ds';
const GROUP = `${DS}/contextTagGroups/g1`;
const TAG = `${GROUP}/tags/t1`;
const SET = `${DS}/tokenSets/s1`;
const TOKEN = `${SET}/tokens/k1`;
const VALUE = `${TOKEN}/values/v1`;
const OTHER = `${SET}/tokens/k2`;
const OTHER_VALUE = `${OTHER}/values/v2`;
const DISPLAY_GROUP = `${SET}/displayGroups/d1`;
const SUBGROUP = `${SET}/displayGroups/d2`;

type Table = Readonly<Record<string, unknown>>;
type Path = ReadonlyArray<string | number>;

const TREE: Path = [
  'system',
  'contextualReferenceTrees',
  TOKEN,
  'contextualReferenceTree',
  0,
];

/** Reads the record at `path` inside upstream's untyped JSON. */
function at(table: Table, path: Path): object {
  return path.reduce<object>(
    (record, key) => Reflect.get(record, key) as object,
    table,
  );
}

/** Sets the field at `path`, or deletes it when `value` is `undefined`. */
function edit(table: Table, path: Path, value?: unknown): void {
  const record = at(table, path.slice(0, -1));
  const key = path.at(-1)!;
  if (value === undefined) {
    Reflect.deleteProperty(record, key);
  } else {
    Reflect.set(record, key, value);
  }
}

/** Renames the field at `path`. */
function rename(table: Table, path: Path, name: string): void {
  const value: unknown = Reflect.get(
    at(table, path.slice(0, -1)),
    path.at(-1)!,
  );
  edit(table, path);
  edit(table, [...path.slice(0, -1), name], value);
}

type StoredSetFile = Readonly<{
  tokens: ReadonlyArray<Readonly<Record<string, unknown>>>;
}>;

/**
 * A table holding `md.comp.test.a`, which references `md.comp.test.b`, with
 * the fields the converter drops beside the ones it keeps.
 */
function createTable(versionName = '1.0.0'): Table {
  return {
    system: {
      displayName: 'Test system',
      author: { email: 'someone@example.com', gaiaId: '1' },
      version: {
        name: `${DS}/versions/ver1`,
        versionName,
        createTime: '2026-01-01T00:00:00Z',
        revisionAuthor: { gaiaId: '1' },
      },
      components: [{ name: `${DS}/components/c1`, displayName: 'Test' }],
      contextTagGroups: [
        {
          name: GROUP,
          contextTagGroupName: 'motion.scheme',
          displayName: 'Motion scheme',
          specificity: 1,
          defaultTag: TAG,
          revisionId: 'r',
        },
      ],
      tags: [
        {
          name: TAG,
          tagName: 'expressive',
          displayName: 'Expressive',
          tagOrder: 0,
        },
      ],
      displayGroups: [
        {
          name: DISPLAY_GROUP,
          displayName: 'Group',
          orderInParentTokenSet: 0,
          revisionId: 'r',
        },
        {
          name: SUBGROUP,
          displayName: 'Group',
          parentGroup: DISPLAY_GROUP,
          description: 'A subgroup',
          orderInParentDisplayGroup: 0,
        },
      ],
      tokenSets: [
        {
          name: SET,
          tokenSetName: 'md.comp.test',
          displayName: 'Test',
          description: 'A test set',
          tokenType: 'TOKEN_TYPE_UNSPECIFIED',
          custom: { token_class: 'component' },
          order: 1,
          createTime: '2026-01-01T00:00:00Z',
        },
      ],
      tokens: [
        {
          name: TOKEN,
          tokenName: 'md.comp.test.a',
          tokenNameSuffix: 'a',
          displayName: 'A',
          tokenValueType: 'LENGTH',
          displayGroup: SUBGROUP,
          orderInDisplayGroup: 0,
          state: 'ACTIVE',
        },
        {
          name: OTHER,
          tokenName: 'md.comp.test.b',
          tokenNameSuffix: 'b',
          displayName: 'B',
          tokenValueType: 'LENGTH',
        },
      ],
      values: [
        {
          name: VALUE,
          contextTags: [TAG],
          specificityScore: '1',
          tokenName: 'md.comp.test.b',
          revisionId: 'r',
        },
        { name: OTHER_VALUE, length: { value: 4, unit: 'DP' } },
      ],
      contextualReferenceTrees: {
        [TOKEN]: {
          contextualReferenceTree: [
            {
              contextTags: [TAG],
              referenceTree: {
                value: { name: VALUE, version: 'x', revisionId: 'y' },
                tokenName: 'md.comp.test.a',
                childNodes: [
                  {
                    value: { name: OTHER_VALUE, version: 'x', revisionId: 'y' },
                    tokenName: 'md.comp.test.b',
                    fieldNames: ['damping'],
                  },
                ],
              },
              resolvedValue: { length: { value: 4, unit: 'DP' } },
            },
          ],
        },
      },
      settings: { updateEmailSettings: ['someone@example.com'] },
    },
  };
}

const source = (table: Table, componentId = 'c1'): SourceTable => ({
  kind: 'TOKEN_TABLE',
  componentId,
  table,
});

const options = { release: '2026-01-01_00-00-00', fetchDate: '2026-01-02' };

function setFile(tables: readonly Table[]): StoredSetFile {
  const { files } = convert(
    tables.map((table, i) => source(table, `c${i}`)),
    options,
  );
  return JSON.parse(files.get('sets/md.comp.test.json')!) as StoredSetFile;
}

describe('convert', () => {
  it('should write the store in its schema', () => {
    expect(setFile([createTable()])).toEqual({
      tokenSetName: 'md.comp.test',
      displayName: 'Test',
      description: 'A test set',
      tokenType: 'TOKEN_TYPE_UNSPECIFIED',
      custom: { token_class: 'component' },
      order: 1,
      displayGroups: [
        { displayName: 'Group', orderInParentTokenSet: 0 },
        {
          displayName: 'Group',
          parentGroup: ['Group'],
          description: 'A subgroup',
          orderInParentDisplayGroup: 0,
        },
      ],
      tokens: [
        {
          tokenName: 'md.comp.test.a',
          displayName: 'A',
          tokenValueType: 'LENGTH',
          displayGroup: ['Group', 'Group'],
          orderInDisplayGroup: 0,
          values: [
            {
              contextTags: { 'motion.scheme': 'expressive' },
              specificityScore: '1',
              tokenName: 'md.comp.test.b',
            },
          ],
          contextualReferenceTree: [
            {
              contextTags: { 'motion.scheme': 'expressive' },
              value: 0,
              referenceTree: {
                tokenName: 'md.comp.test.a',
                childNodes: [
                  {
                    tokenName: 'md.comp.test.b',
                    value: 0,
                    fieldNames: ['damping'],
                  },
                ],
              },
              resolvedValue: { length: { value: 4, unit: 'DP' } },
            },
          ],
        },
        {
          tokenName: 'md.comp.test.b',
          displayName: 'B',
          tokenValueType: 'LENGTH',
          values: [{ length: { value: 4, unit: 'DP' } }],
        },
      ],
    });
  });

  it('should keep a colorAndOpacity value as upstream gives it', () => {
    const table = createTable();
    edit(table, ['system', 'values', 0, 'tokenName']);
    edit(table, ['system', 'values', 0, 'colorAndOpacity'], {
      baseTokenName: 'md.comp.test.b',
    });

    expect(setFile([table]).tokens[0]?.['values']).toEqual([
      {
        contextTags: { 'motion.scheme': 'expressive' },
        specificityScore: '1',
        colorAndOpacity: { baseTokenName: 'md.comp.test.b' },
      },
    ]);
  });

  it('should give byte-identical files for the same tables', () => {
    const first = convert([source(createTable())], options).files;
    const second = convert([source(createTable())], options).files;
    expect([...second]).toEqual([...first]);
  });

  it('should refuse a raw token key that is neither kept nor dropped', () => {
    const table = createTable();
    edit(table, ['system', 'tokens', 0, 'gaiaId'], '1');
    expect(() => convert([source(table)], options)).toThrow(
      'TOKEN_TABLE.c1: md.comp.test.a: tokens.gaiaId: is neither kept nor dropped',
    );
  });

  it('should keep no email address or gaiaId key', () => {
    const text = [
      ...convert([source(createTable())], options).files.values(),
    ].join('');
    expect(text).not.toMatch(/@example\.com|gaiaId/u);
  });

  it('should refuse a store that would hold an email address', () => {
    const table = createTable();
    edit(
      table,
      ['system', 'tokens', 0, 'description'],
      'Ask someone@example.com',
    );
    expect(() => convert([source(table)], options)).toThrow(
      'sets/md.comp.test.json: -: -: holds an email address or a gaiaId key',
    );
  });

  it('should record the manifest with each file hash', () => {
    const { manifest } = convert([source(createTable())], options);
    expect(manifest.source).toEqual({
      baseUrl: 'https://m3.material.io/_dsm/data/dsdb-m3/',
      release: '2026-01-01_00-00-00',
      databases: [
        {
          versionName: '1.0.0',
          versionId: 'ver1',
          publishTime: '2026-01-01T00:00:00Z',
        },
      ],
    });
    expect(manifest.tables).toEqual([
      {
        kind: 'TOKEN_TABLE',
        componentId: 'c1',
        componentName: 'Test',
        tokenSetNames: ['md.comp.test'],
      },
    ]);
    expect(manifest.files.map(({ path }) => path)).toEqual([
      'context.json',
      'sets/md.comp.test.json',
    ]);
  });

  it('should write the context groups with tag names', () => {
    const { files } = convert([source(createTable())], options);
    expect(JSON.parse(files.get('context.json')!)).toEqual({
      contextTagGroups: [
        {
          contextTagGroupName: 'motion.scheme',
          displayName: 'Motion scheme',
          specificity: 1,
          defaultTag: 'expressive',
          tags: [
            { tagName: 'expressive', displayName: 'Expressive', tagOrder: 0 },
          ],
        },
      ],
    });
  });

  it("should keep a context group's and a tag's description", () => {
    const table = createTable();
    edit(table, ['system', 'contextTagGroups', 0, 'description'], 'Group');
    edit(table, ['system', 'tags', 0, 'description'], 'Tag');
    const { files } = convert([source(table)], options);

    expect(files.get('context.json')).toBe(
      `${JSON.stringify(
        {
          contextTagGroups: [
            {
              contextTagGroupName: 'motion.scheme',
              displayName: 'Motion scheme',
              description: 'Group',
              specificity: 1,
              defaultTag: 'expressive',
              tags: [
                {
                  tagName: 'expressive',
                  displayName: 'Expressive',
                  description: 'Tag',
                  tagOrder: 0,
                },
              ],
            },
          ],
        },
        null,
        2,
      )}\n`,
    );
  });

  it('should write a set without a description when upstream gives none', () => {
    const table = createTable();
    edit(table, ['system', 'tokenSets', 0, 'description']);

    expect(setFile([table])).not.toHaveProperty('description');
  });

  it("should drop the site's navigation", () => {
    const table = createTable();
    edit(table, ['system', 'navigation'], { guidelinesNodes: [] });

    expect(convert([source(table)], options).files).toEqual(
      convert([source(createTable())], options).files,
    );
  });

  it('should name a token that no set holds after its suffix', () => {
    const table = createTable();
    edit(table, ['system', 'tokens', 2], {
      name: `${DS}/tokens/k3`,
      tokenName: 'md.sys.loose.c',
      tokenNameSuffix: 'c',
      displayName: 'C',
      tokenValueType: 'LENGTH',
    });
    const { files } = convert([source(table)], options);
    expect(JSON.parse(files.get('sets/md.sys.loose.json')!)).toEqual({
      tokenSetName: 'md.sys.loose',
      tokens: [
        {
          tokenName: 'md.sys.loose.c',
          displayName: 'C',
          tokenValueType: 'LENGTH',
          values: [],
        },
      ],
    });
  });
});

describe('convert refusals', () => {
  const refuses = (table: Table, message: string): void => {
    expect(() => convert([source(table)], options)).toThrow(message);
  };

  it('should refuse a token without a field it reads', () => {
    const table = createTable();
    edit(table, ['system', 'tokens', 0, 'displayName']);
    refuses(
      table,
      'TOKEN_TABLE.c1: md.comp.test.a: displayName: is not a string',
    );
  });

  it('should refuse a removed contextualReferenceTree', () => {
    const table = createTable();
    edit(table, ['system', 'contextualReferenceTrees', TOKEN], {});
    refuses(
      table,
      'TOKEN_TABLE.c1: md.comp.test.a: contextualReferenceTree: is not an array of objects',
    );
  });

  it('should refuse an entry without a resolved form', () => {
    const table = createTable();
    edit(table, [...TREE, 'resolvedValue']);
    refuses(
      table,
      'TOKEN_TABLE.c1: md.comp.test.a: contextualReferenceTree: has 0 resolved forms, not one',
    );
  });

  it('should refuse a value with an unknown value kind', () => {
    const table = createTable();
    rename(table, ['system', 'values', 0, 'tokenName'], 'upstreamKind');
    refuses(
      table,
      'TOKEN_TABLE.c1: md.comp.test.a: values.upstreamKind: is neither kept nor dropped',
    );
  });

  it('should refuse a value with no value field', () => {
    const table = createTable();
    edit(table, ['system', 'values', 0, 'tokenName']);
    refuses(
      table,
      'TOKEN_TABLE.c1: md.comp.test.a: values: has 0 value fields (), not one',
    );
  });

  it('should refuse a value with two value fields', () => {
    const table = createTable();
    edit(table, ['system', 'values', 0, 'numeric'], 1);
    refuses(
      table,
      'TOKEN_TABLE.c1: md.comp.test.a: values: has 2 value fields (tokenName, numeric), not one',
    );
  });

  it('should refuse a literal of another type', () => {
    const table = createTable();
    edit(table, ['system', 'values', 1, 'length'], 4);
    refuses(
      table,
      'TOKEN_TABLE.c1: md.comp.test.b: values.length: is not an object',
    );
  });

  it('should refuse an extra key in a literal', () => {
    const table = createTable();
    edit(table, ['system', 'values', 1, 'length']);
    edit(table, ['system', 'values', 1, 'color'], { red: 1, hue: 0 });
    refuses(
      table,
      'TOKEN_TABLE.c1: md.comp.test.b: values.color.hue: is not in the schema',
    );
  });

  it('should refuse a literal without a key the schema requires', () => {
    const table = createTable();
    edit(table, ['system', 'values', 1, 'length']);
    edit(table, ['system', 'values', 1, 'axisValue'], { value: 1 });
    refuses(
      table,
      'TOKEN_TABLE.c1: md.comp.test.b: values.axisValue.tag: is missing',
    );
  });

  it('should refuse a customComposite property with two value fields', () => {
    const table = createTable();
    edit(table, ['system', 'values', 0, 'tokenName']);
    edit(table, ['system', 'values', 0, 'customComposite'], {
      properties: { damping: { tokenName: 'md.comp.test.b', numeric: 1 } },
    });
    refuses(
      table,
      'TOKEN_TABLE.c1: md.comp.test.a: values.customComposite.properties.damping: has 2 value fields (tokenName, numeric), not one',
    );
  });

  it('should refuse a colorAndOpacity value with another key', () => {
    const table = createTable();
    edit(table, ['system', 'values', 0, 'tokenName']);
    edit(table, ['system', 'values', 0, 'colorAndOpacity'], {
      baseTokenName: 'md.comp.test.b',
      opacity: 0.5,
    });
    refuses(
      table,
      'TOKEN_TABLE.c1: md.comp.test.a: values.colorAndOpacity.opacity: is not in the schema',
    );
  });

  it('should refuse a resolvedValue with colorAndOpacity', () => {
    const table = createTable();
    edit(table, [...TREE, 'resolvedValue'], {
      colorAndOpacity: { baseTokenName: 'md.comp.test.b' },
    });
    refuses(
      table,
      'TOKEN_TABLE.c1: md.comp.test.a: contextualReferenceTree.resolvedValue.colorAndOpacity: is not in the schema',
    );
  });

  describe('a resolvedCustomCompositeValue', () => {
    const COMPOSITE = 'contextualReferenceTree.resolvedCustomCompositeValue';
    const withResolved = (property: unknown): Table => {
      const table = createTable();
      edit(table, [...TREE, 'resolvedValue']);
      edit(table, [...TREE, 'resolvedCustomCompositeValue'], {
        properties: { damping: property },
      });
      return table;
    };

    it('should be refused with an extra key', () => {
      refuses(
        withResolved({ resolvedValue: { numeric: 1 }, extra: 1 }),
        `TOKEN_TABLE.c1: md.comp.test.a: ${COMPOSITE}.properties.damping.extra: is not in the schema`,
      );
    });

    it('should be refused with two literal fields in a resolvedValue', () => {
      refuses(
        withResolved({ resolvedValue: { numeric: 1, opacity: 1 } }),
        `TOKEN_TABLE.c1: md.comp.test.a: ${COMPOSITE}.properties.damping.resolvedValue: has 2 value fields (opacity, numeric), not one`,
      );
    });

    it('should be refused with no literal field in a resolvedValue', () => {
      refuses(
        withResolved({ resolvedValue: {} }),
        `TOKEN_TABLE.c1: md.comp.test.a: ${COMPOSITE}.properties.damping.resolvedValue: has 0 value fields (), not one`,
      );
    });

    it('should be refused with a resolvedValue that is not an object', () => {
      refuses(
        withResolved({ resolvedValue: 1 }),
        `TOKEN_TABLE.c1: md.comp.test.a: ${COMPOSITE}.properties.damping.resolvedValue: is not an object`,
      );
    });
  });

  it('should refuse a display group key that is neither kept nor dropped', () => {
    const table = createTable();
    edit(table, ['system', 'displayGroups', 0, 'extra'], 1);
    refuses(
      table,
      `TOKEN_TABLE.c1: ${DISPLAY_GROUP}: displayGroups.extra: is neither kept nor dropped`,
    );
  });

  it('should refuse a parentGroup that names no display group', () => {
    const table = createTable();
    edit(
      table,
      ['system', 'displayGroups', 1, 'parentGroup'],
      `${SET}/displayGroups/missing`,
    );
    refuses(
      table,
      `TOKEN_TABLE.c1: ${SUBGROUP}: parentGroup: names no display group`,
    );
  });

  it('should refuse two groups of a set with one path', () => {
    const table = createTable();
    edit(table, ['system', 'displayGroups', 1, 'parentGroup']);
    refuses(
      table,
      `TOKEN_TABLE.c1: ${SUBGROUP}: displayName: has the path of another group`,
    );
  });

  it("should refuse a token's display group of another set", () => {
    const table = createTable();
    edit(table, ['system', 'tokenSets', 1], {
      name: `${DS}/tokenSets/s2`,
      tokenSetName: 'md.comp.other',
      displayName: 'Other',
      description: 'Another set',
    });
    edit(table, ['system', 'displayGroups', 2], {
      name: `${DS}/tokenSets/s2/displayGroups/d3`,
      displayName: 'Other',
    });
    edit(
      table,
      ['system', 'tokens', 0, 'displayGroup'],
      `${DS}/tokenSets/s2/displayGroups/d3`,
    );
    refuses(
      table,
      'TOKEN_TABLE.c1: md.comp.test.a: displayGroup: is a group of another set',
    );
  });

  it("should refuse a child node whose value isn't its token's", () => {
    const table = createTable();
    edit(
      table,
      [...TREE, 'referenceTree', 'childNodes', 0, 'value', 'name'],
      VALUE,
    );
    refuses(
      table,
      'TOKEN_TABLE.c1: md.comp.test.a: contextualReferenceTree.referenceTree.childNodes.value: names no value of md.comp.test.b in the store',
    );
  });

  it('should refuse a tag id that names no tag', () => {
    const table = createTable();
    edit(
      table,
      ['system', 'values', 0, 'contextTags'],
      [`${GROUP}/tags/missing`],
    );
    refuses(
      table,
      `TOKEN_TABLE.c1: md.comp.test.a: contextTags: ${GROUP}/tags/missing names no tag`,
    );
  });

  it("should refuse a tree that doesn't start at the token's own value", () => {
    const table = createTable();
    edit(table, [...TREE, 'referenceTree', 'value', 'name'], OTHER_VALUE);
    refuses(
      table,
      "TOKEN_TABLE.c1: md.comp.test.a: contextualReferenceTree.referenceTree.value: doesn't start at the token's own value",
    );
  });

  it('should refuse a one-hop reference to a missing token', () => {
    const table = createTable();
    edit(table, ['system', 'values', 0, 'tokenName'], 'md.comp.test.missing');
    refuses(
      table,
      'TOKEN_TABLE.c1: md.comp.test.a: values.tokenName: names md.comp.test.missing, not in the store',
    );
  });

  it('should refuse a tree node naming a missing token', () => {
    const table = createTable();
    edit(
      table,
      [...TREE, 'referenceTree', 'childNodes', 0, 'tokenName'],
      'md.comp.test.missing',
    );
    refuses(
      table,
      'TOKEN_TABLE.c1: md.comp.test.a: contextualReferenceTree.referenceTree: names md.comp.test.missing, not in the store',
    );
  });

  it('should refuse a customComposite property naming a missing token', () => {
    const table = createTable();
    edit(table, ['system', 'values', 0, 'tokenName']);
    edit(table, ['system', 'values', 0, 'customComposite'], {
      properties: { damping: { tokenName: 'md.comp.test.missing' } },
    });
    refuses(
      table,
      'TOKEN_TABLE.c1: md.comp.test.a: values.customComposite.properties.damping: names md.comp.test.missing, not in the store',
    );
  });

  it('should refuse a tag group that the rendered context does not name', () => {
    const table = createTable();
    edit(
      table,
      ['system', 'contextTagGroups', 0, 'contextTagGroupName'],
      'density',
    );
    refuses(
      table,
      'TOKEN_TABLE.c1: density: contextTagGroups: is not a group of the rendered context',
    );
  });

  it('should refuse a tree with no entry for the rendered context', () => {
    const table = createTable();
    edit(table, ['system', 'tags', 0, 'tagName'], 'standard');
    refuses(
      table,
      'TOKEN_TABLE.c1: md.comp.test.a: contextualReferenceTree: has 0 entries for the rendered context, not one',
    );
  });

  it('should refuse a tree with two entries for the rendered context', () => {
    const table = createTable();
    const entry = structuredClone(at(table, TREE));
    Reflect.deleteProperty(entry, 'contextTags');
    edit(table, [...TREE.slice(0, -1), 1], entry);
    refuses(
      table,
      'TOKEN_TABLE.c1: md.comp.test.a: contextualReferenceTree: has 2 entries for the rendered context, not one',
    );
  });

  it('should refuse two tables of different versions', () => {
    expect(() =>
      convert(
        [
          source(createTable('1.0.0'), 'c1'),
          source(createTable('2.0.0'), 'c2'),
        ],
        options,
      ),
    ).toThrow(
      'TOKEN_TABLE.c2: -: system.version.versionName: is 2.0.0, and TOKEN_TABLE.c1 is 1.0.0',
    );
  });

  it('should refuse a token that two tables convert differently', () => {
    const other = createTable();
    edit(other, ['system', 'tokens', 0, 'displayName'], 'Other');
    expect(() =>
      convert([source(createTable(), 'c1'), source(other, 'c2')], options),
    ).toThrow(
      'TOKEN_TABLE.c2: md.comp.test.a: token: no copy covers both this one and the one in TOKEN_TABLE.c1',
    );
  });
});

/** A table holding `createTable()`'s tokens with no reference tree. */
function createPartialTable(): Table {
  const table = createTable();
  edit(table, ['system', 'contextualReferenceTrees'], {});
  return table;
}

/** Gives `md.comp.test.a` a second value, before or after its first. */
function addValue(table: Table, first: boolean): void {
  const values = at(table, ['system', 'values']) as unknown[];
  const value = {
    name: `${TOKEN}/values/v3`,
    length: { value: 2, unit: 'DP' },
  };
  if (first) {
    values.unshift(value);
  } else {
    values.splice(1, 0, value);
  }
}

const COVER_REFUSAL =
  'TOKEN_TABLE.c2: md.comp.test.a: token: no copy covers both this one and the one in TOKEN_TABLE.c1';

describe('convert duplicates', () => {
  it('should keep the copy with a tree over a copy it covers', () => {
    expect(setFile([createTable(), createPartialTable()])).toEqual(
      setFile([createTable()]),
    );
  });

  it('should keep the covering copy when a covered copy is read first', () => {
    expect(setFile([createPartialTable(), createTable()]).tokens).toEqual(
      setFile([createTable()]).tokens,
    );
  });

  it("should keep the covering copy's order of values", () => {
    const full = createTable();
    addValue(full, false);
    const partial = createPartialTable();
    addValue(partial, true);

    expect(setFile([partial, full]).tokens).toEqual(setFile([full]).tokens);
  });

  it('should count the copies covered and their tokens', () => {
    const { covered } = convert(
      [source(createTable(), 'c1'), source(createPartialTable(), 'c2')],
      options,
    );

    expect(covered).toEqual({ copies: 1, tokens: 1 });
  });

  it('should refuse a copy with a value that the covering copy lacks', () => {
    const partial = createPartialTable();
    edit(partial, ['system', 'values', 0, 'specificityScore'], '2');

    expect(() =>
      convert([source(createTable(), 'c1'), source(partial, 'c2')], options),
    ).toThrow(COVER_REFUSAL);
  });

  it('should refuse a copy whose description differs', () => {
    const partial = createPartialTable();
    edit(partial, ['system', 'tokens', 0, 'description'], 'Other');

    expect(() =>
      convert([source(createTable(), 'c1'), source(partial, 'c2')], options),
    ).toThrow(COVER_REFUSAL);
  });

  it('should refuse two copies whose trees differ', () => {
    const other = createTable();
    edit(other, [...TREE, 'resolvedValue', 'length', 'value'], 5);

    expect(() =>
      convert([source(createTable(), 'c1'), source(other, 'c2')], options),
    ).toThrow(COVER_REFUSAL);
  });
});

describe('convert legacy', () => {
  it('should keep the first table and list a token two tables convert differently', () => {
    const other = createTable('2.0.0');
    edit(other, ['system', 'tokens', 0, 'displayName'], 'Other');
    const { conflicts, files, manifest } = convert(
      [source(createTable(), 'c1'), source(other, 'c2')],
      { release: null, fetchDate: null, legacy: true },
    );

    expect(conflicts).toEqual([
      {
        kind: 'token',
        name: 'md.comp.test.a',
        keptTable: 'TOKEN_TABLE.c1',
        otherTable: 'TOKEN_TABLE.c2',
      },
    ]);
    expect(
      (JSON.parse(files.get('sets/md.comp.test.json')!) as StoredSetFile)
        .tokens[0]?.['displayName'],
    ).toBe('A');
    expect(manifest.source.databases.map((d) => d.versionName)).toEqual([
      '1.0.0',
      '2.0.0',
    ]);
  });

  it("should list a child node whose value isn't its token's, and store it without one", () => {
    const table = createTable();
    edit(
      table,
      [...TREE, 'referenceTree', 'childNodes', 0, 'value', 'name'],
      VALUE,
    );
    const { conflicts, files } = convert([source(table)], {
      release: null,
      fetchDate: null,
      legacy: true,
    });

    expect(conflicts).toEqual([
      {
        kind: 'value',
        name: 'md.comp.test.a → md.comp.test.b',
        keptTable: 'TOKEN_TABLE.c1',
        otherTable: 'TOKEN_TABLE.c1',
      },
    ]);
    expect(
      at(JSON.parse(files.get('sets/md.comp.test.json')!) as Table, [
        'tokens',
        0,
        'contextualReferenceTree',
        0,
        'referenceTree',
        'childNodes',
        0,
      ]),
    ).toEqual({ tokenName: 'md.comp.test.b', fieldNames: ['damping'] });
  });
});

describe('convert, references into another design system', () => {
  const CHILD: Path = [...TREE, 'referenceTree', 'childNodes', 0];
  const FOREIGN_SET = 'designSystems/other/tokenSets/x';

  /** Makes the tree's child node another system's `tokenName`, with `children`. */
  function referenceForeign(
    table: Table,
    tokenName: string,
    children: readonly unknown[] = [],
  ): void {
    edit(table, CHILD, {
      value: { name: `${FOREIGN_SET}/tokens/t/values/v`, version: 'x' },
      tokenName,
      childNodes: children,
    });
  }

  it('should store a reference into another design system as upstream gives it', () => {
    const table = createTable();
    edit(table, ['system', 'values', 0, 'tokenName'], 'goog.ref.color');
    referenceForeign(table, 'goog.ref.color', [
      {
        value: { name: `${FOREIGN_SET}/tokens/u/values/w`, version: 'x' },
        tokenName: 'goog.ref.palette',
      },
    ]);
    const [token] = setFile([table]).tokens;

    expect(token).toMatchObject({
      values: [{ tokenName: 'goog.ref.color' }],
      contextualReferenceTree: [
        {
          referenceTree: {
            tokenName: 'md.comp.test.a',
            childNodes: [
              {
                tokenName: 'goog.ref.color',
                childNodes: [{ tokenName: 'goog.ref.palette' }],
              },
            ],
          },
        },
      ],
    });
  });

  it("should give another design system's tree node no value index", () => {
    const table = createTable();
    edit(table, ['system', 'values', 0, 'tokenName'], 'goog.ref.color');
    referenceForeign(table, 'goog.ref.color');
    const [token] = setFile([table]).tokens;

    expect(
      at(token as Table, [
        'contextualReferenceTree',
        0,
        'referenceTree',
        'childNodes',
        0,
      ]),
    ).toEqual({ tokenName: 'goog.ref.color', childNodes: [] });
  });

  it("should refuse a missing reference whose node has the table's own system", () => {
    const table = createTable();
    edit(table, CHILD, {
      value: { name: `${SET}/tokens/k9/values/v9`, version: 'x' },
      tokenName: 'goog.ref.color',
    });

    expect(() => convert([source(table)], options)).toThrow(
      'TOKEN_TABLE.c1: md.comp.test.a: contextualReferenceTree.referenceTree: names goog.ref.color, not in the store',
    );
  });

  it('should refuse a values reference that no node of another system names', () => {
    const table = createTable();
    edit(table, ['system', 'values', 0, 'tokenName'], 'goog.ref.color');
    referenceForeign(table, 'goog.ref.other');

    expect(() => convert([source(table)], options)).toThrow(
      'TOKEN_TABLE.c1: md.comp.test.a: values.tokenName: names goog.ref.color, not in the store',
    );
  });

  it('should refuse a missing reference whose node has no value id', () => {
    const table = createTable();
    edit(table, CHILD, { tokenName: 'goog.ref.color' });

    expect(() => convert([source(table)], options)).toThrow(
      'TOKEN_TABLE.c1: md.comp.test.a: contextualReferenceTree.referenceTree: names goog.ref.color, not in the store',
    );
  });

  it("should refuse a values reference that only another token's node of another system names", () => {
    const table = createTable();
    referenceForeign(table, 'goog.ref.color');
    edit(table, ['system', 'values', 1], {
      name: OTHER_VALUE,
      tokenName: 'goog.ref.color',
    });

    expect(() => convert([source(table)], options)).toThrow(
      'TOKEN_TABLE.c1: md.comp.test.b: values.tokenName: names goog.ref.color, not in the store',
    );
  });

  it("should store unchecked a node with the table's own value id below another system's node", () => {
    const table = createTable();
    edit(table, ['system', 'values', 0, 'tokenName'], 'goog.ref.color');
    referenceForeign(table, 'goog.ref.color', [
      {
        value: { name: `${SET}/tokens/k9/values/v9`, version: 'x' },
        tokenName: 'md.comp.test.missing',
      },
    ]);
    const [token] = setFile([table]).tokens;

    expect(
      at(token as Table, [
        'contextualReferenceTree',
        0,
        'referenceTree',
        'childNodes',
        0,
        'childNodes',
        0,
      ]),
    ).toEqual({ tokenName: 'md.comp.test.missing' });
  });
});
