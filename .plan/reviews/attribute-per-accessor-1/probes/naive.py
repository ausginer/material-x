# Replaces attribute()'s exact type with a naive form, in place. Usage: naive.py <file> <variant>
import re, sys
path, variant = sys.argv[1], sys.argv[2]
s = open(path).read()
start = s.index('type AttributeDecorator<C> =')
end = s.index('=> void;', start) + len('=> void;')
forms = {
  # The plan's reading 4, word for word: V inferred from the converter.
  'reading4': '''type AttributeDecorator<V> = <This extends HTMLElement>(
  target: ClassAccessorDecoratorTarget<This, V>,
  context: ClassAccessorDecoratorContext<This, V>,
) => void;''',
  # Reading 4 with the context's static/private constraints kept.
  'reading4-ctx': '''type AttributeDecorator<V> = <This extends HTMLElement>(
  target: ClassAccessorDecoratorTarget<This, V>,
  context: ClassAccessorDecoratorContext<This, V> & {
    readonly static: false;
    readonly private: false;
  },
) => void;''',
}
s = s[:start] + forms[variant] + s[end:]
old = 'export function attribute<C>(_converter: C): AttributeDecorator<C> {'
assert old in s
s = s.replace(old, 'export function attribute<V>(_converter: ConverterFor<V>): AttributeDecorator<V> {')
open(path, 'w').write(s)
