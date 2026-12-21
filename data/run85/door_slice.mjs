import { doorRead } from "../../tools/door_act.mjs";
import { blake3Hex } from "../../tools/b3.mjs";

const [path, ticket, startArg, countArg] = process.argv.slice(2);
const r = doorRead(path, ticket);
if (!r.held) {
  console.error(JSON.stringify(r, null, 2));
  process.exit(1);
}
const text = r.content ?? "";
const bytes = Buffer.from(text, "utf8");
const lines = text.split(/\r?\n/);
const start = Math.max(1, Number(startArg || 1));
const count = Number(countArg || 80);
console.log(JSON.stringify({
  path,
  ticket,
  bytes: bytes.length,
  lines: lines.length,
  blake3: "blake3:" + blake3Hex(bytes),
  start,
  count,
  digest: r.digest,
  receipt: r.receipt,
}, null, 2));
for (let i = start - 1; i < Math.min(lines.length, start - 1 + count); i++) {
  console.log(String(i + 1).padStart(4) + ": " + lines[i]);
}
