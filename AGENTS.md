# mako-ios6

This file is the project's own rule set. It is read with `docs/STARTUP-BASELINE.md`, which records
the pipeline this project was started with and the family projects it took each part from.

## What this project is

The port workbench for iOS 6 on the attached LG Nexus 4 (`mako`, 32-bit ARMv7), and the Popit
window that reads it. Two things live here and neither invents the other's facts:

- **The workbench** (`tools/`) measures the phone, the bootloader, the kernel sources and the
  system image, and writes receipts. A stage that cannot proceed is a named refusal with the
  artifact that shows it.
- **The app** (`app/`, `packages/`) is a mutation of the settings app package's signed delivery:
  the settings window's page, script and styles, with this app's body. It is signed with the
  settings publisher's key and served over HTTPS from this project.

## Rules carried from the family

1. **The app is a subscription, not a page.** A window is the settings package's window with a
   declared list of mutations. It cannot be a hand-rolled view and it does not get an icon frame
   by asking for one: the base has to be the one published.
2. **No heredoc, ever.** File edits go through the editor tools; records go through
   `tools/record_row.py`. `tools/gate.py` refuses a heredoc in a runnable file.
3. **A probe is a kept file.** `data/probes/` holds one document per measurement; nothing there is
   deleted. A measurement that is not in a receipt is not evidence.
4. **Refusals are named.** `device-not-enumerated`, `device-unauthorized`, `device-unknown-model`,
   `bootloader-not-in-fastboot`, `bootloader-locked`, `kernel-source-x86-only`,
   `kernel-source-arm64-only`, `shim-source-absent`, `ipsw-absent`, `app-tampered`,
   `app-not-mutated`, `app-base-stale`. A gate leg fails by name; a log line carries the code.
5. **The prose rule set is read, not copied.** `tools/gate.py` calls
   `F:\Documents\portal-shell\tools\ui_prose.py` against this project. Brand headers, live-lane
   bars, `the family surface`, and unshortened `blake3:` digests in drawn text are refused there.
6. **Nothing is claimed that was not measured.** The landing page is generated from receipts, and
   the gate fails when it drifts. A passed stage without an artifact is a gate refusal.
7. **The device is the owner's.** Anything that writes to the phone (unlock, flash, boot a foreign
   image) records its command in `ledger/ledger.jsonl` with the artifact it produced.

## Commands

```
python tools/device.py status        # adb answer, facts and the attached serial
python tools/device.py fastboot      # bootloader answer, unlocked state and partitions
python tools/port.py status          # the stage table, written to artifacts/receipts
python tools/port.py plan            # docs/NEXT-STEP.md, generated from that receipt
python tools/build_package.py        # sign the window from the settings package's delivery
python tools/serve_app.py            # HTTPS origin for the package and the receipt
python tools/landing.py              # regenerate site/index.html from receipts
python tools/gate.py                 # every leg, by name
```

## Current state

Read `artifacts/receipts/port-status.json`, or `site/index.html`, which is the same table for a
reader. The device and bootloader stages pass; the kernel has a real ARMv7 source base (the HD2
project's XNU fork) and no mako board file; the shim and the iOS 6 system image are absent.
