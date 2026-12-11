import os,re,sys,posixpath
D=sys.argv[1]+'/spec'
ids={}
for root,_,files in os.walk(D):
    for f in files:
        if f=='index.html':
            rel=os.path.relpath(root,D)
            ids[rel]=set(re.findall(r'\sid="([^"]+)"',open(os.path.join(root,f)).read()))
src=sys.argv[2]
bad=0;total=0;missing_page=0
for root,_,files in os.walk(src):
    for f in files:
        if not f.endswith('.md'): continue
        page=os.path.relpath(os.path.join(root,f),src)[:-3]
        text=open(os.path.join(root,f)).read()
        for m in re.finditer(r'\]\(([^)<h][^)]*)\)',text):
            total+=1
            target,_,frag=m.group(1).partition('#')
            t=posixpath.normpath(posixpath.join(posixpath.dirname(page),target))[:-3] if target else page
            if t not in ids: missing_page+=1; print('no page',page,m.group(1)); continue
            if frag and frag not in ids[t]: bad+=1; print('no id',page,m.group(1))
print('links',total,'missing pages',missing_page,'missing ids',bad)
