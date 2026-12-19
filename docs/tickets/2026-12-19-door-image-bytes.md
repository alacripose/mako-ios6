# Ticket: door verb that returns a file as base64 bytes

Raised from mako-ios6 on 2026-12-19 under T-MAKO-0002. For Ala to carry to the door project.

## Need
The door has no route that returns a file as base64 bytes. Text can be read through the door, but a model cannot view a picture without leaving the door. On 2026-12-19 a turn used its own file reader on run37 frames. The collision row is logs/authority/2026-12-19-raw-image-read-outside-door.jsonl.

## Request
Add a door verb, or a read flag, that returns one file as base64 bytes with a ticket and proof. Same trust rules as read and write: refuse on a missing or wrong ticket or proof. Return one JSON object: path, bytes, blake3, sha256, base64.

## Routes checked on 2026-12-19, and why each cannot do it
- read and debian-read: return String::from_utf8_lossy text in content. No raw bytes and no base64.
- write with --encoding base64: writes bytes only. It needs a claim for the target path and returns no file content.
- film, stills and player: take .swf movies only.
- page: renders HTML pins and does not return file bytes.
- cua --act shot --out: writes a BMP of the desktop to a path. It does not return bytes.
- contour, stack, verify, audit, judge: no file bytes.
- mcp tools (contour, stack, selftest, note, launcher, audit, judge, film, say, pad, world, read_file, write_file, list_dir, search, run_script, debian_read, remove_file, remove_list, debian_store, debian_publish, desk_state, nvbridge, verify, transcript): no image tool.
- The 45 door verbs have no fetch verb. Fetch is only a git gate.

## Interim ruling
For mako frames, text-only pixel sampling through door debian-run on capture host 192.168.0.38 is the accepted path until this verb exists.
