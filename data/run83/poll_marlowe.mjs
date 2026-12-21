import { doorRead } from "../../tools/door_act.mjs";
const T = "T-JUNO-0001 agents=blake3:ff9144c4b0adc28cc1aeed44eeca47f3533b143e346366d639c1502298a2b66a@systems_orchestration_manager";
const paths = [
  "F:/Documents/systems_orchestration_manager/orchestration-devkit/workspace.transcript.jsonl",
  "F:/Documents/systems_orchestration_manager/workspace.transcript.jsonl"
];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const start = Date.now();
let seen = 0;
while (Date.now() - start < 45000) {
  for (const p of paths) {
    const r = doorRead(p, T);
    if (!r.held) continue;
    const lines = r.content.trim().split(/\r?\n/);
    if (lines.length !== seen) {
      seen = lines.length;
      console.log(new Date().toISOString(), p, "lines", lines.length);
    }
    for (const l of lines.slice(-4)) {
      if (l.includes('"from":"Marlowe"') || l.includes('"from":"marlowe"')) console.log("MARLOWE_REPLY", l);
    }
  }
  await sleep(5000);
}
const r = doorRead(paths[0], T);
const lines = r.content.trim().split(/\r?\n/);
console.log("FINAL_LINES", lines.length);
for (const l of lines.slice(-4)) console.log(l.length > 1500 ? l.slice(0,1500)+"..." : l);
