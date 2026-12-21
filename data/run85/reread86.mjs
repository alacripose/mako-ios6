import { doorRead, TICKET } from "../../tools/door_act.mjs";
import { blake3Hex } from "../../tools/b3.mjs";
const contract = doorRead("F:/Documents/civilians/contracts/development_contract.md", "T-MAREN-0004@civilians");
const agents = doorRead("F:/Documents/mako-ios6/AGENTS.md", TICKET);
const out = {};
for (const [name, r] of [["contract", contract], ["agents", agents]]) {
  if (!r.held) { out[name] = { held: false, refusal: r.refusal, detail: r.detail }; continue; }
  const buf = Buffer.from(r.content, "utf8");
  out[name] = { held: true, bytes: buf.length, lines: r.content.split(/\r?\n/).length, blake3: "blake3:" + blake3Hex(buf), door_digest: r.digest };
}
if (contract.held) {
  const lines = contract.content.split(/\r?\n/);
  out.clauses = {};
  for (const [label, a, b] of [["14", 294, 298], ["18", 382, 403], ["20", 431, 446], ["35", 769, 775], ["39", 841, 855], ["42", 897, 915], ["45-46", 968, 987]]) {
    out.clauses[label] = lines.slice(a - 1, b).join("\n");
  }
}
if (agents.held) {
  const lines = agents.content.split(/\r?\n/);
  const hits = [];
  for (let i = 0; i < lines.length; i++) if (/Rule of Three|No local reads|work-outside-devkit|prose/i.test(lines[i])) hits.push((i + 1) + ": " + lines[i].slice(0, 240));
  out.agents_relevant = hits.slice(0, 24);
}
console.log(JSON.stringify(out, null, 2));
