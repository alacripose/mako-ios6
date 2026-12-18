# 2026-12-18 debian-fleex webcam capture

Juno closed OBS on the laptop. fuser -v /dev/video0 returned no holder. The webcam was free.

## Capture 1: default input format (YUYV)

- Command: ffmpeg -y -nostdin -hide_banner -loglevel info -f v4l2 -video_size 1280x720 -framerate 60 -i /dev/video0 -t 2 -c:v libx264 -pix_fmt yuv420p -movflags +faststart /home/ala/mako-webcam-test.mp4
- Negotiated input: 1280x720 at 10 fps (YUYV).
- Output: h264, 1280x720, r_frame_rate 10/1, avg_frame_rate 70/13, duration 2.0 s, 146260 bytes.
- sha256: e9aa6fe95b30bbc83f83fde9696eec488e7106272d8caeba8778ae12886b20b3
- moov atom offset: 36. Faststart is on.
- File: /home/ala/mako-webcam-test.mp4

## Capture 2: MJPEG input format

- Command: ffmpeg -y -nostdin -hide_banner -loglevel info -f v4l2 -input_format mjpeg -video_size 1280x720 -framerate 60 -i /dev/video0 -t 2 -c:v libx264 -pix_fmt yuv420p -movflags +faststart /home/ala/mako-webcam-test-mjpeg.mp4
- Negotiated input: 1280x720 at 30 fps (MJPEG).
- Output: h264, 1280x720, r_frame_rate 30/1, avg_frame_rate 150/7, duration 2.0 s, 99329 bytes.
- sha256: 9d6cf9795353acbcd09e14c6cff304b2c984a82822ba24d11eafb55e59fab217
- moov atom offset: 36. Faststart is on.
- File: /home/ala/mako-webcam-test-mjpeg.mp4
- ffmpeg logged unable to decode APP fields: Invalid data found when processing input, but it produced 50 frames and a valid 2 s file.

## Decision

Juno message 2026-12-18: 30fps is fine. The accepted laptop webcam capture is 720p 30 fps H.264 MP4 with faststart from MJPEG input. The phone capture rule stays 720p 60 fps H.264 faststart.

## Conclusion

- The built-in webcam captures real video on debian-fleex.
- 720p H.264 MP4 with faststart works.
- 720p 60 fps does not work on this webcam. At 1280x720 it negotiates 10 fps with YUYV and 30 fps with MJPEG. It did not negotiate 60 fps.
- The OBS log also showed 30 fps at 720p MJPG and 10 fps at 720p YUYV.
- The phone capture rule stays MP4 720p 60 fps H.264 faststart. The laptop webcam cannot meet the 60 fps part at 720p.

Receipt: artifacts/receipts/debian-fleex-webcam-capture.json blake3:95fa1a892ab9d50b6e447b92c18bb5fd1d3a5301308da9ac27f731fe1006e756
