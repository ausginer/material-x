import zlib,struct,sys
def load(p):
    d=open(p,'rb').read(); i=8; idat=b''
    while i<len(d):
        n,=struct.unpack('>I',d[i:i+4]); t=d[i+4:i+8]; c=d[i+8:i+8+n]; i+=12+n
        if t==b'IHDR': w,h,bd,ct=struct.unpack('>IIBB',c[:10])
        if t==b'IDAT': idat+=c
    bpp={2:3,6:4}[ct]; raw=zlib.decompress(idat); rows=[]; prev=bytearray(w*bpp); k=0
    for y in range(h):
        f=raw[k]; k+=1; cur=bytearray(raw[k:k+w*bpp]); k+=w*bpp
        for x in range(len(cur)):
            a=cur[x-bpp] if x>=bpp else 0; b=prev[x]; cc=prev[x-bpp] if x>=bpp else 0
            if f==1: cur[x]=(cur[x]+a)&255
            elif f==2: cur[x]=(cur[x]+b)&255
            elif f==3: cur[x]=(cur[x]+((a+b)>>1))&255
            elif f==4:
                pp=a+b-cc; pa,pb,pc=abs(pp-a),abs(pp-b),abs(pp-cc)
                cur[x]=(cur[x]+(a if pa<=pb and pa<=pc else b if pb<=pc else cc))&255
        rows.append([tuple(cur[j*bpp:j*bpp+3]) for j in range(w)]); prev=cur
    return w,h,rows
if __name__=='__main__':
    w,h,r=load(sys.argv[1]); xs=[int(v) for v in sys.argv[2].split(',')]
    for y in range(h):
        print(y,' '.join('%02x%02x%02x'%r[y][x] for x in xs))
