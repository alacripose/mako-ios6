"""Speak a working dialogue between this agent and the Debian drivers, and keep the transcript.

The family's voice service (`popit-shell/voice.py`) already has a profile per driver: `cua-chat`
is the main driver, `cua-2` … `cua-4` are its delegated drivers, `assistant` is this agent. This
tool speaks through that service so the work is audible while it happens, and appends every line
to `logs/dialogue/` so the conversation is evidence rather than atmosphere.

    python tools/dialogue.py --session board-plan
    python tools/dialogue.py --list
"""
from __future__ import annotations

import argparse
import datetime
import json
import pathlib
import sys
import time

ROOT = pathlib.Path(__file__).resolve().parents[1]
SHELL = pathlib.Path(r"F:\Documents\popit-shell")
LOGS = ROOT / "logs" / "dialogue"

SESSIONS = {
    "board-plan": [
        ("assistant", "The phone is measured. adb names mako, the bootloader is unlocked, and the "
                      "stage table shows the kernel as blocked, not missing."),
        ("cua-chat", "Blocked means the source base exists. I read the HD2 fork: osfmk arm is "
                     "there, and the pexpert boards already cover an APQ8060."),
        ("cua-2", "APQ8060 is the same Qualcomm platform family as mako's APQ8064. The board file "
                  "is a port of that file, not a new kernel."),
        ("assistant", "Then the next artifact is a mako board: RAM map from the phone's own device "
                      "tree, timer and GIC, then the panel and touch paths."),
        ("cua-3", "The boot chain can be tested early. fastboot boot accepts an image on an unlocked "
                  "bootloader, so a loader that prints and halts is a real first milestone."),
        ("cua-chat", "Agreed. Write the refusal for the loader as shim source absent, and make the "
                     "first boot a receipt with the serial, the image digest and the last line "
                     "the loader printed."),
        ("assistant", "Recorded. The package is signed and served over TLS in the meantime, so the "
                      "stage table is readable from the phone while the board work goes on."),
    ],
}


def stamp() -> str:
    return datetime.datetime.now(datetime.timezone.utc).replace(microsecond=0).isoformat()


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="dialogue", description=__doc__.splitlines()[0])
    parser.add_argument("--session", default="board-plan")
    parser.add_argument("--list", action="store_true")
    args = parser.parse_args(argv)
    if args.list:
        print(json.dumps({name: len(lines) for name, lines in SESSIONS.items()}, indent=1))
        return 0
    lines = SESSIONS.get(args.session)
    if not lines:
        print(json.dumps({"refused": "dialogue-session-unknown", "session": args.session}))
        return 2
    sys.path.insert(0, str(SHELL))
    try:
        import voice  # noqa: PLC0415
    except Exception as error:  # noqa: BLE001
        print(json.dumps({"refused": "voice-service-absent", "detail": str(error)[:200]}))
        return 2
    service = voice.VoiceService(play=True)
    LOGS.mkdir(parents=True, exist_ok=True)
    log = LOGS / f"{datetime.date.today().isoformat()}-{args.session}.jsonl"
    for who, text in lines:
        try:
            result = service.say(who, text)
        except voice.Refused as error:
            row = {"at": stamp(), "who": who, "text": text, "refused": str(error)[:200]}
            print(json.dumps(row))
            continue
        row = {"at": stamp(), "who": who, "text": text,
               "lines": result.get("lines") or result.get("ids") or []}
        print(json.dumps(row, ensure_ascii=True))
        with log.open("a", encoding="utf-8", newline="\n") as handle:
            handle.write(json.dumps(row) + "\n")
        time.sleep(2.4)
    print(f"transcript {log}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
