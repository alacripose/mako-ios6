# 2026-12-18 debian-fleex route check

New facts from Juno message on 2026-12-18. Ala words verbatim:

- The laptop is now alive on the network with working touchpad
- Part of the mako work on that thread is going to be working with that laptop
- Also again it is not booting from the usb debian s just installed on emmc

Device: Ala Dell Chromebook 3100, board FLEEX, hostname debian-fleex, address 192.168.0.38/24, Debian on internal eMMC, touchpad works, webcam not checked yet.

## Door route check

- Door binary: F:/Documents/systems_orchestration_manager/orchestration-devkit/target/release/devkit-example.exe
- Route: debian-run. It reads the host from F:/Documents/popit-shell/runlogs/toast/debian-host.txt.
- The signed claim showed host 192.168.0.15. debian-run has no --host flag.
- Direct route to 192.168.0.38: absent.
- No new route was added. Changing the host file would need a ticket naming popit-shell; T-MAKO-0001 names mako-ios6.

## Probes through the door on 192.168.0.15

- /bin/hostname -> cua-driver
- /usr/bin/getent hosts debian-fleex -> 192.168.0.38    debian-fleex
- /usr/bin/ssh-keyscan -T 3 192.168.0.38 -> SSH-2.0-OpenSSH_10.0p2 Debian-7+deb13u4, keys returned
- ssh root@192.168.0.38 and ssh ala@192.168.0.38 with /root/.ssh/desktop_ed25519 -> Permission denied (publickey,password)
- Door observation: debian-run reports exit 0 even for /bin/false and returns empty stderr. ssh diagnostics were read with -E /dev/stdout.

## Conclusion

- Command on debian-fleex: not verified.
- Webcam as capture source: unverified.
- Build or capture loop on laptop: unverified.
- Next step: need a ticket naming popit-shell to change the door host file, or an authorized key or route for debian-fleex, or Ala adds a key to debian-fleex authorized_keys.

## What still holds

- Do not boot the phone blind.
- Capture stays MP4 at 720p and 60 fps, H.264, faststart. Keep full footage and do not trim it.
- Next kernel probe is unique-marker GIC localization.
- Phone is on Android now, serial 01acf2a84f107762.
- Do not use Claude Code or Codex.

Receipt: artifacts/receipts/debian-fleex-route.json blake3:0b008972f6b0f6006913a24ea8fc427394d2fcdbce3e449832c354addf13f89d
