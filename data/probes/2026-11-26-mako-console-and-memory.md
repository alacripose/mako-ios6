# mako's own console and memory, read from the phone

Date: 2026-11-26. What the phone reports about itself with `adb root`, so the shim and the board
file use the addresses this device carries rather than an address copied from another Qualcomm
board.

## Command

```
host/platform-tools/adb.exe root
host/platform-tools/adb.exe shell 'id; cat /proc/cmdline; grep -iE "System RAM|serial|uart" /proc/iomem'
```

`adb root` is available on this build: `id` answers `uid=0(root) gid=0(root) ... context=u:r:su:s0`.

## Measured

`/proc/cmdline`:

```
console=ttyHSL0,115200,n8 androidboot.hardware=mako lpj=67677 user_debug=31 vmalloc=340M
buildvariant=userdebug uart_console=enable lcd_maker_id=primary lge.hreset=off
lge.reset=rst_none gpt=enable lge.kcal=0|0|0|x lge.rev=rev_11 androidboot.emmc=true
androidboot.serialno=01acf2a84f107762 androidboot.bootloader=MAKOZ30f
androidboot.baseband=mdm bootreason=reboot
```

`/proc/iomem`, the rows that matter to a loader:

| Range | Name | Use |
|---|---|---|
| `16340000-16340fff` | `uartdm_resource` | the console the bootloader was told to use (`console=ttyHSL0`, `uart_console=enable`) |
| `80200000-887fffff` | System RAM | first bank, 136 MiB |
| `89000000-8d9fffff` | System RAM | second bank |
| `8f700000-8fdfffff` | System RAM | |
| `8ff00000-8fffffff` | System RAM | |
| `90100000-9fdfffff` | System RAM | |
| `a5d00000-ff2fefff` | System RAM | the top bank, below the 4 GiB boundary |

Two corrections to the plan this probe makes:

1. The console is **`0x16340000`**, not the `0x16400000` that appears in notes about other
   MSM8960 devices. The row is named `uartdm_resource` and it is what the kernel took its
   `ttyHSL0` console from.
2. `/proc/device-tree` and `/sys/firmware/devicetree/base` are both **absent** on this Android 9
   build (kernel 3.4 with an ATAGS handoff, not a device tree). A loader that wants the panel
   and touch descriptions cannot read them from a running Android here; the boot image's own
   command line and the Android kernel source are the sources for those rows.

## What this does not establish

The UART is a console the kernel chose; this probe does not prove the bootloader configures that
UART before it hands off, nor that writing to it from a bare image reaches the phone's serial
pins. That is what the shim has to show, and the shim cannot be built on this host: there is no
ARM assembler or cross compiler here (`clang`, `arm-none-eabi-gcc`, `arm-linux-gnueabihf-gcc` and
`ld.lld` are all absent), and the Debian box carries only an x86-64 `gcc`.
