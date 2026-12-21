import subprocess, sys
VIDEO="/home/ala/mako-run83.mp4"
T=float(sys.argv[1]) if len(sys.argv)>1 else 72.8
W,H=320,180
raw=subprocess.check_output(["ffmpeg","-v","error","-ss",str(T),"-i",VIDEO,"-frames:v","1","-vf","scale=320:180","-f","rawvideo","-pix_fmt","gray","-"])
buf=raw[:W*H]
# white bbox in screen region
xs=[];ys=[]
for y in range(10,135):
    for x in range(50,250):
        if buf[y*W+x]>120:
            xs.append(x);ys.append(y)
print("white bbox", min(xs),max(xs),min(ys),max(ys), "count",len(xs))
# ascii every 2 px
for y in range(18,128,2):
    print("%3d "%y + "".join("#" if buf[y*W+x]>110 else "." for x in range(66,240,2)))
# grid sample candidates
for (X0,X1,TOP,BOT,ST,SB) in [(75,235,29,120,0,0),(75,235,22,120,0,0),(68,230,22,119,0,0)]:
    print("CAND",X0,X1,TOP,BOT)
    XREF=(X0+X1)/2
    for R in range(5):
        cx=X0+(R+0.5)*(X1-X0)/5.0
        top=TOP+ST*(cx-XREF); bot=BOT+SB*(cx-XREF)
        vals=[]
        for K in range(8):
            cy=top+((K+0.5)/8.0)*(bot-top)
            s=0;n=0
            for dy in (-1,0,1):
                for dx in (-2,-1,0,1,2):
                    x=int(round(cx))+dx;y=int(round(cy))+dy
                    if 0<=x<W and 0<=y<H: s+=buf[y*W+x];n+=1
            vals.append(round(s/n))
        print(R, vals)
