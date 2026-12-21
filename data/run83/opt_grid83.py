import subprocess
VIDEO="/home/ala/mako-run83.mp4"
W,H=320,180
# sample 1 fps from 43 to 89
p=subprocess.Popen(["ffmpeg","-v","error","-ss","43","-t","46","-i",VIDEO,"-vf","fps=1,scale=320:180","-f","rawvideo","-pix_fmt","gray","-"],stdout=subprocess.PIPE)
frames=[]
while True:
    b=p.stdout.read(W*H)
    if len(b)<W*H: break
    frames.append(b)
print("frames",len(frames))
# corners TL,TR,BL,BR represented as [x,y,...] flattened 8: xTL,yTL,xTR,yTR,xBL,yBL,xBR,yBR
def sample(buf,cx,cy):
    s=0;n=0
    ix=int(round(cx)); iy=int(round(cy))
    for dy in (-1,0,1):
        y=iy+dy
        if y<0 or y>=H: continue
        for dx in (-2,-1,0,1,2):
            x=ix+dx
            if x<0 or x>=W: continue
            s+=buf[y*W+x]; n+=1
    return s/max(n,1)
def score(par):
    xTL,yTL,xTR,yTR,xBL,yBL,xBR,yBR=par
    tot=0.0
    for buf in frames:
        for R in range(5):
            u=(R+0.5)/5.0
            for K in range(8):
                v=(K+0.5)/8.0
                cx=(1-u)*(1-v)*xTL + u*(1-v)*xTR + (1-u)*v*xBL + u*v*xBR
                cy=(1-u)*(1-v)*yTL + u*(1-v)*yTR + (1-u)*v*yBL + u*v*yBR
                av=sample(buf,cx,cy)
                tot += abs(av-85.0)
    return tot/len(frames)
par=[83.0,27.5, 230.0,28.5, 82.0,110.5, 226.0,120.0]
best=score(par)
print("start",best,[round(v,2) for v in par])
for step in [4.0,2.0,1.0,0.5,0.25]:
    improved=True
    while improved:
        improved=False
        for i in range(8):
            for d in (-step,step):
                q=par.copy(); q[i]+=d
                # keep corner sanity
                if i in (0,4) and not (70<q[i]<100): continue
                if i in (2,6) and not (215<q[i]<240): continue
                if i in (1,3) and not (20<q[i]<40): continue
                if i in (5,7) and not (105<q[i]<125): continue
                sc=score(q)
                if sc>best+1e-6:
                    best=sc; par=q; improved=True
    print("step",step,"score",round(best,3),[round(v,2) for v in par])
print("FINAL",[round(v,3) for v in par])
