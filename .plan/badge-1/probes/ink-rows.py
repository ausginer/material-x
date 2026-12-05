# Prints the box of each red badge in a V1 image, then, per box row, the
# brightest pixel inside the `3` badge (columns 33-42) and the `999+` badge
# (columns 65-93). The columns are those of the fixture at 1x.
# Usage: python3 -I ink-rows.py <png>
import sys, zlib, struct
def load(p):
    d=open(p,'rb').read(); i=8; idat=b''
    while i<len(d):
        n,=struct.unpack('>I',d[i:i+4]); t=d[i+4:i+8]; c=d[i+8:i+8+n]; i+=12+n
        if t==b'IHDR': w,h,bd,ct=struct.unpack('>IIBB',c[:10])
        if t==b'IDAT': idat+=c
    bpp={2:3,6:4}[ct]; raw=zlib.decompress(idat); s=w*bpp; rows=[]; prev=bytearray(s); o=0
    for y in range(h):
        f=raw[o]; line=bytearray(raw[o+1:o+1+s]); o+=1+s
        for x in range(s):
            a=line[x-bpp] if x>=bpp else 0; b=prev[x]; c=prev[x-bpp] if x>=bpp else 0
            if f==1: line[x]=(line[x]+a)&255
            elif f==2: line[x]=(line[x]+b)&255
            elif f==3: line[x]=(line[x]+(a+b)//2)&255
            elif f==4:
                pp=a+b-c; pa,pb,pc=abs(pp-a),abs(pp-b),abs(pp-c)
                line[x]=(line[x]+(a if pa<=pb and pa<=pc else b if pb<=pc else c))&255
        rows.append([tuple(line[x*bpp:x*bpp+3]) for x in range(w)]); prev=line
    return w,h,rows
w,h,rows=load(sys.argv[1])
red=lambda p: p[0]>120 and p[1]<80 and p[2]<80
light=lambda p: p[0]>200 and p[1]>150 and p[2]>150
# columns with red
cols=[x for x in range(w) if any(red(rows[y][x]) for y in range(h))]
groups=[]; 
for x in cols:
    if groups and x==groups[-1][-1]+1: groups[-1].append(x)
    else: groups.append([x])
for g in groups:
    ys=[y for y in range(h) if any(red(rows[y][x]) for x in g)]
    top,bot=min(ys),max(ys)
    # ink: light pixels inside the box interior
    ink=[y for y in range(top,bot+1) if any(light(rows[y][x]) for x in g[2:-2])]
    print(f"box x {g[0]}-{g[-1]} y {top}-{bot} (h {bot-top+1})", end='')
    if ink: print(f"  ink y {min(ink)}-{max(ink)}  above {min(ink)-top}  below {bot-max(ink)}")
    else: print()
print('---')
for (x0,x1) in [(33,42),(65,93)]:
    for y in range(8,24):
        print(y, max(sum(rows[y][x])//3 for x in range(x0,x1+1)))
    print()
