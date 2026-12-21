import subprocess
VIDEO="/home/ala/mako-run83.mp4"
W,H=320,180
for T in [72.8, 50.0]:
    raw=subprocess.check_output(["ffmpeg","-v","error","-ss",str(T),"-i",VIDEO,"-frames:v","1","-vf","scale=320:180","-f","rawvideo","-pix_fmt","gray","-"])
    buf=raw[:W*H]
    print("T",T)
    for y in [32,44,56,68,80,92,101,116]:
        runs=[];start=None
        for x in range(55,245):
            w=buf[y*W+x]>110
            if w and start is None: start=x
            if not w and start is not None:
                if x-start>=3: runs.append((start,x-1))
                start=None
        if start is not None: runs.append((start,244))
        print("y",y,runs)
