import subprocess
VIDEO="/home/ala/mako-run83.mp4"
W,H=320,180
# corners TL(x,y),TR,BL,BR for grid boundaries u=0..5, v=0..8
TL=(84.0,28.0); TR=(230.0,29.0); BL=(80.0,110.5); BR=(226.0,119.5)
def decode_t(buf):
    rows=[]
    for R in range(5): # columns across x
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
                    s+=buf[y*W+x];n+=1
            vals.append(round(s/max(n,1)))
        rows.append(vals)
    return rows
for T in [64.0,77.5,72.5,50.0,71.6,68.8,66.4]:
    raw=subprocess.check_output(["ffmpeg","-v","error","-ss",str(T),"-i",VIDEO,"-frames:v","1","-vf","scale=320:180","-f","rawvideo","-pix_fmt","gray","-"])
    buf=raw[:W*H]
    rows=decode_t(buf)
    print("T",T)
    for R,vals in enumerate(rows):
        bits="".join("1" if v>=85 else "0" for v in vals)
        print("  R%d"%R, bits, vals)
    tag=int("".join("1" if v>=85 else "0" for v in rows[0]),2)
    val=0
    for r in rows[1:]:
        val=(val<<8)|int("".join("1" if v>=85 else "0" for v in r),2)
    print("  => tag=%02X val=%08X"%(tag,val))
