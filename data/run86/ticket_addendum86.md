
## 2026-12-21 run 86 addendum: T-MAKO-0002 retrora1n applicability and boot arguments

Ala words, verbatim (relayed by Buffy, 2026-12-21):

> here’s a repo for help with mako ios6 https://x.com/eduardoxtahoe/status/2134870504603546054?a=1H4YqnVQS_oqjUds_rM&s=46 you might have to open this tweet from your browser

- Repo copied through the door into sources/retrora1n, pinned at 16c4b373ed5a9cd04f36d02b76635621896b82d4; license GPL-2.0; credit epf78tv/retrora1n (fork of KiwiOnGit/Skeuse). No GPL code copied into mako sources.
- Applicability note: data/probes/2026-12-21-mako-run86-bootargs-from-retrora1n.md, with file and line citations for each method.
- Transferable method applied: boot args from tools/device.py:43 adapted to mako XNU. tools/build_boot_image.py line 9 CMDLINE adds debug=0x14e msgbuf=1048576 keepsyms=1 amfi_get_out_of_my_way=1 cs_enforcement_disable=1. Built on Debian through the door. Image build/mako-boot-test.img 9,975,808 bytes sha256 50c5f08522f2686cc9623834c14f2d296a10d84c4ce97657d1251dbcd02cc57c blake3:27c5fe27393f0ce7d160f2f2ae3a1f6816a6adee1b4ce098a77d3b0f02a5a4c7. Header cmdline and boot_args cmdline verified at 199 bytes each, match true.
- Not applied: signed Mach-O page slot re-hash (no readable signed armv7 Mach-O on this machine: kernelcache IMG3 carries KBAG, rootfs DMG is encrypted), arm64 dyld cache patch, locationd D10 swap, IM4P kernelcache rebuild route.
- Branch feat/T-MAKO-0001-mako-board: commit as Juno <juno@family>, door push, PR to main opened for Buffy.
- Evidence: logs/evidence/2026-12-21-run86-T-MAKO-0002.jsonl; build receipt data/run86/boot86-build.json; image check data/run86/boot86-check.json; gate stdout data/run86/gate87-stdout.txt; gate receipt artifacts/receipts/gate-run87.json.
- Blocked: no boot ran; markers 0x65, 0x66, 0x67, 0x68 unread; boot-arg effects predicted from source only.
