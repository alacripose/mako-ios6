import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { blake3Hex } from "../../tools/b3.mjs";
export const ROOT = "F:/Documents/mako-ios6";
export const OFFICE = "F:/Documents/systems_orchestration_manager";
const DOOR = OFFICE + "/orchestration-devkit/target/release/devkit-example.exe";
const KEY_A = OFFICE + "/keys/release-a.key";
const KEY_B = OFFICE + "/keys/release-b.key";
export const AGENTS_MAKO = "blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da";
export const AGENTS_OFFICE = "blake3:aeeb227e55b7c176f390ce7f633ecce20f660154c77f2c2a1dba16ead996a059";
export const T5M = "T-MAKO-0005 agents=" + AGENTS_MAKO + "@mako-ios6";
export const T5O = "T-MAKO-0005 agents=" + AGENTS_OFFICE + "@mako-ios6";
// Door runs from the office root, per the door rule.
export function door(args, input) {
  const payload = input === undefined ? undefined : (Buffer.isBuffer(input) ? input : Buffer.from(input));
  const r = spawnSync(DOOR, args, { cwd: OFFICE, env: { ...process.env, DEVKIT_ROOT: OFFICE }, input: payload, encoding: "utf8", maxBuffer: 512 * 1024 * 1024 });
  const out = r.stdout || "";
  let parsed; try { parsed = JSON.parse(out); } catch (e) { throw new Error("door not JSON: " + out.slice(0, 500) + " stderr=" + (r.stderr || "").slice(0, 500)); }
  return { ...parsed, exit: r.status, stderr: r.stderr || "" };
}
export function sign(claim, ticket = T5M) {
  writeFileSync(ROOT + "/data/door/current.claim", claim, "utf8");
  const r = spawnSync(DOOR, ["envelope", "sign", "data/door/current.claim", KEY_A, KEY_B], { cwd: ROOT, encoding: "utf8", maxBuffer: 4 * 1024 * 1024 });
  if (r.status !== 0) throw new Error("envelope sign failed: " + (r.stderr || r.stdout));
  return r.stdout.trim();
}
function absWin(p) { let s = p; if (!/^[A-Za-z]:/.test(s)) s = ROOT + "/" + s; return s.split("/").join(String.fromCharCode(92)); }
export function doorRead(p, ticket = T5M) { return door(["read", "--path", p, "--ticket", ticket]); }
export function doorWrite(p, content, encoding = "utf8", ticket = T5M) {
  const buf = Buffer.isBuffer(content) ? content : Buffer.from(content, "utf8");
  const claim = "write|" + absWin(p) + "|blake3:" + blake3Hex(buf) + "|" + ticket;
  const proof = sign(claim, ticket);
  const input = encoding === "base64" ? Buffer.from(buf.toString("base64"), "utf8") : buf;
  return door(["write", "--path", p, "--ticket", ticket, "--encoding", encoding, "--proof", proof], input);
}
export function drun(program, args, ticket = T5M) {
  const claim = "debian-run|192.168.0.15|" + [program, ...args].join(" ") + "|" + ticket;
  const dargs = ["debian-run", "--program", program];
  for (const a of args) dargs.push("--arg", a);
  dargs.push("--ticket", ticket, "--proof", sign(claim, ticket));
  return door(dargs);
}
export function doorCommit(args, ticket = T5M) {
  const base = ["commit", "--path", ROOT, "--ticket", ticket, "--proof", ""];
  const hint = door([...base, ...args]);
  if (!hint.claim) return hint;
  return door([...base.slice(0, -1), sign(hint.claim, ticket), ...args]);
}
