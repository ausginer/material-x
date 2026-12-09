import sys
p='src/dialog/dialog.ts'; s=open(p).read()
m=sys.argv[1]
if m=='read-removed':
    a="""    toggleState(internals(this), 'scrolled', this.#content.scrollTop > 0);
"""
    assert s.count(a)==1; s=s.replace(a,'')
open(p,'w').write(s)
