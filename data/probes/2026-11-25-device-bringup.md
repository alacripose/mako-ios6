# Device bring-up — from "no device" to an unlocked bootloader

Date: 2026-11-25. Device: LG Nexus 4 (`mako`), serial `01acf2a84f107762`.

## What was measured, in order

| Step | Command | Result |
|---|---|---|
| adb installed | `host/platform-tools/adb.exe version` | 1.0.41, 37.0.3 |
| first enumeration | `adb devices` | empty list |
| Windows device tree | `Get-PnpDevice -PresentOnly` filtered on `VID_18D1` | `USB\VID_18D1&PID_4EE1` as WPD "Nexus 4" — MTP only, no ADB interface |
| root | `adb root` | `restarting adbd as root`, then `uid=0(root)` |
| facts | `adb shell getprop` | `ro.product.device=mako`, `ro.product.model=Nexus 4`, `ro.build.version.release=9`, `ro.board.platform=msm8960`, `ro.bootloader=MAKOZ30f` |
| reboot to bootloader | `adb reboot bootloader` | phone left adb; PnP showed `USB\VID_18D1&PID_4EE0` with status **Error** |
| USB driver | `pnputil /add-driver .../android_winusb.inf /install` | installed; bound `4EE7` and `4EE0` |
| fastboot | `fastboot devices` | `01acf2a84f107762\t fastboot` |
| unlock state | `fastboot getvar unlocked` | `unlocked: yes` |
| hardware | `fastboot getvar all` | `variant: mako 8GB`, `secure-boot: yes`, `version-bootloader: MAKOZ30f`, baseband `M9615A-CEFWMAZM-2.0.1701.07`, boot `0x1600000`, system `0x5dc00000`, userdata `0x154d00000` |

## The refusals this step produced, and why they were right

- `device-not-enumerated`: adb saw nothing while the phone was attached as MTP. The tool said so
  rather than assuming the cable was dead.
- `device-unknown-model`: after the ADB interface appeared, `adb devices -l` printed
  `product:occam model:Nexus_4 device:mako`. The tool compared the marketing name and refused. The
  fix was in the parser and the check: the **codename** (`device:mako`) is what a port names.
- `device-mtp-only`: recorded as the state before USB debugging was enabled, in the receipt's
  `devices` list and in the authority log.
- `bootloader-not-in-fastboot`, then after the reboot `USB\VID_18D1&PID_4EE0` with driver status
  Error: the Windows side had no fastboot driver. `pnputil` installed Google's
  `android_winusb.inf`. This is the same refusal a later project will hit on a clean machine.

## What changed on the phone

USB debugging was enabled by the owner (Settings → About phone → Build number ×7 → Developer
options → USB debugging, then accept the host key). The bootloader was already unlocked
(`unlocked: yes`, `secure-boot: yes`); no wipe was performed by this project.

## Files

- `artifacts/receipts/device-status.json`
- `artifacts/receipts/fastboot-status.json`
- `tools/device.py` (the tool that writes both)
