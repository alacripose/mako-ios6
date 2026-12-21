import { doorRead, doorWrite } from "./door.mjs";
const names = ["note86_part1.txt", "note86_part2a.txt", "note86_part2b.txt", "note86_part2c.txt"];
const parts = [];
for (const n of names) {
  const r = doorRead("F:/Documents/mako-ios6/data/run86/" + n);
  if (!r.held) { console.log(JSON.stringify({ n, refusal: r.refusal || r.detail })); process.exit(1); }
  parts.push(r.content.replace(/\n+$/, ""));
}
const text = parts.join("\n\n") + "\n";
const w = doorWrite("F:/Documents/mako-ios6/data/probes/2026-12-21-mako-run86-bootargs-from-retrora1n.md", text);
console.log(JSON.stringify({ held: w.held, bytes: w.bytes, digest: w.digest, refusal: w.refusal || null }));
