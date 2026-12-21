import subprocess
VIDEO="/home/ala/mako-run83.mp4"
W,H=320,180
for T in [64.0,77.5,72.5,50.0]:
    raw=subprocess.check_output(["ffmpeg","-v","error","-ss",str(T),"-i",VIDEO,"-frames:v","1","-vf","scale=320:180","-f","rawvideo","-pix_fmt","gray","-"])
    buf=raw[:W*H]
    seen=set(); comps=[]
    for y in range(10,135):
        for x in range(55,245):
            if (x,y) in seen or buf[y*W+x]<=110: continue
            st=[(x,y)]; seen.add((x,y)); pts=[]
            while st:
                a,b=st.pop(); pts.append((a,b))
                for da,db in ((1,0),(-1,0),(0,1),(0,-1)):
                    c,d=a+da,b+db
                    if 55<=c<245 and 10<=d<135 and (c,d) not in seen and buf[d*W+c]>110:
                        seen.add((c,d)); st.append((c,d))
            if len(pts)>=8:
                xs=[p[0] for p in pts]; ys=[p[1] for p in pts]
                comps.append((len(pts),min(xs),max(xs),min(ys),max(ys)))
    print("T",T)
    for c in sorted(comps,reverse=True): print(" ",c)
