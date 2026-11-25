# mako-ios6

iOS 6 on the attached LG Nexus 4 (`mako`, 32-bit ARMv7), and the Popit window that shows the port
as it goes. The phone is the owner's; the bootloader is unlocked and measured, and no stage claims
more than its receipt shows.

## State

| Stage | State | Code |
|---|---|---|
| device | passed | — (serial `01acf2a84f107762`, `mako`, Android 9, msm8960) |
| bootloader | passed | — (`mako 8GB`, `MAKOZ30f`, `unlocked: yes`) |
| shim | refused | `shim-source-absent` |
| kernel | blocked | `kernel-not-built` (ARMv7 sources present; mako board file absent) |
| userspace | refused | `ipsw-absent` |
| boot | pending | `boot-not-attempted` |

`python tools/port.py status` rewrites `artifacts/receipts/port-status.json`; `site/index.html` is
generated from it by `python tools/landing.py`.

## The app

A window whose base is the settings app package's signed delivery. The mutations are `script`,
`links` and `body`; the mutation record is digested inside the payload; the payload is signed with
the settings publisher's key and served over TLS by `tools/serve_app.py` on
`https://127.0.0.1:5212`. Every file is digest-checked before it is sent.

```
python tools/build_package.py
python tools/serve_app.py --port 5212
python tools/gate.py
```

## Where the work is going

The kernel side has a real base: the HD2 project's ARMv7 XNU fork, which already carries board
support for the Qualcomm MSM8960 family. mako is APQ8064, so the next artifact is
`build/kernelcache.mako` built from a new board file, measured against the phone's own device tree.
The evidence for that plan, and the correction it makes to the earlier "no ARM source" reading, is
in `data/probes/2026-11-25-kernel-source-evidence.md`.

## Reading

- `AGENTS.md` — the project's rules.
- `docs/STARTUP-BASELINE.md` — the pipeline this project was started with, and the family projects
  each part came from.
- `data/probes/` — one file per measurement.
- `logs/authority/` — dated instructions and what was measured against them.
- `logs/dialogue/` — the spoken working sessions, transcribed.
- `ledger/ledger.jsonl` — every refused stage and every command that changed the phone.
