import { doorRead } from "../../tools/door_act.mjs";

const [path, ticket, pattern, contextArg] = process.argv.slice(2);
const r = doorRead(path, ticket);
if (!r.held) {
  console.error(JSON.stringify(r, null, 2));
  process.exit(1);
}
const re = new RegExp(pattern, "i");
const context = Number(contextArg || 3);
const lines = (r.content ?? "").split(/\r?\n/);
const hits = [];
for (let i = 0; i < lines.length; i++) {
  if (re.test(lines[i])) hits.push(i);
}
console.log(`path=${path} lines=${lines.length} pattern=${pattern} hits=${hits.length}`);
const shown = new Set();
for (const i of hits) {
  for (let j = Math.max(0, i - context); j <= Math.min(lines.length - 1, i + context); j++) shown.add(j);
}
let last = -2;
for (const j of [...shown].sort((a, b) => a - b)) {
  if (j > last + 1) console.log("--");
  console.log(String(j + 1).padStart(4) + ": " + lines[j]);
  last = j;
}
