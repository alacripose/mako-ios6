import { door, sign, T5M } from "./door95.mjs";
const file = "F:/Documents/mako-ios6/data/run87/pg95.py";
const base = ["script", "--file", file, "--ticket", T5M, "--proof", ""];
const first = door(base);
if (!first.claim) { console.log(JSON.stringify({ stage: "first", held: first.held, refusal: first.refusal, detail: first.detail }, null, 2)); process.exit(1); }
const r = door(["script", "--file", file, "--ticket", T5M, "--proof", sign(first.claim, T5M)]);
console.log(JSON.stringify({ held: r.held, refusal: r.refusal || null, exit: r.exit, stdout: r.stdout, stderr: (r.stderr || "").slice(0, 1000) }, null, 2));
