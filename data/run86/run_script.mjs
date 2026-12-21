import { doorScript, doorWrite } from "./door.mjs";
import { blake3Hex } from "../../tools/b3.mjs";

// Usage: node data/run86/run_script.mjs <repo-relative tool.py> <result.json> [args...]
const [file, resultPath, ...rest] = process.argv.slice(2);
const r = doorScript(file, rest);
const text = r.stdout || "";
if (resultPath) {
  doorWrite("F:/Documents/mako-ios6/" + resultPath, text);
}
console.log(JSON.stringify({
  file, held: r.held, exit: r.exit, refusal: r.refusal, claim_digest: r.claim ? ("blake3:" + blake3Hex(Buffer.from(r.claim, "utf8"))) : null,
  stdout_bytes: text.length, stdout_digest: "blake3:" + blake3Hex(Buffer.from(text, "utf8")),
  stdout: text.slice(0, 12000), stderr: (r.stderr || "").slice(0, 2000),
}, null, 2));
