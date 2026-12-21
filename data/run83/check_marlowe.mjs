import { doorRead } from "../../tools/door_act.mjs";
const T = "T-JUNO-0001 agents=blake3:ff9144c4b0adc28cc1aeed44eeca47f3533b143e346366d639c1502298a2b66a@systems_orchestration_manager";
const paths = [
  "F:/Documents/systems_orchestration_manager/orchestration-devkit/workspace.transcript.jsonl",
  "F:/Documents/systems_orchestration_manager/workspace.transcript.jsonl"
];
for (const p of paths) {
  const r = doorRead(p, T);
  if (!r.held) { console.log(JSON.stringify({ p, held: false, refusal: r.refusal })); continue; }
  const lines = r.content.trim().split(/\r?\n/);
  console.log(JSON.stringify({ p, held: true, bytes: r.bytes, lines: lines.length, digest: r.digest }));
  const tail = lines.slice(-8);
  for (const l of tail) console.log(l.length > 1200 ? l.slice(0, 1200) + "..." : l);
  const hits = lines.filter((l) => /Juno|juno|Marlowe|marlowe/.test(l)).slice(-6);
  console.log("HITS", hits.length);
  for (const l of hits) console.log(l.length > 1200 ? l.slice(0, 1200) + "..." : l);
}
