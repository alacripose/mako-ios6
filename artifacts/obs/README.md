# OBS virtual camera evidence

Capture source: foreground ffmpeg from Ala iPhone camera through the OBS virtual camera. The camera view is rotated: phone portrait top is camera left; phone bottom is camera right; phone left is camera bottom; phone right is camera top.

Final boot run 7 is a 60 fps capture (16.7 ms per frame): `run7.mp4`. Marker frames kept as evidence:

- `final-M0-white.jpg` - M0 solid white.
- `final-M1-top-white.jpg` - M1 phone top half white (camera left half white).
- `final-M2-bottom-white.jpg` - M2 phone bottom half white (camera right half white), 8 clean frames at 60 fps.
- `final-M3-left-white.jpg` - M3 phone left half white (camera bottom half white).
- `final-M4-right-white-held.jpg` - M4 phone right half white (camera top half white), held from 6.250 s to 22.233 s until the watchdog reset.

Additional 60 fps captures from the same OBS virtual camera method (full mp4 files kept, frames extracted from each mp4; nothing trimmed): run20.mp4 final diagonal marker; run21.mp4 final M16 at the flush probe; run22.mp4 final M16 at the GIC CPU read; run23-run31.mp4 diagnostic experiments with final M16 or black when the screen was off (run24); run33.mp4 is only 5.5 s of usable video because the iPhone camera battery died, and run34.mp4 is black for the same reason. Use run20-run22 for the GIC read block evidence.

Run 35 is the unique-marker GIC probe capture: run35.mp4, 42,546,253 bytes, 75 s, full footage with no trimming.
The preboot receipt is run35-preboot.json.
The contact sheets are run35-sheet-22-36.jpg and run35-sheet-36-48.jpg.
The kept frames are run35-t30.5.jpg through run35-t50.0.jpg.
The last marker held was M28, two vertical white bars in the rotated camera.
M29 did not appear, so the GIC_DIST_CTR read at offset 0x004 hung with MMU on.
