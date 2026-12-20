import { spawnSync } from "node:child_process";
import { sign, TICKET } from "../../tools/door_act.mjs";

const DOOR = "F:/Documents/systems_orchestration_manager/orchestration-devkit/target/release/devkit-example.exe";
const ROOT = "F:/Documents/mako-ios6";
const rows = [
  {
    command: "fastboot boot build/mako-boot-test.img",
    result: "fail",
    observed: "run48: UART control read 0x00000000 (C4). S=0 AP=PRW type 0x00000000 (C8), VA 0xC00F5000 (C9), PTE 0x0200A012 (D3), second UART 0x00000000 (D1), M36 36.80-45.90 s, dark 45.90 s, no D2. Shim valid E0 GPT_COUNT 0, E3 DGT_CLK_CTL 3, E6 GPT_COUNT 0, E7 DGT_COUNT 0; E1/E2/E4/E5 invalid because paint_grid clobbered r4. Corrected in run49.",
    artifacts: ["artifacts/obs/run48.mp4", "artifacts/receipts/boot.json"]
  },
  {
    command: "fastboot boot build/mako-boot-test.img",
    result: "fail",
    observed: "run49: MMU-off E0 GPT_COUNT 0x00000000, E1 GPT_ENABLE 0x00000000, E2 SPSS_TIMER_STATUS 0x01000000, E3 DGT_CLK_CTL 0x00000003, E4 DGT_ENABLE 0x00000000, E5 DGT_COUNT 0x00000000, E6 GPT_COUNT 0x00000000, E7 DGT_COUNT 0x00000000. Kernel C4 UART 0x00000000, C8 type 0x00000000, C9 VA 0xC00F5000, D3 PTE 0x0200A012, D1 UART 0x00000000, M36 34.87-46.07 s, dark 46.07 s, no D2. Timer block disabled (GPT_ENABLE=0, DGT_ENABLE=0), DGT divider already 3; mapped read still hangs. Phone returned to Android.",
    artifacts: ["artifacts/obs/run49.mp4", "artifacts/receipts/boot.json"]
  }
];
function runDoor(args) {
  const r = spawnSync(DOOR, args, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  return { status: r.status, stdout: r.stdout || "", stderr: r.stderr || "" };
}
for (const row of rows) {
  const base = ["script", "--file", "F:/Documents/mako-ios6/tools/record_row.py", "--ticket", TICKET, "--proof", "", "--",
    "--ledger", "--command", row.command, "--result", row.result, "--observed", row.observed];
  for (const a of row.artifacts) base.push("--artifact", a);
  const run = (proof) => { const a = base.slice(); a[a.indexOf("--proof") + 1] = proof; return runDoor(a); };
  let j0;
  try { j0 = JSON.parse(run("").stdout); } catch (e) { console.log("BAD JSON", row.observed.slice(0, 10)); process.exit(1); }
  if (!j0.claim) { console.log("NO CLAIM", JSON.stringify(j0).slice(0, 300)); process.exit(1); }
  const second = run(sign(j0.claim));
  console.log("ledger row", row.observed.slice(0, 5), "exit", second.status, second.stdout.slice(0, 260).replace(/\s+/g, " "));
}
