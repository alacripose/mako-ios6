import { doorRead, doorWrite } from "../../tools/door_act.mjs";
const T = "T-JUNO-0001 agents=blake3:ff9144c4b0adc28cc1aeed44eeca47f3533b143e346366d639c1502298a2b66a@systems_orchestration_manager";
const paths = [
  "F:/Documents/systems_orchestration_manager/orchestration-devkit/workspace.transcript.jsonl",
  "F:/Documents/systems_orchestration_manager/workspace.transcript.jsonl"
];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const started = new Date();
const deadline = Date.now() + 90000;
const snapshots = [];
const replies = [];
let lastSig = "";
while (Date.now() < deadline) {
  const at = new Date().toISOString();
  for (const p of paths) {
    const r = doorRead(p, T);
    if (!r.held) continue;
    const rawLines = r.content.trim().split(/\r?\n/).filter(Boolean);
    let parsed = [];
    for (const l of rawLines) { try { parsed.push(JSON.parse(l)); } catch (e) {} }
    const marlowe = parsed.filter((row) => String(row.from || "").toLowerCase() === "marlowe");
    for (const row of marlowe) {
      const key = (row.at_ms || 0) + "|" + (row.digest || "");
      if (!replies.some((x) => x.key === key)) {
        replies.push({ key, path: p, at_observed: at, at_ms: row.at_ms, digest: row.digest, from: row.from, to: row.to, body: row.body, raw: JSON.stringify(row) });
        console.log("MARLOWE_REPLY", at, p, JSON.stringify({ at_ms: row.at_ms, digest: row.digest, body: row.body }));
      }
    }
    const sig = p + "|" + r.bytes + "|" + rawLines.length + "|" + r.digest + "|" + parsed.length;
    if (sig !== lastSig) {
      lastSig = sig;
      snapshots.push({ at, path: p, held: true, bytes: r.bytes, lines: rawLines.length, rows: parsed.length, digest: r.digest });
      console.log("SNAPSHOT", at, JSON.stringify({ path: p, bytes: r.bytes, lines: rawLines.length, rows: parsed.length, digest: r.digest }));
    }
  }
  await sleep(5000);
}
const ended = new Date();
const result = {
  schema: "mako.marlowe-poll/1",
  ticket: T,
  started_utc: started.toISOString(),
  ended_utc: ended.toISOString(),
  watched_seconds: Math.round((ended - started) / 1000),
  interval_seconds: 5,
  paths,
  snapshots,
  marlowe_rows: replies,
  reply_observed: replies.length > 0,
  statement: replies.length > 0 ? "Marlowe reply observed; quoted verbatim below." : `no reply observed between ${started.toISOString()} and ${ended.toISOString()}`
};
const wr = doorWrite("F:/Documents/mako-ios6/data/run84/marlowe-poll-result.json", JSON.stringify(result, null, 2) + "\n");
console.log("FINAL", JSON.stringify({ started_utc: result.started_utc, ended_utc: result.ended_utc, watched_seconds: result.watched_seconds, reply_observed: result.reply_observed, statement: result.statement, write_held: wr.held, write_digest: wr.digest }));
