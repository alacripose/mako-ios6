# Project startup baseline

What this project was started with, where each part was copied from, and what a later project can
take from it. The order is the order this project was built in.

## 1. Repository shape

```
artifacts/receipts/   one JSON per measurement, written by the tool that measured it
data/probes/          one Markdown file per measurement, kept
logs/authority/       dated instructions and what was measured against them
ledger/ledger.jsonl   every command that changed the device, with the artifact it produced
tools/                the workbench, the gate, the packager and the record writer
app/                  the window's source: panel, script, stylesheet
packages/             signed app packages and the registry
site/index.html       the landing page, generated from receipts
```

Taken from `deadlock-model-forge` (`tools/record_row.py`, `ledger/`, `logs/authority/`) and
`popit-shell` (`artifacts/receipts/`, `data/probes/`, `docs/prose/`).

## 2. Records are written by a tool, not by a heredoc

`tools/record_row.py` is a copy of `deadlock-model-forge/tools/record_row.py`. It appends to
`ledger/ledger.jsonl`, to any `logs/authority/*.jsonl`, or as a dated section in an AGENTS log,
and refuses an empty field. The reason is in that file's own docstring: a heredoc that loses its
terminator writes nothing while looking like it ran.

## 3. The prose rule set is imported, never copied

`tools/gate.py` runs `F:\Documents\portal-shell\tools\ui_prose.py` against `app/`, `tools/` and
`site/`. The family checker owns the rules; a second ban list in this project would drift. The
checker's hard rules apply here: a drawn `POPIT`/`SPRINGBOARD` header, `N live lanes`,
`mic listening`, `the family surface`, and a `blake3:` digest longer than twelve hex characters.

`popit-shell/docs/family-development-policy.md` is the long form of that policy and was the
source for the wording in `AGENTS.md`.

## 4. An app is a mutated subscription to the settings package

The contract lives in `popit-shell/app_base.py`:

- `subscription(settings, name, spec, baseline)` reads the settings package's **signed delivery**
  (identity, digest, payload digest) and records, for each slot the app changes, the base's value,
  the app's value and why;
- the record is canonicalised and digested, and `check()` refuses `app-not-mutated`,
  `app-base-digest` and `app-base-stale`;
- `popit-shell/app_package.py` shows the shape of a window package: `kind`, `entry`, `title`,
  `pages`, `adds`, `regions`, `files`, and the rules a window is held to
  (`app-handrolled-window`, `app-not-derived-from-settings`, `app-chrome-handrolled`,
  `app-not-subscribed`, `app-dependency-undeclared`).

`tools/build_package.py` calls those functions rather than re-implementing them. Its mutations are
`script`, `links` and `body`: the copy runs the app's script, wears the app's stylesheet and
carries the app's body, and everything else — bar, frame, palette, motion, settings panel — is the
settings window's.

First attempt at this project edited the shell's own page to add the app. That was refused: a
window is delivered as a signed package over HTTPS, not injected into another project's files.
The shell was restored to its baseline; the package in `packages/` is the delivery.

## 5. Signing and delivery

- The publisher key is the settings package's key (`popit-shell/runlogs/toast/settings/settings.key`),
  so one publisher signs the base and the app.
- The record is signed with `envelope.sign_payload` (Ed25519 over canonical JSON) and verified
  with `envelope.verify_payload`; `tools/gate.py` re-verifies it on every run.
- `tools/serve_app.py` serves the window over TLS on 127.0.0.1:5212, with a self-signed
  certificate in `certs/`, and checks every file against the digest the payload signs before
  sending it (`app-tampered`, `app-file-undeclared`, `app-file-absent`).

## 6. The device

`popit-shell/toast.py`'s window origin rule (TLS or nothing, `window-not-secure`) is the model for
`tools/device.py`: a device that adb does not name is `device-not-enumerated`, a phone that has not
accepted the host key is `device-unauthorized`, a different codename is `device-unknown-model`, a
bootloader that is not answering fastboot is `bootloader-not-in-fastboot`, and one that is locked is
`bootloader-locked`. The tool writes `artifacts/receipts/device-status.json` and
`fastboot-status.json`; nothing downstream reads the device directly.

## 7. The Debian box

`mc3-client13/tools/bridge.py` is the bridge: `python tools/bridge.py run -- "command"` runs on
the box and writes `artifacts/receipts/bridge-run.json`. It was used here to read the box's own
audio devices (`aplay -l`: HDMI outputs on `card 0`) and to confirm the box is reachable while the
phone work happens on this machine.

## 8. The stage table

`tools/port.py` is this project's own; the family had no device-port template. A stage is a tuple
of (key, title, reader), and each reader returns `passed`, `blocked`, `refused` or `pending` with
`code`, `detail` and `evidence`. `status` writes `artifacts/receipts/port-status.json`,
`plan` writes `docs/NEXT-STEP.md`, and `status --record` appends one ledger row per refusal.

The stages are the boot chain the working iOS-on-Android projects use: device, bootloader, loader
shim, kernel, user space, boot. The evidence for that chain is in
`data/probes/2026-11-25-kernel-source-evidence.md`.

## 9. The landing page and the gate

`tools/landing.py` renders `site/index.html` from the receipts; `tools/gate.py` fails when the page
drifts from them (`the-landing-page-matches-the-receipts`). The same pattern is in
`popit-shell/tools/app_store.py` (a store built from the signed registry) and
`popit-shell/tools/landing.py`.

Gate legs here: device receipt, fastboot receipt, every stage names its proof or its refusal, a
passed stage has an artifact, the package is signed, the package subscribes to the settings
package, every signed file is the file on disk, the signature verifies, the prose checker runs,
no refused construction is drawn, no heredoc in a tool, and the landing page matches.

## 10. What a later project copies

1. `tools/record_row.py` and the three record directories.
2. The prose checker invocation from `tools/gate.py` (`--root`, `--tree`).
3. `tools/build_package.py`'s use of `app_base.subscription` and `envelope.sign_payload`.
4. The digest check in `tools/serve_app.py` before a file is sent.
5. The stage table in `tools/port.py`, with its `passed`/`blocked`/`refused`/`pending` reader
   contract.
6. `tools/landing.py` plus the `--check` leg in the gate.
