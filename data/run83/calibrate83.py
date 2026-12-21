import subprocess, sys
FRAME = sys.argv[1] if len(sys.argv) > 1 else "/home/ala/run83-t45.933.jpg"
W,H = 1280,720
raw = subprocess.check_output(["ffmpeg","-v","error","-i",FRAME,"-f","rawvideo","-pix_fmt","gray","-"])
x0,x1,y0,y1=250,1000,60,620
xs=[];ys=[]
for y in range(y0,y1):
    for x in range(x0,x1):
        if raw[y*W+x] > 90:
            xs.append(x);ys.append(y)
print("bbox",min(xs),max(xs),min(ys),max(ys),"count",len(xs))
# projections in 20px bins
print("xproj", [sum(1 for x in xs if bx<=x<bx+20) for bx in range(x0,x1,20)])
print("yproj", [sum(1 for y in ys if by<=y<by+20) for by in range(y0,y1,20)])
