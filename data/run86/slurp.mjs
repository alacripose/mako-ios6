import { doorRead, doorWrite } from "./door.mjs";
const files = process.argv.slice(2);
for (const f of files) {
  const p = "F:/Documents/mako-ios6/sources/retrora1n/" + f;
  const r = doorRead(p);
  if (!r.held) { console.log(f, "REFUSED", r.refusal); continue; }
  const out = "data/run86/retro/" + f.replaceAll("/", "__") + ".txt";
  doorWrite("F:/Documents/mako-ios6/" + out, r.content);
  console.log(JSON.stringify({file: f, bytes: r.bytes, lines: r.lines, digest: r.digest, out}));
}
