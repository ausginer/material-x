# python3 -I links.py <download dir>: classifies the href and link-url values of the content files, and counts slugs that name no page in scope.
import json,glob,re,collections,sys
d=sys.argv[1]
slugs={json.load(open(p))['slug'] for p in glob.glob(d+'/files/*.json')}
kinds=collections.Counter(); unknown=collections.Counter()
for p in glob.glob(d+'/files/*.json'):
    for h in re.findall(r'(?:href|link-url)=\\"([^"\\]+)',open(p).read()):
        m=re.match(r'(?:https?://m3\.material\.io)?/(m3|google-material-3)/pages/([^/#?]+)',h)
        if m:
            kinds['/'+m.group(1)+'/pages/<slug>']+=1
            if m.group(2) not in slugs: unknown[m.group(2)]+=1
        elif h.startswith('http'): kinds['absolute']+=1
        else: kinds['other']+=1
print(dict(kinds)); print('slugs naming no page in scope:', sum(unknown.values()), 'links,', len(unknown), 'slugs')
