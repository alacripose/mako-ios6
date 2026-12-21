import { doorRead } from "../../tools/door_act.mjs";
import { blake3Hex } from "../../tools/b3.mjs";
const P = "F:/Documents/civilians/contracts/development_contract.md";
const T = "T-MAREN-0004@civilians";
const r = doorRead(P, T);
if (!r.held) { console.error(JSON.stringify(r).slice(0, 800)); process.exit(1); }
const bytes = Buffer.from(r.content, "utf8");
const lines = r.content.split(/\r?\n/);
console.log(JSON.stringify({ bytes: bytes.length, lines: lines.length, digest: "blake3:" + blake3Hex(bytes), door_digest: r.digest }));
const ranges = [[286, 342], [380, 408], [429, 448], [767, 781], [839, 857], [895, 917], [951, 987]];
for (const [a, b] of ranges) {
  console.log(`\n=== lines ${a}-${b} ===`);
  for (let i = a - 1; i < Math.min(b, lines.length); i++) console.log(String(i + 1).padStart(4) + ": " + lines[i]);
}
