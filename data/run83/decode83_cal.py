import subprocess, sys
VIDEO=sys.argv[1] if len(sys.argv)>1 else "/home/ala/mako-run83.mp4"
W,H=320,180
X0,X1=68.0,230.0
TOP,BOT=22.0,119.0
SLOPE_TOP=-0.008
SLOPE_BOT=-0.0355
XREF=(X0+X1)/2.0
p=subprocess.Popen(["ffmpeg","-v","error","-i",VIDEO,"-vf","fps=30,scale=320:180","-f","rawvideo","-pix_fmt","gray","-"],stdout=subprocess.PIPE)
def decode(buf):
    cols=[]
    for R in range(5):
        cx=X0+(R+0.5)*(X1-X0)/5.0
        top=TOP+SLOPE_TOP*(cx-XREF)
        bot=BOT+SLOPE_BOT*(cx-XREF)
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
    return cols
runs=[]; fi=0; last=None
while True:
    buf=p.stdout.read(W*H)
    if len(buf)<W*H: break
    t=fi/30.0; fi+=1
    cols=decode(buf)
    bits=[]
    for vals in cols:
        b="".join("1" if v>=50.0 else "0" for v in vals)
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
    if r[2]-r[1] >= 0.1:
        key=r[0]; print("GRID tag=%02X val=%08X %.2f-%.2f n=%d" % (key[0],key[1],r[1],r[2],r[3]))
