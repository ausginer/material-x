import sys, importlib.util
spec=importlib.util.spec_from_file_location('ink','/dev/null')
src=open('/workspaces/worktrees/h/.plan/badge-1/probes/ink-rows.py').read().split('w,h,rows=load')[0]
ns={}; exec(src.replace("import sys, zlib, struct","import zlib, struct"), ns)
w,h,rows=ns['load'](sys.argv[1])
for (x0,x1) in [(32,43),(64,94)]:
    print(' '.join(f"{y}:{min(sum(rows[y][x])//3 for x in range(x0,x1+1))}" for y in range(6,26)))
