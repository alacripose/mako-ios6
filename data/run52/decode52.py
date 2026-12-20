import subprocess
VIDEO="/home/ala/mako-run52.mp4"
W,H=320,180
p=subprocess.Popen(["ffmpeg","-v","error","-i",VIDEO,"-vf","fps=30,scale=320:180","-f","rawvideo","-pix_fmt","gray","-"], stdout=subprocess.PIPE)
runs=[]
dark_start=None
fi=0
last=None
while True:
    buf=p.stdout.read(W*H)
    if len(buf)<W*H: break
    t=fi/30.0
    means=[]
    tot=0.0
    for rd in range(5):
        X=70+((rd+0.5)/5)*148.0
        top=37-0.069*(X-70)
        bot=131-0.1167*(X-70)
        for kd in range(8):
            Y=bot-((kd+0.5)/8)*(bot-top)
            cx=int(round(X)); cy=int(round(Y))
            s=0; n=0
            for y in range(cy-2,cy+3):
                if y<0 or y>=H: continue
                row=buf[y*W:(y+1)*W]
                for x in range(cx-5,cx+6):
                    if x<0 or x>=W: continue
                    s+=row[x]; n+=1
            m=s/max(n,1)
            means.append(m); tot+=m
    avg=tot/40.0
    if avg<10:
        if dark_start is None: dark_start=t
        last=None
    else:
        if dark_start is not None:
            runs.append(("DARK",0,0,dark_start,t))
            dark_start=None
        grid = all((m<45 or m>105) for m in means)
        if grid:
            bits="".join("1" if m>60 else "0" for m in means)
            rev=bits[::-1]
            tag=int(rev[:8],2); val=int(rev[8:],2)
            key=(tag,val)
            if last is not None and last[0]==key:
                last[2]=t; last[3]+=1
            else:
                if last is not None: runs.append(last)
                last=[key,t,t,1]
        else:
            if last is not None:
                runs.append(last); last=None
    fi+=1
if dark_start is not None: runs.append(("DARK",0,0,dark_start,fi/30.0))
if last is not None: runs.append(last)
print("frames",fi)
for r in runs:
    if r[0]=="DARK": print("DARK %.2f-%.2f" % (r[3],r[4]))
    else:
        key=r[0]; print("GRID tag=%02X val=%08X %.2f-%.2f n=%d" % (key[0],key[1],r[1],r[2],r[3]))
