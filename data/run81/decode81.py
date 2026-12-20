import subprocess, sys
VIDEO = sys.argv[1] if len(sys.argv) > 1 else "/home/ala/mako-run81.mp4"
W,H=320,180
X0,X1=63,216
p=subprocess.Popen(["ffmpeg","-v","error","-i",VIDEO,"-vf","fps=30,scale=320:180","-f","rawvideo","-pix_fmt","gray","-"], stdout=subprocess.PIPE)
runs=[]; dark_start=None; fi=0; last=None
while True:
    buf=p.stdout.read(W*H)
    if len(buf)<W*H: break
    t=fi/30.0
    rows=[]; tot=0.0
    for R in range(5):
        cx=X0+(R+0.5)*(X1-X0)/5.0
        top=26.0-0.008*(cx-78.0); bot=119.4-0.0355*(cx-78.0)
        row=[]
        for K in range(8):
            cy=top+((K+0.5)/8.0)*(bot-top)
            s=0; n=0
            for dy in (-1,0,1):
                y=int(round(cy))+dy
                if y<0 or y>=H: continue
                for dx in (-2,-1,0,1,2):
                    x=int(round(cx))+dx
                    if x<0 or x>=W: continue
                    s+=buf[y*W+x]; n+=1
            v=s/max(n,1); row.append(v); tot+=v
        rows.append(row)
    avg=tot/40.0
    if avg<10:
        if dark_start is None: dark_start=t
        last=None
    else:
        if dark_start is not None:
            runs.append(("DARK",0,0,dark_start,t)); dark_start=None
        bits=[]; ambiguous=False
        for vals in rows:
            mn=min(vals); mx=max(vals)
            if mx<15: b="00000000"
            elif mn>80: b="11111111"
            else:
                thr=mn+0.25*(mx-mn)
                if any(0.7*thr < v < 1.3*thr for v in vals): ambiguous=True
                b="".join("1" if v>thr else "0" for v in vals)
            bits.append(b)
        if not ambiguous:
            tag=int(bits[4],2)
            val=(int(bits[3],2)<<24)|(int(bits[2],2)<<16)|(int(bits[1],2)<<8)|int(bits[0],2)
            key=(tag,val)
            if last is not None and last[0]==key:
                last[2]=t; last[3]+=1
            else:
                if last is not None: runs.append(last)
                last=[key,t,t,1]
        else:
            if last is not None: runs.append(last); last=None
    fi+=1
if dark_start is not None: runs.append(("DARK",0,0,dark_start,fi/30.0))
if last is not None: runs.append(last)
print("frames",fi)
for r in runs:
    if r[0]=="DARK": print("DARK %.2f-%.2f" % (r[3],r[4]))
    else:
        key=r[0]; print("GRID tag=%02X val=%08X %.2f-%.2f n=%d" % (key[0],key[1],r[1],r[2],r[3]))
