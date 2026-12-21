import subprocess
VIDEO="/home/ala/mako-run83.mp4"
W,H=320,180
# Grid corners for boundaries u=0..5 (video x, left to right = value LSB byte to tag)
# and v=0..8 (video y, top to bottom = bit MSB to LSB)
TL=(84.0,28.0); TR=(230.0,29.0); BL=(80.0,110.5); BR=(226.0,119.5)
p=subprocess.Popen(["ffmpeg","-v","error","-i",VIDEO,"-vf","fps=30,scale=320:180","-f","rawvideo","-pix_fmt","gray","-"],stdout=subprocess.PIPE)
def decode(buf):
    cols=[]
    for R in range(5):
        vals=[]
        u=(R+0.5)/5.0
        for K in range(8):
            v=(K+0.5)/8.0
            cx=(1-u)*(1-v)*TL[0]+u*(1-v)*TR[0]+(1-u)*v*BL[0]+u*v*BR[0]
            cy=(1-u)*(1-v)*TL[1]+u*(1-v)*TR[1]+(1-u)*v*BL[1]+u*v*BR[1]
            s=0;n=0
            ix=int(round(cx));iy=int(round(cy))
            for dy in (-2,-1,0,1,2):
                y=iy+dy
                if not (0<=y<H): continue
                for dx in (-3,-2,-1,0,1,2,3):
                    x=ix+dx
                    if not (0<=x<W): continue
                    s+=buf[y*W+x]; n+=1
            vals.append(s/max(n,1))
        cols.append("".join("1" if q>=85.0 else "0" for q in vals))
    value=(int(cols[3],2)<<24)|(int(cols[2],2)<<16)|(int(cols[1],2)<<8)|int(cols[0],2)
    tag=int(cols[4],2)
    return tag,value
runs=[]; fi=0; last=None
while True:
    buf=p.stdout.read(W*H)
    if len(buf)<W*H: break
    t=fi/30.0; fi+=1
    tag,val=decode(buf)
    key=(tag,val)
    if last is not None and last[0]==key:
        last[2]=t; last[3]+=1
    else:
        if last is not None: runs.append(last)
        last=[key,t,t,1]
if last is not None: runs.append(last)
print("frames",fi)
for r in runs:
    if r[2]-r[1] >= 0.12:
        key=r[0]; print("GRID tag=%02X val=%08X %.2f-%.2f n=%d" % (key[0],key[1],r[1],r[2],r[3]))
