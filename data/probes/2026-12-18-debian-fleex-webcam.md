# 2026-12-18 debian-fleex webcam and ssh check

## Login

- Command: ssh -i /root/.ssh/desktop_ed25519 ala@192.168.0.38 /bin/hostname
- Result: debian-fleex
- whoami: ala
- Auth: publickey. The remote message showed /home/ala/.ssh/authorized_keys:1 key options.
- The key in authorized_keys is the Debian key from 192.168.0.15: ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIMVv91OCb/bC2cxem2yR89UQpnNu5bXKobJXRupCsr2S root@cua-driver
- No stray tilde is in the file. The file has one line, 97 bytes.

## Permissions

- Before: /home/ala/.ssh was drwx------ (700). /home/ala/.ssh/authorized_keys was -rw-rw-r-- (664).
- Fix: chmod 600 /home/ala/.ssh/authorized_keys.
- After: /home/ala/.ssh is still 700. authorized_keys is -rw------- (600).

## System

- Debian GNU/Linux 13 (trixie), kernel 6.12.122+deb13-amd64 x86_64.
- User ala is in group video (44).

## Webcam

- USB: 1bcf:2b98 Sunplus Innovation Technology Inc. Integrated_Webcam_HD.
- Devices: /dev/video0, /dev/video1, /dev/media0.
- /dev/video0 is the capture device. /dev/video1 returns Inappropriate ioctl for device.
- Formats on /dev/video0 from ffmpeg -f v4l2 -list_formats all:
  - MJPEG: 1280x720, 848x480, 960x540, 640x480, 640x360
  - YUYV 4:2:2: 640x480, 160x120, 320x180, 320x240, 424x240, 640x360, 1280x720
- Tools: ffmpeg 7.1.6-0+deb13u1 with libx264, ffprobe installed, v4l2-ctl not installed.

## Capture attempt

- Command: ffmpeg -y -nostdin -hide_banner -loglevel info -f v4l2 -video_size 1280x720 -framerate 60 -i /dev/video0 -t 2 -c:v libx264 -pix_fmt yuv420p -movflags +faststart /home/ala/mako-webcam-test.mp4
- Result: Error opening input: Device or resource busy.
- No output file was created.

## Holder

- fuser and lsof show PID 3763, user ala, command /usr/bin/obs, holds /dev/video0.
- OBS config has a V4L2 source named Video Capture Device (V4L2) using the webcam.
- OBS log shows 1280x720 MJPG at 30.00 fps and 1280x720 YUYV at 10.00 fps.
- OBS websocket is not listening. OBS is not recording to ~/Videos.

## Conclusion

- The webcam is present and OBS is using it.
- A direct ffmpeg capture is blocked because OBS holds /dev/video0.
- 720p 60 fps is not verified. The OBS log shows 30 fps at 720p MJPG and 10 fps at 720p YUYV. No 60 fps was observed.
- I did not stop OBS because it is a running app on the laptop and the request did not say to close it.
- Next step: Ala closes OBS or allows stopping it, then run the ffmpeg 720p60 capture and ffprobe the result.

Receipt: artifacts/receipts/debian-fleex-webcam.json blake3:2851b9cd20153cc6b39aa2f87db5f6f40defa592e3e466cf77d3a58dbd495a57
