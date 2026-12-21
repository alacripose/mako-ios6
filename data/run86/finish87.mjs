import { door, doorRead, doorWrite, doorScript, TICKET } from "./door.mjs";
import { doorReplace, debianRun } from "./act86.mjs";
import { blake3Hex } from "../../tools/b3.mjs";
const ROOT = "F:/Documents/mako-ios6";
const out = {};
const g = doorScript(ROOT + "/tools/gate.py", []);
out.gate = { held: g.held, exit: g.exit, refusal: g.refusal || null };
const gs = g.stdout || "";
out.gate.stdout_bytes = gs.length;
out.gate.stdout_digest = "blake3:" + blake3Hex(Buffer.from(gs, "utf8"));
const w1 = doorWrite(ROOT + "/data/run86/gate87-stdout.txt", gs);
out.gate.stdout_file = { held: w1.held, digest: w1.digest, bytes: w1.bytes };
const refused = /refusals/.test(gs) ? Number((gs.match(/(\d+) refusals/) || [])[1] || -1) : -1;
const checks = Number((gs.match(/(\d+) checks/) || [])[1] || -1);
const receipt = { schema: "mako.gate-run/1", at: new Date().toISOString().replace(/\.\d+Z$/, "Z"), command: "python tools/gate.py", route: "door script F:/Documents/mako-ios6/tools/gate.py with T-MAKO-0002", exit: g.exit, checks, refusals: refused, result: g.exit === 0 && refused === 0 ? "pass" : "fail", stdout_digest: out.gate.stdout_digest, stdout: gs, stdout_file: "data/run86/gate87-stdout.txt" };
const w2 = doorWrite(ROOT + "/artifacts/receipts/gate-run87.json", JSON.stringify(receipt, null, 2) + "\n");
out.gate.receipt = { held: w2.held, digest: w2.digest, bytes: w2.bytes, refusal: w2.refusal || null };
const pg = ["import sys, json, pathlib", "sys.path.insert(0, \"/mnt/f/Documents/prose-fundamentals/tools\")", "import family_prose_gate as g", "r = g.scan_file(pathlib.Path(\"/mnt/f/Documents/mako-ios6/data/probes/2026-12-21-mako-run86-bootargs-from-retrora1n.md\"))", "kinds = {}", "for item in r:", "    k = item[1].split(\" \")[0]", "    kinds[k] = kinds.get(k, 0) + 1", "print(json.dumps({\"findings\": len(r), \"kinds\": kinds}))"].join("\n") + "\n";
const pw = doorWrite(ROOT + "/data/run86/prosegate_count86.py", pg);
const pr = doorScript(ROOT + "/data/run86/prosegate_count86.py", []);
out.family_prose_gate = { write_held: pw.held, held: pr.held, exit: pr.exit, stdout: (pr.stdout || "").trim(), stderr: (pr.stderr || "").slice(0, 200) };
const w3 = doorWrite(ROOT + "/data/run86/prosegate87.json", (pr.stdout || "").trim() + "\n");
out.family_prose_gate.file = { held: w3.held, digest: w3.digest, bytes: w3.bytes };
const note = doorRead(ROOT + "/data/probes/2026-12-21-mako-run86-bootargs-from-retrora1n.md");
out.note = { held: note.held, bytes: note.bytes, digest: note.digest, lines: note.lines };
const add = doorRead(ROOT + "/data/run86/ticket_addendum86.md");
const anchor = ["- Never report \"no carrier\" or \"not reachable\" about Debian as a success. If a step is blocked, say what failed and why.", ""].join("\n");
const rp = doorReplace("F:/Documents/systems_orchestration_manager/tickets/T-MAKO-0002.md", anchor, anchor + add.content);
out.ticket = { held: rp.held, digest: rp.digest, bytes: rp.bytes, refusal: rp.refusal || null };
const rows = [
  { at: "2026-12-21", ticket: TICKET, claim: "epf78tv/retrora1n copied into the mako project pinned to its commit", run: "door script data/run86/fetch_retrora1n.py", artifact: "data/run86/fetch-retrora1n.json", observed: "sources/retrora1n detached at 16c4b373ed5a9cd04f36d02b76635621896b82d4, 86 files, clean; LICENSE GPL-2.0 read through door" },
  { at: "2026-12-21", ticket: TICKET, claim: "applicability note with file and line citations", run: "door reads of sources/retrora1n/tools/*.py and sources/xnu-hd2/xnu/osfmk, pexpert, bsd; prose_write.py rewrite", artifact: "data/probes/2026-12-21-mako-run86-bootargs-from-retrora1n.md", bytes: out.note.bytes, digest: out.note.digest, observed: "methods table cites tools/device.py:43,501-505; tools/d10_fixes.py:46-76,139-202,204-215; tools/kernel.py:23-54; tools/im4p.py:12-16" },
  { at: "2026-12-21", ticket: TICKET, claim: "boot args from retrora1n tools/device.py:43 adapted to mako XNU CMDLINE", run: "door replace on tools/build_boot_image.py", artifact: "tools/build_boot_image.py", before_digest: "blake3:e5f4819f5b9da11d73acfaab5147e8b37233e111eec0cffdf0ed1c715cd5e4c3", bytes: 7085, digest: "blake3:3d30bac015547f3508f57ef3c9b59d807c96ba340cbbf7abbe1dbc7aa42412ac", observed: "line 9 CMDLINE adds debug=0x14e msgbuf=1048576 keepsyms=1 amfi_get_out_of_my_way=1 cs_enforcement_disable=1" },
  { at: "2026-12-21", ticket: TICKET, claim: "each added boot arg checked against mako XNU source", run: "door read and door search on sources/xnu-hd2/xnu with T-MAKO-0002", artifact: "sources/xnu-hd2/xnu/osfmk/arm/model_dep.c; osfmk/kern/debug.h; osfmk/vm/vm_fault.c; bsd/kern/bsd_init.c; pexpert/arm/common/pe_kprintf.c", observed: "debug at model_dep.c:436 with flags debug.h:175-183 (DB_HALT 0x1 clear); msgbuf at bsd_init.c:1187-1188; keepsyms at model_dep.c:287; cs_enforcement_disable at vm_fault.c:194-197 (option osfmk/conf/MASTER:256, SECURE_KERNEL define count 0); amfi_get_out_of_my_way count 0; wdt count 3 mbuf timestamps only" },
  { at: "2026-12-21", ticket: TICKET, claim: "boot image rebuilt on Debian with the new CMDLINE", run: "door debian-write then door debian-run /usr/bin/python3 tools/build_boot_image.py", artifact: "data/run86/boot86-build.json", bytes: 4062, digest: "blake3:8274e8605a582e176423be771bb4136b53b5e3a430e20d0798f3c36ccbba4529", observed: "build exit 0; kernel sha256 b54d3f35b1df32c28318fb989430cb84189046411b6563d01e0ec6786608c0d7; image 9975808 bytes sha256 50c5f08522f2686cc9623834c14f2d296a10d84c4ce97657d1251dbcd02cc57c" },
  { at: "2026-12-21", ticket: TICKET, claim: "new image pulled into project build/ and bytes checked on the real file", run: "door debian-pull then door script data/run86/check_boot_args.py", artifact: "build/mako-boot-test.img", bytes: 9975808, digest: "blake3:27c5fe27393f0ce7d160f2f2ae3a1f6816a6adee1b4ce098a77d3b0f02a5a4c7", observed: "sha256 50c5f08522f2686cc9623834c14f2d296a10d84c4ce97657d1251dbcd02cc57c; header_cmdline_bytes 199; boot_args_cmdline_bytes 199; match_header true; match_build_receipt true; bootargs_phys 0x80c82000" },
  { at: "2026-12-21", ticket: TICKET, claim: "project gate green after the change", run: "door script tools/gate.py with T-MAKO-0002", artifact: "artifacts/receipts/gate-run87.json", observed: "exit " + g.exit + ", " + checks + " checks, " + refused + " refusals; stdout " + out.gate.stdout_digest },
  { at: "2026-12-21", ticket: TICKET, claim: "not measured", run: "none", artifact: "none", observed: "no boot ran; markers 0x65-0x68 unread; boot-arg effects predicted from source only; kernelcache IMG3 has KBAG so no signed armv7 Mach-O patch was testable" },
];
const ej = rows.map((r) => JSON.stringify(r)).join("\n") + "\n";
const w4 = doorWrite(ROOT + "/logs/evidence/2026-12-21-run86-T-MAKO-0002.jsonl", ej);
out.evidence = { held: w4.held, bytes: w4.bytes, digest: w4.digest, refusal: w4.refusal || null, rows: rows.length };
console.log(JSON.stringify(out, null, 2));
