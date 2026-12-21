import subprocess
VIDEO="/home/ala/mako-run83.mp4"
W,H=320,180
p=subprocess.Popen(["ffmpeg","-v","error","-ss","44","-t","46","-i",VIDEO,"-vf","fps=2,scale=320:180","-f","rawvideo","-pix_fmt","gray","-"],stdout=subprocess.PIPE)
exT=[0]*W; exB=[0]*W; eyL=[0]*H; eyR=[0]*H
frames=0
while True:
    buf=p.stdout.read(W*H)
    if len(buf)<W*H: break
    frames+=1
    for x in range(60,240):
        st=sb=0
        for y in range(30,70):
            if abs(buf[y*W+x]-buf[y*W+x-1])>60: st+=1
        for y in range(80,121):
            if abs(buf[y*W+x]-buf[y*W+x-1])>60: sb+=1
        exT[x]+=st; exB[x]+=sb
    for y in range(25,125):
        sl=sr=0
        for x in range(70,130):
            if abs(buf[y*W+x]-buf[(y-1)*W+x])>60: sl+=1
        for x in range(170,226):
            if abs(buf[y*W+x]-buf[(y-1)*W+x])>60: sr+=1
        eyL[y]+=sl; eyR[y]+=sr
print("frames",frames)
print("x top", [(x,exT[x]) for x in range(60,240) if exT[x]>frames*3])
print("x bot", [(x,exB[x]) for x in range(60,240) if exB[x]>frames*3])
print("y left", [(y,eyL[y]) for y in range(25,125) if eyL[y]>frames*3])
print("y right", [(y,eyR[y]) for y in range(25,125) if eyR[y]>frames*3])
