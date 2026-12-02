# python3 -I addresses.py <download dir>: derives each page's tab addresses from its content file and compares them with sitemap.xml under the three prefixes.
# One section: the page's address. Several: the page's address and each visible section's name, lower-cased, '&' dropped, other runs a hyphen.
import json,re,sys
d=sys.argv[1]
sm={u.split('m3.material.io/',1)[1].rstrip('/') for u in re.findall(r'<loc>([^<]+)</loc>',open(d+'/sitemap.xml').read())}
sm={u for u in sm if re.match(r'(components|styles|foundations)(/|$)',u)}
def slugify(n): return re.sub(r'-+','-',re.sub(r'[^a-z0-9]+','-',n.lower().replace('&',''))).strip('-')
derived=set()
for r in json.load(open(d+'/scope.json')):
    f=json.load(open(d+'/files/'+r['slug'].replace('/','__')+'.json'))
    derived|={r['slug']} if len(f['sections'])==1 else {r['slug']+'/'+slugify(s['name']) for s in f['sections'] if s['isVisible']}
print('sitemap under prefixes', len(sm), '| derived', len(derived), '| derived not in sitemap', sorted(derived-sm), '| sitemap not derived', sorted(sm-derived))
