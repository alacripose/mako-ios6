# Boot packet 2 for Ala: the kprintf and cache_initialize stretch

Ticket T-MAKO-0004. Read with docs/BOOT-PACKET.md. Same phone, same cable, same image: build/mako-boot-test.img, sha256 50c5f08522f2686cc9623834c14f2d296a10d84c4ce97657d1251dbcd02cc57c. The image does not change before your capture. Use the steps in BOOT-PACKET.md and save the capture as /home/ala/mako-run88.mp4.

The first packet ends at marker 0xFB. This page reads what comes after the raw serial check in mako_raw_serial_test and what it shows on the way into cache_initialize. Juno decodes all words from the mp4.

## Markers to read, in order

| Marker | Where it is written | What the word proves |
|---|---|---|
| 0x71 | `pexpert/arm/pe_apq8064_mako.c:1341` | The address of the raw UART status read, mako_uart_base + 0x08. It should read 0xF0240008. Seeing it proves the guarded read returned and the code moved on. |
| 0x72 | `pexpert/arm/pe_apq8064_mako.c:1342` | The FSR of the guarded read: 0 means the read succeeded, 5 means a section fault. |
| 0x73 | `pexpert/arm/pe_apq8064_mako.c:1343` | The FAR of the guarded read: 0 when no fault, 0xF0240008 on a fault. |
| 0xB7 | `osfmk/arm/arm_init.c:222` | The UART test call returned. Seeing 0xB7 proves the guard let the boot continue after a fault. |
| 0xA6 | `osfmk/arm/arm_init.c:228` | kprintf returned the text cache: initializing i+dcache. |
| 0xA7 | `osfmk/arm/armv/cache.s:186` | Entry to cache_initialize. |
| 0xA8 | `osfmk/arm/armv/cache.s:215` | The L2 enable block inside cache_initialize returned. |
| 0x90 | `osfmk/arm/arm_init.c:232` | cache_initialize returned to arm_init. |

## The kprintf probe words, only while the probe flag is on

| Marker | Where it is written | What the word proves |
|---|---|---|
| 0xB6 | `pexpert/arm/common/pe_kprintf.c:122` | kprintf entered. |
| 0xCF | `pexpert/arm/common/pe_kprintf.c:128` | kprintf reached the format step. |
| 0xE0 | `pexpert/arm/common/pe_kprintf.c:133` | kprintf returned from the format step. |

## If a word does not appear

The last settled marker names the place where the boot stops. If 0x71 to 0x73 appear and 0xB7 does not, the boot stopped inside mako_raw_serial_test after the read. If 0xB7 appears and 0xA6 does not, the boot stopped inside kprintf. If 0xA7 appears and 0xA8 or 0x90 does not, the boot stopped inside cache_initialize. Do not fill a missing word from the build.
