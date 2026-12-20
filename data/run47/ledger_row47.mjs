import { spawnSync } from "node:child_process";
import { sign, TICKET } from "../../tools/door_act.mjs";

const DOOR = "F:/Documents/systems_orchestration_manager/orchestration-devkit/target/release/devkit-example.exe";
const ROOT = "F:/Documents/mako-ios6";
const observed = "run47: temp-path collision and breach recorded first (run 47 curl wrote /tmp/mako46.dts and /tmp/timer-qcom.c). Device tree record: timer@200a000 has no status (default okay), clocks sleep_clk fixed 32768 Hz, clock-names sleep, no power-domains or gate; mako dts has no timer override; timer-qcom.c does not enable a clock. UART control read 0x00000000 (C4). Device type 0x00000400 S=1 (C8), fresh VA 0xC00F5000 (C9), live L2 PTE 0x0200A412 (D3: valid, AP=PRW, S=1), second UART control read 0x00000000 (D1). M36 held 38.20-51.10 s, dark 51.13 s, no M37 and no grid D2: mapped timer read still hung with S=1 and AP kept. Phone returned to Android.";
const args = [
  "script", "--file", "F:/Documents/mako-ios6/tools/record_row.py", "--ticket", TICKET, "--proof", "", "--",
  "--ledger", "--command", "fastboot boot build/mako-boot-test.img", "--result", "fail",
  "--observed", observed,
  "--artifact", "artifacts/obs/run47.mp4",
  "--artifact", "artifacts/receipts/boot.json"
];
const run = (proof) => {
  const a = args.slice();
  a[a.indexOf("--proof") + 1] = proof;
  const r = spawnSync(DOOR, a, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  return { status: r.status, stdout: r.stdout || "", stderr: r.stderr || "" };
};
const first = run("");
let j0;
try { j0 = JSON.parse(first.stdout); } catch (e) { console.log("FIRST RAW", first.stdout.slice(0, 2000), first.stderr.slice(0, 500)); process.exit(1); }
console.log("first", JSON.stringify(j0).slice(0, 500));
if (!j0.claim) { console.log("no claim"); process.exit(1); }
const proof = sign(j0.claim);
const second = run(proof);
console.log("second status", second.status);
console.log(second.stdout.slice(0, 2000));
console.log(second.stderr.slice(0, 500));
