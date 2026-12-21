# Boot packet for Ala: mako boot with the new arguments

Ticket T-MAKO-0003. Image: build/mako-boot-test.img, 9,975,808 bytes, sha256 50c5f08522f2686cc9623834c14f2d296a10d84c4ce97657d1251dbcd02cc57c.
This image boots from RAM. It does not flash the phone and does not change Android.

## Steps: one hand on the phone, one hand on the cable

Open Git Bash in F:/Documents/mako-ios6.

1. Put the phone in Android and connect the USB cable.
2. Run: host/platform-tools/adb.exe devices
 Expect: 01acf2a84f107762 device.
3. Run: host/platform-tools/adb.exe reboot bootloader
4. Run: host/platform-tools/fastboot.exe devices
 Expect: 01acf2a84f107762 fastboot.
5. On the Chromebook debian-fleex, start the 90 s screen capture. Run this from the PC:
 ssh ala@192.168.0.38 ffmpeg -y -nostdin -hide_banner -loglevel info -f v4l2 -input_format mjpeg -video_size 1280x720 -framerate 30 -i /dev/video0 -t 90 -c:v libx264 -pix_fmt yuv420p -movflags +faststart /home/ala/mako-run87.mp4
6. Run: host/platform-tools/fastboot.exe boot build/mako-boot-test.img
7. Put the phone face up under the laptop camera for 90 s. The screen shows grids of black and white squares. Do not press a key.
8. Wait for Android to return. Run: host/platform-tools/adb.exe wait-for-device
 then: host/platform-tools/adb.exe shell getprop sys.boot_completed
 Expect: 1.
9. If the phone is still dark after 3 minutes, hold Power for about 10 s.

Do not run fastboot flash. Only fastboot boot is safe here.

## Markers to read after the boot

Each marker is one grid. The right column is the tag. The other four columns are the 32-bit value. Juno decodes these from the mp4 file.

| Marker | Written at | What it proves |
|---|---|---|
| 0x65 | osfmk/arm/trap.c line 304, at abort entry | The raw FSR word of the data abort. Bits 3:0 are the fault status. Bit 10 is read or write. Bits 12:11 are the domain. |
| 0x66 | osfmk/arm/trap.c line 305 | The word FSR and 0x40F: fault status and domain only. Status 5 means a section translation fault. Status 7 means a page translation fault. Compare it with 0x65. |
| 0x67 | pexpert/arm/pe_apq8064_mako.c line 426, at section probe entry | The SCTLR word. Bit 0 is MMU on. Bit 2 is D cache. Bit 12 is I cache. Bit 29 is the hardware access flag. Bit 19 is WXN. |
| 0x68 | pexpert/arm/pe_apq8064_mako.c line 195 | The GCC section descriptor that the section route writes. The expected word is 0x00900402. It shows the exact word written for 0xF0100000. |

If reached, the capture also holds the abort pair 0xFA and 0xFB, the raw serial read markers 0x71, 0x72 and 0x73, and markers 0xB7, 0xA6 and 0x90.
