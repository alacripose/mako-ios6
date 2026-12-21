import { doorWrite } from "./door.mjs";
import { readFileSync } from "node:fs";
const rel = process.argv[2];
const buf = readFileSync(0);
const r = doorWrite("F:/Documents/mako-ios6/" + rel, buf, "base64");
console.log(JSON.stringify({path: rel, held: r.held, bytes: r.bytes, digest: r.digest, refusal: r.refusal}));
