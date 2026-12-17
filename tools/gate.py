"""The project's gate: the receipts, the package and the prose, checked by name.

    python tools/gate.py

Each leg either passes or reports a refusal code. The gate does not run the phone: it reads the
receipts the tools wrote, so a green gate means the evidence is present and consistent, not that a
device answered during this run.
"""
from __future__ import annotations

import ast
import json
import pathlib
import re
import subprocess
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from blake3_pure import blake3  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[1]
def _family_path(text: str) -> pathlib.Path:
    path = pathlib.Path(text)
    if path.exists():
        return path
    if len(text) > 2 and text[1] == ":" and text[2] in "/\\":
        mounted = pathlib.Path("/mnt") / text[0].lower() / text[3:].replace("\\", "/")
        if mounted.exists():
            return mounted
    return path


PROSE = _family_path(r"F:\Documents\portal-shell\tools\ui_prose.py")
BUILD = ROOT / "app" / "build"
PACKAGES = ROOT / "packages"
CHECKS: list[tuple[str, str, bool, str]] = []


def check(name: str, subject: str, ok: bool, detail: str = "") -> None:
    CHECKS.append((name, subject, bool(ok), detail))


def read(path: pathlib.Path) -> dict:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


def leg_receipts() -> None:
    device = read(ROOT / "artifacts" / "receipts" / "device-status.json")
    check("a-device-receipt-names-the-phone-or-a-refusal",
          "the device receipt says what adb answered",
          bool(device.get("device") or device.get("refusal")),
          "artifacts/receipts/device-status.json")
    fastboot = read(ROOT / "artifacts" / "receipts" / "fastboot-status.json")
    check("a-fastboot-receipt-carries-the-bootloader-answer",
          "unlocked is read from the bootloader, not assumed",
          bool(fastboot.get("devices")) and "unlocked" in (fastboot.get("vars") or {}),
          "artifacts/receipts/fastboot-status.json")
    port = read(ROOT / "artifacts" / "receipts" / "port-status.json")
    stages = port.get("stages") or []
    check("every-stage-names-its-proof-or-its-refusal",
          "no stage is a mood: each one carries evidence or a code",
          bool(stages) and all(row.get("evidence") or row.get("code") for row in stages),
          "artifacts/receipts/port-status.json")
    passed = [row for row in stages if row.get("state") == "passed"]
    missing = [row["stage"] for row in passed if not row.get("evidence")]
    check("a-passed-stage-has-an-artifact", "a pass without a file is a claim", not missing,
          ", ".join(missing))


def leg_package() -> None:
    state = read(PACKAGES / "apps.json")
    row = (state.get("apps") or {}).get("mako") or {}
    if not row:
        check("the-package-is-signed", "packages/apps.json names a mako package", False, "absent")
        return
    package = pathlib.Path(row["package"])
    record = read(package / "signature.json")
    payload = read(package / "payload.bin")
    check("the-package-is-signed", "an identity and a signature exist beside the payload",
          bool(record.get("signature")) and record.get("identity") == row.get("identity"),
          str(package))
    # The subscription document is nested: `base` is the mutation record, and its own `base`
    # names the settings package it came from.
    subscription = payload.get("base") or {}
    origin = subscription.get("base") or {}
    check("the-package-subscribes-to-the-settings-package",
          "the payload carries the base's identity and a mutation record",
          origin.get("package") == "popit-settings" and bool(subscription.get("mutations")),
          f"base={origin.get('package') or 'none'} mutations={len(subscription.get('mutations') or [])}")
    signed = {item["name"]: item["digest"] for item in payload.get("files") or []}
    mismatched = []
    for name, digest in signed.items():
        target = BUILD / name
        if not target.is_file():
            mismatched.append(f"{name}:absent")
        elif "blake3:" + blake3(target.read_bytes()).hexdigest() != digest:
            mismatched.append(f"{name}:changed")
    check("every-signed-file-is-the-file-on-disk",
          "a package signs the bytes it serves", not mismatched,
          ", ".join(mismatched[:6]))
    check("the-package-signature-verifies",
          "the publisher's key verifies the record",
          verify(record), "envelope.verify_payload")


def verify(record: dict) -> bool:
    if not record.get("signature"):
        return False
    shell = _family_path(r"F:\Documents\popit-shell")
    sys.path.insert(0, str(shell))
    try:
        import envelope  # noqa: PLC0415
    except Exception:  # noqa: BLE001
        return False
    body = {key: value for key, value in record.items() if key != "signature"}
    return envelope.verify_payload(body, record["signature"], record.get("public_key") or "")


def leg_prose() -> None:
    if not PROSE.is_file():
        check("the-prose-rule-set-is-read", "portal-shell's checker", False, str(PROSE))
        return
    done = subprocess.run([sys.executable, str(PROSE), "--root", str(ROOT), "--tree", "app",
                           "--tree", "tools", "--tree", "site"],
                          capture_output=True, text=True, errors="replace", timeout=300)
    refusals = [line for line in done.stdout.splitlines() if line.startswith("prose-refused:")]
    check("the-prose-checker-runs", "the family checker reads this project",
          "drawn string" in done.stdout, done.stdout.strip().splitlines()[-1][:80]
          if done.stdout.strip() else done.stderr[-80:])
    check("no-refused-construction-is-drawn", "brand headers, lane bars and family-surface footers",
          not refusals, "; ".join(refusal[:80] for refusal in refusals[:4]))


def leg_heredoc() -> None:
    """A heredoc in code is refused; a heredoc quoted in a docstring is documentation."""
    pattern = re.compile(r"<<-?\s*['\"]?[A-Z]")
    hits = []
    for path in (ROOT / "tools").glob("*.py"):
        text = path.read_text(encoding="utf-8", errors="replace")
        body = text
        try:
            module = ast.parse(text)
        except SyntaxError:
            module = None
        if module and module.body and isinstance(module.body[0], ast.Expr) \
                and isinstance(getattr(module.body[0], "value", None), ast.Constant) \
                and isinstance(module.body[0].value.value, str):
            # Drop the module docstring by its line span: the docstring quotes the refused form
            # as an example, and normalised text is not a substring of the source.
            node = module.body[0]
            lines = text.splitlines()
            del lines[node.lineno - 1:node.end_lineno]
            body = "\n".join(lines)
        if pattern.search(body):
            hits.append(str(path.relative_to(ROOT)))
    check("no-heredoc-in-a-tool", "the family refuses heredocs in runnable files", not hits,
          ", ".join(hits[:4]))


def leg_landing() -> None:
    done = subprocess.run([sys.executable, str(ROOT / "tools" / "landing.py"), "--check"],
                          capture_output=True, text=True, errors="replace", timeout=120)
    check("the-landing-page-matches-the-receipts", "site/index.html is generated from evidence",
          done.returncode == 0, (done.stdout or done.stderr).strip()[:100])


def main() -> int:
    leg_receipts()
    leg_package()
    leg_prose()
    leg_heredoc()
    leg_landing()
    failures = [row for row in CHECKS if not row[2]]
    for name, subject, ok, detail in CHECKS:
        print(f"[{'ok' if ok else 'FAIL'}] {name}: {subject}" + (f" · {detail}" if not ok else ""))
    print(f"\n{len(CHECKS)} checks, {len(failures)} refusals")
    return 0 if not failures else 1


if __name__ == "__main__":
    sys.exit(main())
