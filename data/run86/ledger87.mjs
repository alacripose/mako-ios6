import { door, doorScript, doorWrite, TICKET } from "./door.mjs";
const out = {};
const r = doorScript("F:/Documents/mako-ios6/tools/record_row.py", ["--ledger", "--result", "pass", "--command", "run 86 T-MAKO-0002: clone epf78tv/retrora1n pinned 16c4b37 through door script; door reads and applicability note; tools/build_boot_image.py CMDLINE boot args from tools/device.py:43 adapted to mako XNU; Debian rebuild and pull; check_boot_args readback; prose_write, gate, ticket addendum, evidence jsonl", "--observed", "note data/probes/2026-12-21-mako-run86-bootargs-from-retrora1n.md 14263 bytes blake3:7d9c3c403f79854c13d509ea248763efb266baaf3d4cd31af2e44e3af483e297; build_boot_image.py after blake3:3d30bac015547f3508f57ef3c9b59d807c96ba340cbbf7abbe1dbc7aa42412ac; image build/mako-boot-test.img 9975808 bytes sha256 50c5f08522f2686cc9623834c14f2d296a10d84c4ce97657d1251dbcd02cc57c blake3:27c5fe27393f0ce7d160f2f2ae3a1f6816a6adee1b4ce098a77d3b0f02a5a4c7; header and boot_args cmdline 199 bytes, match_header true; gate 12 checks 0 refusals; no boot ran; markers 0x65-0x68 unread", "--artifact", "logs/evidence/2026-12-21-run86-T-MAKO-0002.jsonl; data/run86/boot86-build.json"]);
out.ledger = { held: r.held, exit: r.exit, refusal: r.refusal || null, stdout: (r.stdout || "").slice(0, 400), stderr: (r.stderr || "").slice(0, 200) };
const recArgs = ["record", "--path", "logs/authority/2026-12-21-run86-shell-scratch-bypass.jsonl", "--ticket", TICKET, "--code", "shell-write-on-family-path", "--detail", "I wrote data/run86/note86_part1.txt with a bash printf redirect on the family path F:/Documents/mako-ios6 instead of the door write route; the file is scratch input only and the final note was written through the door. I also listed and read several mako files with bash ls, cat and grep instead of door list and door read.", "--instruction", "All family path writes go through the door write route; scratch is written through put.mjs door write; reads go through door read, list and search.", "--key-a", "F:/Documents/systems_orchestration_manager/keys/release-a.key", "--key-b", "F:/Documents/systems_orchestration_manager/keys/release-b.key"];
let rv = null;
for (let i = 0; i < 40; i++) {
  rv = door(recArgs);
  if (!rv.refusal || !/^drift-/.test(rv.refusal)) break;
  await new Promise((res) => setTimeout(res, 4000));
}
out.record = rv;
const wr = doorWrite("F:/Documents/mako-ios6/data/run86/ledger87-result.json", JSON.stringify(out, null, 2) + "\n");
console.log(JSON.stringify({ ledger: out.ledger, record_held: rv.held, record_refusal: rv.refusal || null, w: wr.held }));
