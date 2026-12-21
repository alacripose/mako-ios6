import { doorRead, TICKET } from "../../tools/door_act.mjs";
const c = doorRead("F:/Documents/civilians/contracts/development_contract.md", "T-MAREN-0004@civilians");
if (!c.held) { console.log(JSON.stringify(c)); process.exit(1); }
const lines = c.content.split(/\r?\n/);
const out = { contract_blake3: c.digest, contract_bytes: Buffer.byteLength(c.content, "utf8") };
for (const [label, a, b] of [["53", 1100, 1138], ["54", 1139, 1165]]) out[label] = lines.slice(a - 1, b).map((x, i) => (a + i) + ": " + x).join("\n");
const a = doorRead("F:/Documents/mako-ios6/AGENTS.md", TICKET);
out.agents_blake3 = a.held ? a.digest : null;
if (a.held) {
  const al = a.content.split(/\r?\n/);
  out.agents_rules = al.map((x, i) => [i + 1, x]).filter(([n, x]) => /temp|tmp|devkit|collision|record/i.test(x)).slice(0, 12).map(([n, x]) => n + ": " + x.slice(0, 300));
}
console.log(JSON.stringify(out, null, 2));
