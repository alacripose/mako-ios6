import { spawnSync } from "node:child_process";
import { sign, doorRead, doorWrite } from "../../tools/door_act.mjs";
import { blake3Hex } from "../../tools/b3.mjs";

const ROOT = "F:/Documents/mako-ios6";
const DOOR = "F:/Documents/systems_orchestration_manager/orchestration-devkit/target/release/devkit-example.exe";
const TICKET = "T-JUNO-0001 agents=blake3:ff9144c4b0adc28cc1aeed44eeca47f3533b143e346366d639c1502298a2b66a@systems_orchestration_manager";
const ROSTER = "F:/Documents/systems_orchestration_manager/orchestration-devkit/roster.json";
const KEY_A = "F:/Documents/systems_orchestration_manager/keys/release-a.key";
const KEY_B = "F:/Documents/systems_orchestration_manager/keys/release-b.key";

function run(args, input) {
  const r = spawnSync(DOOR, args, { cwd: ROOT, input, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
  let parsed;
  try { parsed = JSON.parse(r.stdout || ""); } catch (e) { parsed = { raw: (r.stdout || "").slice(0, 2000), stderr: (r.stderr || "").slice(0, 1000) }; }
  return { status: r.status, ...parsed, stderr: r.stderr || "" };
}

const read = doorRead(ROSTER, TICKET);
if (!read.held) { console.log(JSON.stringify({ step: "read-roster", read })); process.exit(1); }
console.log(JSON.stringify({ step: "read-roster", bytes: read.bytes, digest: read.digest }));
const roster = JSON.parse(read.content);
if (!roster.members.some((m) => m.key === "juno")) {
  roster.members.push({
    key: "juno",
    name: "Juno",
    row: "logs/authority/2026-12-21-juno-name-row.jsonl",
    pronouns: "she and her",
    lifestream: "127.0.0.1:8742",
    lifestream_tls: "192.168.0.2:8842"
  });
}
const next = JSON.stringify(roster, null, 2) + "\n";
const write = run(["prove-write", "--path", ROSTER, "--ticket", TICKET, "--key-a", KEY_A, "--key-b", KEY_B], next);
console.log(JSON.stringify({ step: "prove-write-roster", write }));
if (!write.held) process.exit(1);

const text = "Juno asks Marlowe: please report all changes made to the Debian machine and its copies of the family projects. Ala asked me to connect to the lifestream and ask you directly.";
const life = run(["lifestream", "--say", text, "--to", "marlowe", "--as", "juno", "--ticket", TICKET]);
console.log(JSON.stringify({ step: "lifestream", life }, null, 2));
const collab = run(["collab", "--post", text, "--as", "juno", "--ticket", TICKET]);
console.log(JSON.stringify({ step: "collab", collab }, null, 2));
const record = { at: new Date().toISOString(), ticket: TICKET, roster_before: { bytes: read.bytes, digest: read.digest }, roster_after: { bytes: write.bytes, digest: write.digest }, text, lifestream: life, collab };
const out = "F:/Documents/mako-ios6/data/run83/marlowe-request.json";
const wr = doorWrite(out, JSON.stringify(record, null, 2) + "\n");
console.log(JSON.stringify({ step: "receipt", out, held: wr.held, digest: wr.digest }));
