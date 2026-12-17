"""Build the mako app package: the settings window, mutated into the port workbench.

The package is not a page beside the shell. It is a subscription to the settings app package's
signed delivery — its identity, digest and payload digest — with a declared list of mutations:
the copy runs the app's script, wears the app's stylesheet and carries the app's body. The
mutation record is canonicalised and digested inside the payload, so the signature covers the
base it came from (`app_base.subscription`).

Build:

    python tools/build_package.py

Writes `app/build/` (the window's files) and `packages/app-mako@<rev>/` (payload.bin,
manifest.json, identity.txt, signature.json), then verifies its own signature against the
settings package's public key.
"""
from __future__ import annotations

import json
import pathlib
import re
import shutil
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


SHELL = _family_path(r"F:\Documents\popit-shell")
sys.path.insert(0, str(SHELL))

import app_base  # noqa: E402
import app_package  # noqa: E402
import dialin  # noqa: E402
import envelope  # noqa: E402
import settings_package  # noqa: E402

UI = SHELL / "ui"
BUILD = ROOT / "app" / "build"
PACKAGES = ROOT / "packages"
STATE = PACKAGES / "apps.json"
SETTINGS_ROOT = SHELL / "runlogs" / "toast" / "settings"
NAME = "mako"

# The settings window is the base: these are its own slots, read from the shell's registry so a
# mutation names the value the base holds rather than a value this tool guessed.
BASELINE = dict(app_package.APPS["settings"])

# What the app mutates. Each slot is a value of this window's, and `app_base` records the base's
# value beside it in the signed document.
SPEC = {
    "kind": "window",
    "entry": "toast.html",
    "title": "Port",
    "summary": "the mako port workbench: stages, refusals and the device line",
    "pages": ["stages"],
    "adds": ["port stages", "device measurement", "refusals"],
    "regions": ["bar", "status", "body", "foot"],
    "script": "mako-window.js",
    "links": ["mako.css"],
    "body": "mako.html",
    "files": ("toast.html", "mako-window.js", "mako-panel.js", "mako.css", "toast.css",
              "settings.css", "package.js", "contour-theme.css", "contour.js", "popit-sw.js",
              "ui-audit.js", "controls.css", "family-audio.js" , "chrome.js"),
}

BASE_FILES = ("toast.html", "toast.css", "settings.css", "package.js", "contour-theme.css",
              "contour.js", "popit-sw.js", "ui-audit.js", "controls.css", "family-audio.js" , "chrome.js")


class Refused(Exception):
    def __init__(self, code: str, detail: str) -> None:
        super().__init__(f"{code}: {detail}")
        self.code = code
        self.detail = detail


def settings() -> settings_package.SettingsPackage:
    return settings_package.SettingsPackage(SETTINGS_ROOT,
                                           trust_path=SHELL / "runlogs" / "toast" / "envelope-trust.json")


def window_script() -> str:
    """The settings window's script, with this window's mode added.

    The base's script is copied, not re-authored: the desk, the bar, the settings panel and the
    paint authority stay exactly the settings window's. The only added text is the mode that
    shows the workbench panel and the press that measures it.
    """
    text = (UI / "toast.js").read_text(encoding="utf-8")
    anchor = '  if (new URLSearchParams(location.search).get("window") === "settings") {'
    if anchor not in text:
        raise Refused("app-base-changed", "the settings window no longer parses its own window mode")
    addition = """  // This window is the settings window in the workbench's mode: the panel is its body, and
  // the bar, frame, palette and motion are the base's.
  if (new URLSearchParams(location.search).get("window") === "mako") {
    document.body.dataset.windowMode = "mako";
    document.querySelector("#mako-close")?.addEventListener("click", () => closePackageWindow());
    window.__popitMako?.boot();
  }
"""
    text = text.replace(anchor, addition + anchor, 1)
    probe_anchor = "  window.popitProbe = {"
    if probe_anchor not in text:
        raise Refused("app-base-changed", "the settings window carries no probe object")
    text = text.replace(probe_anchor,
                        """  window.popitProbe = {
    mako() {
      return window.__popitMako?.state() || JSON.stringify({ window: "", stages: 0 });
    },\n""", 1)
    message_anchor = '    if (data.app === "prose") {'
    if message_anchor not in text:
        raise Refused("app-base-changed", "the settings window no longer routes app messages")
    text = text.replace(message_anchor, """    if (data.app === "mako") {
      returnSurface = activeSurface;
      window.__popitReturnSurface = activeSurface;
      document.body.dataset.windowMode = "mako";
      window.__popitMako?.boot();
    }
""" + message_anchor, 1)
    return text


def page() -> str:
    """The settings window's page with this window's body, script and stylesheet."""
    text = (UI / "toast.html").read_text(encoding="utf-8")
    if '<script type="module" src="/toast.js"></script>' not in text:
        raise Refused("app-base-changed", "the settings window no longer loads its own script")
    text = text.replace('<script type="module" src="/toast.js"></script>',
                        '<script type="module" src="/mako-panel.js"></script>\n'
                        '<script type="module" src="/mako-window.js"></script>', 1)
    head = '<link rel="stylesheet" href="/contour-theme.css" />'
    if head not in text:
        raise Refused("app-base-changed", "the settings window no longer loads the contour sheet")
    text = text.replace(head, head + '\n<link rel="stylesheet" href="/mako.css" />', 1)
    nav = '  <nav class="tabs"'
    if nav not in text:
        raise Refused("app-base-changed", "the settings window carries no status strip")
    panel = (ROOT / "app" / "panel.html").read_text(encoding="utf-8")
    return text.replace(nav, panel + nav, 1)


def write_build() -> list[pathlib.Path]:
    BUILD.mkdir(parents=True, exist_ok=True)
    for stale in BUILD.iterdir():
        if stale.is_file():
            stale.unlink()
    for name in BASE_FILES:
        if name == "toast.html":
            (BUILD / name).write_text(page(), encoding="utf-8")
            continue
        shutil.copyfile(UI / name, BUILD / name)
    (BUILD / "mako-window.js").write_text(window_script(), encoding="utf-8")
    for name in ("mako-panel.js", "mako.css", "panel.html"):
        source = ROOT / "app" / name
        if not source.is_file():
            raise Refused("app-file-absent", str(source))
        if name != "panel.html":
            shutil.copyfile(source, BUILD / name)
    return sorted(BUILD.iterdir())


def files_record(files: list[pathlib.Path]) -> list[dict]:
    rows = []
    for path in files:
        data = path.read_bytes()
        rows.append({"name": path.name, "bytes": len(data),
                     "digest": "blake3:" + blake3(data).hexdigest()})
    return rows


def build() -> dict:
    package = settings()
    files = write_build()
    signed = {path.name for path in files}
    missing = [name for name in SPEC["files"] if name not in signed]
    if missing:
        raise Refused("app-file-absent", ", ".join(missing))
    # A dependency the page loads but the package does not sign would run outside the identity.
    for name in ("toast.html", "mako-window.js", "mako-panel.js"):
        text = (BUILD / name).read_text(encoding="utf-8")
        for match in app_package.AppPackages.DEPENDENCY_RE.finditer(text):
            dependency = match.group(1).lstrip("/")
            if dependency not in SPEC["files"]:
                raise Refused("app-dependency-undeclared", f"{name} loads /{dependency}")
    try:
        base = app_base.subscription(package, NAME, SPEC, BASELINE)
        app_base.check(base, NAME, package)
    except (app_base.Refused, settings_package.Refused) as error:
        raise Refused(getattr(error, "code", "app-base"), str(error)) from error
    authored = {key: SPEC[key] for key in ("kind", "entry", "title", "summary", "pages", "adds",
                                           "regions")}
    authored["hosts"] = []
    payload = dialin.canonical_json({
        "schema": app_package.APP_SCHEMA,
        "app": NAME,
        "authored": authored,
        "base": base,
        "mutations": [{"slot": key, "to": SPEC[key]} for key in ("script", "links", "body")],
        "files": files_record(files),
    })
    state = json.loads(STATE.read_text(encoding="utf-8")) if STATE.is_file() else {"apps": {}}
    revision = int((state.get("apps", {}).get(NAME) or {}).get("revision") or 0) + 1
    manifest = {
        "name": f"app-{NAME}",
        "revision": revision,
        "schemas": sorted([dialin.PACKAGE_SCHEMA, app_package.APP_SCHEMA, app_package.SCHEMA]),
        "dependencies": [],
        "entry_points": ["surface"],
        "lengths": {"payload": len(payload)},
    }
    digest = dialin.package_digest(manifest, payload)
    identity = f"app-{NAME}@{revision}+{digest}"
    target = PACKAGES / f"app-{NAME}@{revision}"
    target.mkdir(parents=True, exist_ok=True)
    (target / "payload.bin").write_bytes(payload)
    (target / "manifest.json").write_bytes(dialin.canonical_json(dialin._kept(manifest)))
    (target / "identity.txt").write_text(identity + "\n", encoding="utf-8")
    record = {
        "schema": app_package.SCHEMA,
        "app": NAME,
        "app_standard": app_package.APP_SCHEMA,
        "identity": identity,
        "digest": digest,
        "payload_digest": "blake3:" + blake3(payload).hexdigest(),
        "revision": revision,
        "published_at": app_package.iso(),
        "ui_audit": "pending",
        "driver": "cua-chat",
        "public_key": package.package_public_key() if hasattr(package, "package_public_key")
                      else package.public_key,
        "signature_algorithm": envelope.SIGNATURE_ALGORITHM,
    }
    record["signature"] = envelope.sign_payload(record, package.key)
    (target / "signature.json").write_text(
        json.dumps(record, indent=2, sort_keys=True, ensure_ascii=False) + "\n", encoding="utf-8")
    state.setdefault("apps", {})[NAME] = {
        "package": str(target), "identity": identity, "digest": digest,
        "payload_digest": record["payload_digest"], "revision": revision,
        "published_at": record["published_at"], "ui_audit": "pending",
    }
    state["schema"] = "mako.app-packages/1"
    STATE.write_text(json.dumps(state, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    return {"identity": identity, "files": len(files), "package": str(target),
            "verified": envelope.verify_payload(
                {key: value for key, value in record.items() if key != "signature"},
                record["signature"], record["public_key"])}


def main() -> int:
    try:
        result = build()
    except (Refused, app_base.Refused) as error:
        print(json.dumps({"ok": False, "refused": getattr(error, "code", "app-base"),
                          "detail": str(error)}, indent=2))
        return 2
    print(json.dumps({"ok": True, **result}, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
