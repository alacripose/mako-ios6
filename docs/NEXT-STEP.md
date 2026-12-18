# The next step

Written by `python tools/port.py plan` from `port-status.json`.

| stage | state | code | what proves it |
|---|---|---|---|
| device | passed |  | 01acf2a84f107762 · Android 9 · msm8960 |
| bootloader | passed |  | mako · mako 8GB · bootloader MAKOZ30f · unlocked |
| shim | passed |  | 4096 bytes |
| kernel | passed |  | 9658628 bytes |
| userspace | passed | userspace-staged | iPhone4,1_6.1.3_10B329_Restore.ipsw: iOS 6.1.3 (10B329), product iPhone4,1, Apple A5, 32-bit ARMv7 Cortex-A9 class, BuildManifest read with 2 identities and 1 kernelcache entries; architecture not in manifest |
| boot | blocked | run-script-program-refused | unique-marker GIC probe kernel and boot image built through Debian; boot probe not attempted because the door refused adb.exe and fastboot.exe with run-script-program-refused. No blind boot; phone left on Android. Capture route verified: debian-fleex webcam 720p 30 fps H.264 MP4 faststart from MJPEG. XNU did not reach SpringBoard. |

## What has to be supplied

- **boot** — unique-marker GIC probe kernel and boot image built through Debian; boot probe not attempted because the door refused adb.exe and fastboot.exe with run-script-program-refused. No blind boot; phone left on Android. Capture route verified: debian-fleex webcam 720p 30 fps H.264 MP4 faststart from MJPEG. XNU did not reach SpringBoard.
