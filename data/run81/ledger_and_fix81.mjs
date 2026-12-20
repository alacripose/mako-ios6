import { spawnSync } from "node:child_process";
import { sign, TICKET, doorRead, doorWrite } from "../../tools/door_act.mjs";
import { blake3Hex } from "../../tools/b3.mjs";

const DOOR = "F:/Documents/systems_orchestration_manager/orchestration-devkit/target/release/devkit-example.exe";
const ROOT = "F:/Documents/mako-ios6";
function runTool(rel, toolArgs) {
  const base = ["script", "--file", ROOT + "/" + rel, "--ticket", TICKET, "--proof", "", "--", ...toolArgs];
  const run = (proof) => {
    const a = base.slice();
    a[a.indexOf("--proof") + 1] = proof;
    const r = spawnSync(DOOR, a, { cwd: ROOT, encoding: "utf8", maxBuffer: 128 * 1024 * 1024 });
    return r.stdout || "";
  };
  let j0;
  try { j0 = JSON.parse(run("")); } catch (e) { return { raw: "bad json" }; }
  if (!j0.claim) return j0;
  const out = run(sign(j0.claim));
  try { return JSON.parse(out); } catch (e) { return { raw: out.slice(0, 2000) }; }
}

// Fix gate receipt stdout digest with the verified blake3 of the saved gate stdout.
const gout = doorRead(ROOT + "/data/run81/gate81-stdout.txt");
const gateDigest = "blake3:" + blake3Hex(Buffer.from(String(gout.content).replace(/\r\n/g, "\n"), "utf8"));
const greceipt = JSON.parse(doorRead(ROOT + "/artifacts/receipts/gate-run81.json").content);
greceipt.stdout_digest = gateDigest;
greceipt.stdout = gout.content;
console.log("gate digest", gateDigest, "len", gout.content.length);
console.log("receipt write", JSON.stringify(doorWrite(ROOT + "/artifacts/receipts/gate-run81.json", JSON.stringify(greceipt, null, 2) + "\n")).slice(0, 220));

const artifacts = [
  "data/probes/2026-12-20-mako-run81-phone-dark-run-not-started.md",
  "data/run81/build-run81.log",
  "data/run81/build-run81b.log",
  "data/run81/phone-preflight.json",
  "data/run81/phone-preflight-dark.json",
  "data/run81/decode81.py",
  "data/run81/decode81-output.txt",
  "data/run81/probe_cells.py",
  "data/run81/lifestream81.json",
  "data/run81/lifestream81-actual.json",
  "data/run81/work81-results.json",
  "data/run81/gate81-stdout.txt",
  "logs/authority/2026-12-20-run81-temp-path-breach.jsonl",
  "artifacts/obs/run81.mp4",
  "artifacts/obs/run81-preboot.json",
  "artifacts/obs/run81-return.json",
  "artifacts/obs/run81-t69.50.jpg",
  "artifacts/obs/run81-t70.40.jpg",
  "artifacts/obs/run81-t71.90.jpg",
  "artifacts/obs/run81-t75.00.jpg",
  "artifacts/obs/run81-t85.60.jpg",
  "artifacts/receipts/boot-image-run81.json",
  "artifacts/receipts/gate-run81.json",
  "build/mako-boot-test.img",
  "docs/NEXT-STEP.md",
  "site/index.html"
];
const args = ["--ledger", "--result", "pass",
  "--command", "run81 dark preflight then phone answered after Ala restart, pmap cache clean and per-VA TLB flush rebuild, one fastboot boot and 90 s capture, decode over ssh, clock markers 60-64 and GCC reads, raw serial markers 71-73, temp-path collision and breach rows, note, prose, port, landing and gate",
  "--observed", "Run 81 phone preflight dark at 21:48Z; phone answered adb at 21:58:27Z serial 01acf2a84f107762 transport_id 42 and boot_completed 1 after Ala restarted it. One kernel change set in pmap.c and pe_apq8064_mako.c and arm_init.c: pmap_map_device_section_attr writes descriptor, clean_dcache_region, dsb sy, isb sy, arm_tlb_flushID_SE per VA; pmap_l1_table_base added. /tmp/build-run81.log and /tmp/build-run81b.log were written on Debian during build; copied through door to data/run81/ and signed collision row temp-path-breach and breach row temp-path-breach-build-log recorded in logs/authority/2026-12-20-run81-temp-path-breach.jsonl. Debian rebuild exit 0 after TARGET_CONFIGS debug arm apq8064_mako: kernel 9666204 bytes sha256 d06cf9817a23492ed2eb84bdc792a524d06dde4855cf2659d6de74e0fff9b86b and image 9967616 bytes sha256 38cee702e3bd81d8d890276f0872485251ce660153ede34353c241a5838eeb5f. One fastboot boot at 22:04:10.206Z, capture 39340187 bytes sha256 55321d0ccd6ce89496bdbf43d4fbb6625110be887d14e218751f80587f8ec0ae, decode 2700 frames. Marker 70 slot F02 0x16300402; markers 60-64 TTBCR 4 TTBR0 80C88018 TTBR1 80C88018 DACR 2 L1 base 80988000. GCC offsets 2c60 2c64 2ca0 result 0 full FSR 0x0000000A FAR equal VA F0102C60 F0102C64 F0102CA0. Raw serial markers 71 F0240018, 72 FSR 0x0000000A, 73 FAR F0240018; late sequence 94 96 9F 9B 9A DA DF DD FC E4 last at 89.93 s. Phone not returned by 22:08:51Z and fastboot empty; run_probe killed at 295 s before return receipt, no reset observed, reset answer unknown. Contract door read refused ticket-does-not-name-the-project; descriptor quoted from run80 read. juno lifestream and collab refused roster-row-absent exit 1 recorded. Gate 12 checks 0 refusals exit 0 blake3 " + gateDigest.replace("blake3:", "") + ". No boot in Buffy turn and no temp path after fix."];
for (const a of artifacts) args.push("--artifact", a);
const r = runTool("tools/record_row.py", args);
console.log("ledger", r.exit, (r.stdout || "").slice(0, 500), (r.stderr || "").slice(0, 500));
console.log("results", JSON.stringify(r).slice(0, 400));
