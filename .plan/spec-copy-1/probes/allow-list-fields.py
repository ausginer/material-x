# python3 -I fields.py <dir of content files>: per level, each field's non-empty count and page count; plus the flags.
import json,glob,os,sys,collections,re
d=sys.argv[1]
cnt=collections.defaultdict(lambda:[0,set()])
ex={}
hidden_sec=[];hidden_blk=collections.Counter();desc=[];descvis=0;mod=collections.Counter();modname=collections.Counter()
nosec=0
for p in sorted(glob.glob(d+'/*.json')):
    slug=os.path.basename(p)[:-5].replace('__','/')
    f=json.load(open(p))
    def note(level,k,v):
        if v not in (None,'',[],False) and not isinstance(v,(list,)) :
            c=cnt[(level,k)];c[0]+=1;c[1].add(slug); ex.setdefault((level,k),str(v)[:90])
    for k,v in f.items():
        if k!='sections': note('page',k,v)
    if f.get('isDescriptionVisible'): descvis+=1
    if f.get('description'): desc.append((slug,f.get('isDescriptionVisible')))
    secs=f['sections']
    vis=[s for s in secs if s['isVisible']]
    for s in secs:
        for k,v in s.items():
            if k!='contentBlocks': note('section',k,v)
        if not s['isVisible']: hidden_sec.append((slug,s['name'],len(secs)))
        for b in s['contentBlocks']:
            for k,v in b.items():
                if k!='contentChunks': note('block',k,v)
            if b['isHidden']: hidden_blk[slug]+=1
            for c in b['contentChunks']:
                for k,v in c.items(): note('chunk',k,v)
                if c.get('captionModifier'): mod[c['captionModifier']]+=1
                if c.get('captionModifierCustomName'): modname[c['captionModifierCustomName']]+=1
for (l,k),(n,pages) in sorted(cnt.items()):
    print(f'{l:8} {k:30} {n:6} on {len(pages):3} pages  e.g. {ex[(l,k)]!r}')
print('description non-empty', len(desc), 'of which isDescriptionVisible', sum(1 for _,v in desc if v), '; isDescriptionVisible pages', descvis)
print('sections isVisible false', len(hidden_sec), 'on', len({s for s,_,_ in hidden_sec}), 'pages:', hidden_sec)
print('blocks isHidden', sum(hidden_blk.values()), 'on', len(hidden_blk), 'pages:', dict(hidden_blk))
print('captionModifier', dict(mod)); print('captionModifierCustomName', dict(modname))
# The caption fields together, the link field, and the header title.
combo=collections.Counter(); ftypes=collections.Counter(); felems=collections.Counter(); link=collections.Counter(); ht=[]
for p in sorted(glob.glob(d+'/*.json')):
    slug=os.path.basename(p)[:-5].replace('__','/')
    f=json.load(open(p))
    if f.get('headerTitle') and f['headerTitle']!=f['title']: ht.append(slug)
    for s in f['sections']:
        for b in s['contentBlocks']:
            for c in b['contentChunks']:
                if c['footer']:
                    ftypes[c['contentChunkType']]+=1; felems.update(re.findall(r'<([a-z][\w-]*)',c['footer']))
                if c['captionModifier'] or c['captionModifierCustomName']:
                    combo[(c['contentChunkType'], c['captionModifier'], bool(c['captionModifierCustomName']), bool(c['footer']))]+=1
                if c['linkUrl']: link[(slug, c['contentChunkType'], bool(c['captionModifierCustomName']))]+=1
print('footer by chunk type', dict(ftypes), '| its elements', dict(felems))
print('(type, captionModifier, has custom name, has footer)', dict(combo))
print('linkUrl by (page, type, has custom name)', dict(link))
print('headerTitle differs from title on', len(ht), 'pages:', ht)
