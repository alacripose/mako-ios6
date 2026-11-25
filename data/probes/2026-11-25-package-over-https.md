# The app package — a mutated settings subscription, signed and served over HTTPS

Date: 2026-11-25. Package: `app-mako@1+blake3:92ef806cb99da8517f3d26fb11784b8df796d64525ebfb50abe9934687720db6`.

## What the package is

A window built from the settings app package's signed delivery:

- `tools/build_package.py` calls `app_base.subscription(settings, "mako", SPEC, BASELINE)` where
  `BASELINE` is `popit-shell`'s own `APPS["settings"]` entry, not a value this tool wrote down;
- the mutations are `script` (`mako-window.js`), `links` (`mako.css`) and `body` (`mako.html`);
- `app_base.check()` recomputes the mutation digest and compares the base identity with the
  settings package's current delivery;
- the payload carries `authored`, the subscription document and a digest per signed file;
- the record is signed with `envelope.sign_payload` using the settings publisher's key and verified
  with `verify_payload` during the build (`verified: true`).

## The window's files

`toast.html` and `toast.js` are copies of the settings window's own page and script, taken at build
time, with three additions and nothing else:

| File | Change from the base |
|---|---|
| `toast.html` | loads `/mako-panel.js` and `/mako-window.js` instead of `/toast.js`; adds `/mako.css`; inserts the panel section before the status strip |
| `mako-window.js` | the base's `toast.js` plus one window mode (`?window=mako`), one probe (`mako`), and one message route (`data.app === "mako"`) |
| `mako-panel.js` | the panel: reads `/api/mako/status.json`, draws stage rows, posts `/api/mako/measure` |
| `mako.css` | the panel's grid, using the settings package's tokens; no palette of its own |
| `panel.html` | the body markup the page inserts |

The first attempt at this app edited `popit-shell/ui/toast.html`, `toast.js`, `toast.py` and
`app_package.py` directly and served it from the shell's own origin over plain HTTP. That was
refused: it is an injection, not a subscription, and the probes were lowering the shell's origin
security. Those edits were reverted from the shell (`ui/mako-panel.js` and `ui/mako.css` deleted,
the APPS entry and routes removed) before this package was built.

## Measured over TLS

```
curl -sk https://127.0.0.1:5212/api/mako/package.json
  app-mako@1+blake3:92ef806c… 11 files
curl -sk -o /dev/null -w '%{http_code}' "https://127.0.0.1:5212/toast.html?window=mako"
  200
curl -sk https://127.0.0.1:5212/api/mako/status.json
  mako.workbench/1, stages from artifacts/receipts/port-status.json
```

`serve_app.py` compares each file it sends with the digest in the payload; a changed byte is
`app-tampered` (409), an undeclared path is `app-file-undeclared`, a missing file is
`app-file-absent`. The certificate is self-signed in `certs/app.crt` with
`subjectAltName=IP:127.0.0.1,DNS:localhost`, so a client has to pin it or pass `--cacert`.

## Gate

`tools/gate.py` re-verifies the signature, checks the subscription's base is `popit-settings`,
compares every signed file's digest with the bytes in `app/build/`, and runs the family prose
checker over `app/`, `tools/` and `site/`. At the time of writing it reports 12 checks and 0
refusals.
