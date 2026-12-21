import subprocess
VIDEO="/home/ala/mako-run83.mp4"
W,H=320,180
# sample 2 fps between 44 and 90 seconds
p=subprocess.Popen(["ffmpeg","-v","error","-ss","44","-t","46","-i",VIDEO,"-vf","fps=2,scale=320:180","-f","rawvideo","-pix_fmt","gray","-"],stdout=subprocess.PIPE)
ex=[0.0]*W
ey=[0.0]*H
frames=0
while True:
    buf=p.stdout.read(W*H)
    if len(buf)<W*H: break
    frames+=1
    # screen region
    x0,x1,y0,y1=55,240,15,128
    for x in range(x0+1,x1):
        s=0; n=0
        for y in range(y0,y1):
            d=abs(buf[y*W+x]-buf[y*W+x-1])
            if d>60: s+=1
            n+=1
        ex[x]+=s
    for y in range(y0+1,y1):
        s=0; n=0
        for x in range(x0,x1):
            d=abs(buf[y*W+x]-buf[(y-1)*W+x])
            if d>60: s+=1
            n+=1
        ey[y]+=s
print("frames",frames)
print("xpeaks", [(x, int(ex[x])) for x in range(55,240) if ex[x]>frames*3])
print("ypeaks", [(y, int(ey[y])) for y in range(15,128) if ey[y]>frames*3])
