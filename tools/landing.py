"""Write the project's landing page from the receipts the tools produced.

The page is generated so it cannot drift from the evidence: stage rows come from
`artifacts/receipts/port-status.json`, the device line from `device-status.json`, and the package
identity from `packages/apps.json`.

    python tools/landing.py            # writes site/index.html
    python tools/landing.py --check    # exit 1 when the file on disk is stale
"""
from __future__ import annotations

import argparse
import html
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
SITE = ROOT / "site" / "index.html"


def read(path: pathlib.Path) -> dict:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


def esc(value: object) -> str:
    return html.escape(str(value if value is not None else ""))


def stage_rows(report: dict) -> str:
    rows = []
    for row in report.get("stages") or []:
        state = esc(row.get("state"))
        rows.append(
            "<tr data-state=\"" + state + "\">"
            f"<td class=\"stage\">{esc(row.get('stage'))}</td>"
            f"<td><span class=\"chip\">{state}</span></td>"
            f"<td class=\"code\">{esc(row.get('code') or '')}</td>"
            f"<td>{esc(row.get('detail') or '')}</td>"
            "</tr>")
    return "\n".join(rows) or "<tr><td colspan=\"4\">no receipt</td></tr>"


def render() -> str:
    port = read(ROOT / "artifacts" / "receipts" / "port-status.json")
    device = read(ROOT / "artifacts" / "receipts" / "device-status.json")
    packages = read(ROOT / "packages" / "apps.json")
    mako = (packages.get("apps") or {}).get("mako") or {}
    facts = device.get("facts") or {}
    attached = device.get("device")
    device_line = (f"{attached['serial']} · codename {attached['codename']} · "
                   f"Android {facts.get('ro.build.version.release', '?')} · "
                   f"{facts.get('ro.board.platform', '')}" if attached
                   else (device.get("refusal") or {}).get("detail", "no device receipt"))
    stages = port.get("stages") or []
    passed = sum(1 for row in stages if row.get("state") == "passed")
    # A drawn identity is shortened to the app, its revision and eight hex characters; the full
    # digest stays in packages/apps.json, which the page links rather than prints.
    full = str(mako.get("identity") or "")
    short = re.sub(r"\+blake3:([0-9a-f]{8})[0-9a-f]+", r"+blake3:\1", full)
    identity = short or "no package"
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>mako-ios6 — iOS 6 on a Nexus 4</title>
<style>
  :root {{ color-scheme: dark; --ground:#0c0e11; --raised:#14171c; --ink:#e7e2d8;
          --muted:#9b958a; --brass:#f0c454; --ok:#6fbf73; --danger:#e07a5f; }}
  * {{ box-sizing: border-box; }}
  body {{ margin:0; background:var(--ground); color:var(--ink);
          font: 15px/1.55 "Archivo", "Segoe UI", system-ui, sans-serif; }}
  main {{ max-width: 960px; margin: 0 auto; padding: 40px 20px 80px; }}
  h1 {{ font-size: 28px; letter-spacing: .01em; margin: 0 0 6px; }}
  h2 {{ font-size: 16px; letter-spacing: .12em; text-transform: uppercase;
        color: var(--brass); margin: 36px 0 10px; }}
  p {{ color: var(--ink); }}
  .muted {{ color: var(--muted); }}
  .facts {{ display:grid; grid-template-columns: repeat(auto-fit,minmax(200px,1fr)); gap:10px;
            margin:18px 0 0; }}
  .fact {{ background:var(--raised); border:1px solid #1f242b; padding:10px 12px; }}
  .fact b {{ display:block; font-size:11px; letter-spacing:.1em; text-transform:uppercase;
             color:var(--muted); font-weight:600; }}
  .fact span {{ font-family: ui-monospace, "IBM Plex Mono", monospace; font-size:13px; }}
  table {{ width:100%; border-collapse: collapse; margin-top: 8px; }}
  th {{ text-align:left; font-size:11px; letter-spacing:.1em; text-transform:uppercase;
        color:var(--muted); border-bottom:1px solid #232830; padding:6px 8px; }}
  td {{ padding:7px 8px; border-bottom:1px solid #171b21; vertical-align: top; font-size:13px; }}
  td.stage {{ font-family: ui-monospace, monospace; }}
  td.code {{ font-family: ui-monospace, monospace; color:var(--brass); }}
  .chip {{ font-size:10px; letter-spacing:.1em; text-transform:uppercase; padding:2px 6px;
           border:1px solid currentColor; }}
  tr[data-state="passed"] .chip {{ color:var(--ok); }}
  tr[data-state="refused"] .chip {{ color:var(--danger); }}
  tr[data-state="blocked"] .chip {{ color:var(--brass); }}
  tr[data-state="pending"] .chip {{ color:var(--muted); }}
  code {{ font-family: ui-monospace, "IBM Plex Mono", monospace; font-size:12.5px; }}
  ul {{ padding-left: 20px; }}
</style>
</head>
<body>
<main>
  <h1>mako-ios6</h1>
  <p class="muted">The port workbench for iOS 6 on the LG Nexus 4 (mako), and the Popit window that
  reads it.</p>

  <div class="facts">
    <div class="fact"><b>device</b><span>{esc(device_line)}</span></div>
    <div class="fact"><b>stages passed</b><span>{passed} of {len(stages)}</span></div>
    <div class="fact"><b>next stage</b><span>{esc(port.get('next') or '—')}</span></div>
    <div class="fact"><b>package</b><span>{esc(identity)}</span></div>
  </div>

  <h2>Stages</h2>
  <table>
    <thead><tr><th>stage</th><th>state</th><th>code</th><th>what proves it</th></tr></thead>
    <tbody>
{stage_rows(port)}
    </tbody>
  </table>

  <h2>How the app is built</h2>
  <p>The window is a subscription to the settings app package: its signed delivery is the base,
  and the app declares the slots it mutates (script, stylesheet, body). The mutation record is
  digested inside the payload, the payload is signed with the settings publisher's key, and the
  package is served over HTTPS from this project's own origin. Every file is checked against the
  digest the payload signs before it is sent.</p>
  <p><code>python tools/build_package.py</code> · <code>python tools/serve_app.py</code> ·
  <code>https://127.0.0.1:5212/toast.html?window=mako</code></p>

  <h2>Where the port stands</h2>
  <p>The phone answers adb as <code>mako</code> and the bootloader is unlocked. The APQ8064
  board carries verified RAM, GIC, timer, UART and SDCC values, plus the real 768x1280 mipi_lgit
  panel timings (hbp 180, hfp 8, hpw 4, vbp 22, vfp 8, vpw 2, 453770000 Hz, 60 Hz, 24 bpp,
  4 lanes, MDP_REV_44) and the Synaptics touch bus and IRQ (GSBI3 I2C at 0x16280000, GIC_SPI 151,
  slave 0x20, GPIO 8/9/6/33, IRQ 294) from the mako family kernel sources. The iPhone4,1 iOS 6.1.3
  restore image BuildManifest has been read; it is a 32-bit ARMv7 Apple A5 product, not a mako
  kernel. Debian at 192.168.0.15 now has clang-19 and lld-19: clang-19 compiles armv7-apple-darwin
  Mach-O, but ld64.lld rejects <code>-arch armv7</code>; Apple cctools ld64 from cctools-port
  supplies the 32-bit ARMv7 Mach-O linker. The source-only xnu-hd2 tree still lacks its generated
  XNU headers.</p>
  <p class="muted">The phone was rebooted to fastboot and back to Android as a recovery check;
  nothing here claims an iOS boot. The stage table says which artifact is missing for the next one.</p>

  <h2>Evidence</h2>
  <ul>
    <li><code>artifacts/receipts/device-status.json</code>, <code>fastboot-status.json</code>,
      <code>port-status.json</code>, <code>kernel-build.json</code>, <code>ipsw-status.json</code></li>
    <li><code>data/probes/</code> — one file per measurement</li>
    <li><code>logs/authority/</code> — dated instructions and what was measured against them</li>
    <li><code>ledger/ledger.jsonl</code> — every refused stage, with its artifact</li>
  </ul>
</main>
</body>
</html>
"""


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="landing", description=__doc__.splitlines()[0])
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args(argv)
    text = render()
    if args.check:
        current = SITE.read_text(encoding="utf-8") if SITE.is_file() else ""
        if current != text:
            print("landing-stale: site/index.html does not match the receipts")
            return 1
        print("landing current")
        return 0
    SITE.parent.mkdir(parents=True, exist_ok=True)
    SITE.write_text(text, encoding="utf-8")
    print(f"wrote {SITE.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
