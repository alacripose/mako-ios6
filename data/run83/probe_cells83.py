import subprocess,sys
VIDEO="/home/ala/mako-run83.mp4"; TS=sorted(float(x) for x in sys.argv[1:])
W,H=320,180; X0,X1=63,216
p=subprocess.Popen(["ffmpeg","-v","error","-i",VIDEO,"-vf","fps=30,scale=320:180","-f","rawvideo","-pix_fmt","gray","-"], stdout=subprocess.PIPE)
fi=0
while True:
    buf=p.stdout.read(W*H)
    if len(buf)<W*H: break
    t=fi/30.0; fi+=1
    hit=None
    for T in TS:
        if abs(t-T)<0.017: hit=T; break
    if hit is None: continue
    rows=[]
    for R in range(5):
        cx=X0+(R+0.5)*(X1-X0)/5.0
        top=26.0-0.008*(cx-78.0); bot=119.4-0.0355*(cx-78.0)
        vals=[]
        for K in range(8):
            cy=top+((K+0.5)/8.0)*(bot-top)
            s=0;n=0
            for dy in (-1,0,1):
                y=int(round(cy))+dy
                if y<0 or y>=H: continue
                for dx in (-2,-1,0,1,2):
                    x=int(round(cx))+dx
                    if x<0 or x>=W: continue
                    s+=buf[y*W+x]; n+=1
            vals.append(s/max(n,1))
        rows.append(vals)
    bits=[]
    for vals in rows:
        mn=min(vals); mx=max(vals)
        if mx<15: b="00000000"
        elif mn>80: b="11111111"
        else:
            thr=mn+0.25*(mx-mn)
            b="".join("1" if v>thr else "0" for v in vals)
        bits.append(b)
    tag=int(bits[4],2); val=(int(bits[3],2)<<24)|(int(bits[2],2)<<16)|(int(bits[1],2)<<8)|int(bits[0],2)
    print("T=%.3f tag=%02X val=%08X" % (t,tag,val))
    for R in range(5): print(" R%d %s %s" % (R,bits[R]," ".join("%.1f"%v for v in rows[R])))
