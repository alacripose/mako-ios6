import subprocess, sys
VIDEO = sys.argv[1] if len(sys.argv) > 1 else "/home/ala/mako-run83.mp4"
W,H=320,180
X0,X1=63,216
p=subprocess.Popen(["ffmpeg","-v","error","-i",VIDEO,"-vf","fps=30,scale=320:180","-f","rawvideo","-pix_fmt","gray","-"], stdout=subprocess.PIPE)
runs=[]; fi=0; last=None
while True:
    buf=p.stdout.read(W*H)
    if len(buf)<W*H: break
    t=fi/30.0; fi+=1
    cols=[]
    for R in range(5):
        cx=X0+(R+0.5)*(X1-X0)/5.0
        top=26.0-0.008*(cx-78.0); bot=119.4-0.0355*(cx-78.0)
        vals=[]
        for K in range(8):
            cy=top+((K+0.5)/8.0)*(bot-top)
            s=0;n=0
            for dy in (-2,-1,0,1,2):
                y=int(round(cy))+dy
                if y<0 or y>=H: continue
                for dx in (-3,-2,-1,0,1,2,3):
                    x=int(round(cx))+dx
                    if x<0 or x>=W: continue
                    s+=buf[y*W+x]; n+=1
            vals.append(s/max(n,1))
        cols.append(vals)
    # Fixed threshold: white cells are about 75-200, dark cells about 1-40.
    bits=[]
    for vals in cols:
        b=""
        for v in vals:
            b += "1" if v >= 60.0 else "0"
        bits.append(b)
    tag=int(bits[4],2)
    val=(int(bits[3],2)<<24)|(int(bits[2],2)<<16)|(int(bits[1],2)<<8)|int(bits[0],2)
    key=(tag,val)
    if last is not None and last[0]==key:
        last[2]=t; last[3]+=1
    else:
        if last is not None: runs.append(last)
        last=[key,t,t,1]
if last is not None: runs.append(last)
print("frames",fi)
for r in runs:
    key=r[0]; print("GRID tag=%02X val=%08X %.2f-%.2f n=%d" % (key[0],key[1],r[1],r[2],r[3]))
