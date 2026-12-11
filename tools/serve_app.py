"""Serve the mako package over HTTPS: the window, its files and the workbench receipt.

The package is delivered the way the family delivers one: the window's own origin, TLS, and every
file checked against the digest the payload signs before it is sent. A file that no longer matches
is refused `app-tampered` instead of being served under the package's identity.

    python tools/serve_app.py --port 5212
    curl --cacert certs/app.crt https://127.0.0.1:5212/api/mako/package.json
"""
from __future__ import annotations

import argparse
import http.server
import json
import pathlib
import ssl
import subprocess
import sys
import threading
import time
import urllib.parse

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from blake3_pure import blake3  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[1]
BUILD = ROOT / "app" / "build"
PACKAGES = ROOT / "packages"
CERT = ROOT / "certs" / "app.crt"
KEY = ROOT / "certs" / "app.key"
TOOLS = ROOT / "tools"

KINDS = {".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
         ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8",
         ".png": "image/png", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json"}


class Refused(Exception):
    def __init__(self, code: str, detail: str = "") -> None:
        super().__init__(f"{code}: {detail}")
        self.code = code
        self.detail = detail


def latest() -> dict:
    state = json.loads((PACKAGES / "apps.json").read_text(encoding="utf-8"))
    row = (state.get("apps") or {}).get("mako")
    if not row:
        raise Refused("app-unsigned", "packages/apps.json names no mako package")
    package = pathlib.Path(row["package"])
    record = json.loads((package / "signature.json").read_text(encoding="utf-8"))
    payload = json.loads((package / "payload.bin").read_text(encoding="utf-8"))
    return {"identity": row["identity"], "package": package, "record": record, "payload": payload}


def signed_digests() -> dict:
    payload = latest()["payload"]
    return {row["name"]: row["digest"] for row in payload.get("files") or []}


def read_file(name: str) -> bytes:
    """The file's bytes, only when they are the bytes the payload signs."""
    digests = signed_digests()
    if name not in digests:
        raise Refused("app-file-undeclared", name)
    target = BUILD / name
    if not target.is_file():
        raise Refused("app-file-absent", name)
    data = target.read_bytes()
    if "blake3:" + blake3(data).hexdigest() != digests[name]:
        raise Refused("app-tampered", name)
    return data


def run_tool(script: str, timeout: float = 180.0) -> dict:
    tool = TOOLS / script
    try:
        done = subprocess.run([sys.executable, str(tool), "status"], cwd=str(ROOT),
                              capture_output=True, text=True, timeout=timeout, errors="replace",
                              creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
    except subprocess.TimeoutExpired:
        return {"ok": False, "refused": "mako-tool-timeout", "detail": script}
    return {"ok": done.returncode in (0, 3), "code": done.returncode,
            "tail": (done.stdout or done.stderr or "")[-400:]}


def receipt(name: str) -> dict:
    try:
        return json.loads((ROOT / "artifacts" / "receipts" / name).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


def status() -> dict:
    port = receipt("port-status.json")
    device = receipt("device-status.json")
    package = latest()
    return {"schema": "mako.workbench/1", "at": port.get("at", ""),
            "workbench": str(ROOT), "stages": port.get("stages", []),
            "next": port.get("next", ""), "device_status": device,
            "package": {"identity": package["identity"],
                        "revision": package["record"].get("revision"),
                        "files": len(package["payload"].get("files") or [])}}


def ensure_cert() -> None:
    if CERT.is_file() and KEY.is_file():
        return
    CERT.parent.mkdir(parents=True, exist_ok=True)
    done = subprocess.run(["openssl", "req", "-x509", "-newkey", "rsa:2048", "-nodes",
                           "-keyout", str(KEY), "-out", str(CERT), "-days", "825",
                           "-subj", "/CN=mako-workbench",
                           "-addext", "subjectAltName=IP:127.0.0.1,DNS:localhost"],
                          capture_output=True, text=True, errors="replace")
    if done.returncode != 0:
        raise Refused("app-cert-absent", (done.stderr or "").strip()[:200])


class Handler(http.server.BaseHTTPRequestHandler):
    server_version = "mako-workbench/1"

    def log_message(self, fmt, *args):
        pass

    def body(self, data: bytes, kind: str = "application/json; charset=utf-8", code: int = 200):
        self.send_response(code)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(data)

    def json(self, payload: dict, code: int = 200):
        self.body(json.dumps(payload, indent=1).encode("utf-8"), code=code)

    def do_GET(self) -> None:  # noqa: N802
        path = urllib.parse.urlsplit(self.path).path
        try:
            if path in ("/", "/mako"):
                self.send_response(302)
                self.send_header("Location", "/toast.html?window=mako")
                self.send_header("Content-Length", "0")
                self.end_headers()
                return
            if path == "/api/mako/status.json":
                return self.json(status())
            if path == "/api/mako/package.json":
                package = latest()
                return self.json({"identity": package["identity"],
                                  "record": package["record"],
                                  "payload": package["payload"]})
            name = path.lstrip("/")
            if name in signed_digests():
                suffix = pathlib.Path(name).suffix.lower()
                return self.body(read_file(name), KINDS.get(suffix, "application/octet-stream"))
            return self.json({"ok": False, "refused": "app-route-absent", "detail": path[:60]}, 404)
        except Refused as error:
            return self.json({"ok": False, "refused": error.as_dict()}, 409)

    def do_POST(self) -> None:  # noqa: N802
        path = urllib.parse.urlsplit(self.path).path
        if path != "/api/mako/measure":
            return self.json({"ok": False, "refused": "app-route-absent"}, 404)
        device = run_tool("device.py")
        port = run_tool("port.py")
        report = status()
        report["measure"] = {"device": device, "port": port}
        return self.json(report)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="serve_app", description=__doc__.splitlines()[0])
    parser.add_argument("--port", type=int, default=5212)
    parser.add_argument("--bind", default="127.0.0.1")
    args = parser.parse_args(argv)
    try:
        ensure_cert()
        latest()
    except Refused as error:
        print(json.dumps({"ok": False, "refused": error.as_dict()}, indent=1))
        return 2
    server = http.server.ThreadingHTTPServer((args.bind, args.port), Handler)
    context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    context.load_cert_chain(str(CERT), str(KEY))
    server.socket = context.wrap_socket(server.socket, server_side=True)
    print(f"mako workbench https://{args.bind}:{args.port}/toast.html?window=mako", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    return 0


if __name__ == "__main__":
    sys.exit(main())
