import sys
p='src/dialog/dialog.ts'; s=open(p).read()
m=sys.argv[1]
if m=='open-guard':
    a="""    if (dialog.open) {
      return;
    }

"""
    assert s.count(a)==1; s=s.replace(a,'')
elif m=='scrolled':
    a="""    toggleState(internals(this), 'scrolled', this.#content.scrollTop > 0);
"""
    assert s.count(a)==1; s=s.replace(a,'')
    a="""        close: () => {
"""
    assert s.count(a)==1; s=s.replace(a,a+"          toggleState(internals(this), 'scrolled', false);\n")
open(p,'w').write(s)
