import { spawnSync } from "node:child_process";
import { sign, TICKET } from "../../tools/door_act.mjs";

const DOOR = "F:/Documents/systems_orchestration_manager/orchestration-devkit/target/release/devkit-example.exe";
const ROOT = "F:/Documents/mako-ios6";
function runTool(rel, toolArgs) {
  const base = ["script", "--file", ROOT + "/" + rel, "--ticket", TICKET, "--proof", "", "--", ...toolArgs];
  const run = (proof) => {
    const a = base.slice();
    a[a.indexOf("--proof") + 1] = proof;
    return spawnSync(DOOR, a, { cwd: ROOT, encoding: "utf8", maxBuffer: 128 * 1024 * 1024 }).stdout || "";
  };
  const j0 = JSON.parse(run(""));
  if (!j0.claim) return j0;
  return JSON.parse(run(sign(j0.claim)));
}
const artifacts = [
  "data/probes/2026-12-20-mako-run82-l1-dfsr-clock-probe.md",
  "data/run82/build-run82.log",
  "data/run82/phone-preflight-dark.json",
  "data/run82/lifestream82-actual.json",
  "data/run82/decode82.py",
  "data/run82/probe_cells82.py",
  "data/run82/run_build82.mjs",
  "data/run82/run_probe82.mjs",
  "data/run82/run_work82.mjs",
  "data/run82/work82-results.json",
  "data/run82/gate82-stdout.txt",
  "artifacts/receipts/boot-image-run82.json",
  "artifacts/receipts/gate-run82.json",
  "build/mako-boot-test.img",
  "site/index.html"
];
const args = ["--ledger", "--result", "skip",
  "--command", "run82 source and kernel change set for direct DFSR marker, both L1 tables, DACR and domain bits, one Debian rebuild and local image digest check; fastboot boot, 90 s capture and decode not run because phone stayed dark",
  "--observed", "Run 82 phone stayed dark from 23:14:10Z through 23:24:45Z and at 23:26:38Z. Door run adb.exe devices -l returned List of devices attached with no device line and fastboot.exe devices returned empty, recorded in data/run82/phone-preflight-dark.json (375 bytes blake3 fea31202a13c8a7a2327e63ba7d357e540137318b7b448b7e8e781b55ac156cf). Debian carrier answered /bin/echo carrier-ok exit 0 with two signers. Contract read through door with T-MAREN-0004@civilians returned 85367 bytes blake3 ac4a8497980eeeb4cd2729784f65b8a3853363dd39731a3986c92a2a97ec6c81; ticket string found in door tickets register row of T-MAREN-0004.md (92185 bytes blake3 3c39909029916e95208d6e7986c45f07ff5cb8aa05fefce9674a55c52ab004ed). AGENTS.md read 31388 bytes blake3 2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da. Leo board uses ml_io_map to io_map with VM_WIMG_IO and locore identity sections, not pmap_map_device_section_attr. One kernel file pe_apq8064_mako.c changed (55920 bytes blake3 e5d49b303bb2939b7a139bc4db365239d0f8af356e4945f240e51031e7183043 sha256 867c01c6f4a9b1ae70662133cb997fcefcba4717d70eb5014288e545c4fa0dfe); markers E0 direct DFSR, EB DACR, E1 E2 E3 E8 both L1 tables, F1 F2 domain bits, F4 conditional fix. One Debian rebuild exit 0 log data/run82/build-run82.log 63027 bytes blake3 dd525f4f4d1007e9000ff92ae1bb20c76e10d138f83c9583d8e0bc6f9b2f5759 sha256 60ad39296d40d7163973e9f02aece98521daea3277847d14a53a61bf102705. Kernel 9666400 bytes sha256 7356195ed7494ac0a71fd02474bea42ef4aec6b5fd18c5bb7ddf141b092a94bb; image 9967616 bytes sha256 537365894f318f934735b240a8f1a173b4a377071ff2f5c5a0c3ebcafb3ed3fc blake3 42b841d5a1fed35862bae6e5e3bf238729e242cf3350e78da6059ea486f89713, local sha256 matched remote before fastboot. No fastboot boot, no 90 s capture, no decode, no marker value for E0 EB E1 E2 E3 E8 F1 F2 F4, no reset observed. Lifestream and collab as juno refused roster-row-absent exit 1 recorded data/run82/lifestream82-actual.json. Gate 12 checks 0 refusals exit 0 blake3 0ad91fbedcd602fc3140be18e988c761924ef3a4d7799e8d5acec575479c8268."];
for (const a of artifacts) args.push("--artifact", a);
const r = runTool("tools/record_row.py", args);
console.log(JSON.stringify(r).slice(0, 800));
