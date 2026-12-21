import subprocess
VIDEO="/home/ala/mako-run83.mp4"
W,H=320,180
p=subprocess.Popen(["ffmpeg","-v","error","-ss","43","-t","47","-i",VIDEO,"-vf","fps=2,scale=320:180","-f","rawvideo","-pix_fmt","gray","-"],stdout=subprocess.PIPE)
frames=[]
while True:
    b=p.stdout.read(W*H)
    if len(b)<W*H: break
    frames.append(b)
print("frames",len(frames))
for xr in [97,126,155,184,213]:
    prof=[0.0]*H
    for b in frames:
        for y in range(22,125):
            s=0;n=0
            for x in range(xr-4,xr+5):
                s+=abs(b[y*W+x]-b[(y-1)*W+x]);n+=1
            prof[y]+=s/n
    # local maxima
    peaks=[]
    for y in range(23,124):
        if prof[y]>prof[y-1] and prof[y]>=prof[y+1] and prof[y]>len(frames)*12:
            peaks.append((y,round(prof[y]/len(frames),1)))
    print("xr",xr,"ypeaks",peaks)
for yk in [34,45,57,68,80,91,102,114]:
    prof=[0.0]*W
    for b in frames:
        for x in range(70,240):
            s=0;n=0
            for y in range(yk-2,yk+3):
                s+=abs(b[y*W+x]-b[y*W+x-1]);n+=1
            prof[x]+=s/n
    peaks=[]
    for x in range(72,238):
        if prof[x]>prof[x-1] and prof[x]>=prof[x+1] and prof[x]>len(frames)*12:
            peaks.append((x,round(prof[x]/len(frames),1)))
    print("yk",yk,"xpeaks",peaks)
