import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { blake3Hex } from "../../tools/b3.mjs";

const ROOT = "F:/Documents/mako-ios6";
const DOOR = "F:/Documents/systems_orchestration_manager/orchestration-devkit/target/release/devkit-example.exe";
const KEY_A = "F:/Documents/systems_orchestration_manager/keys/release-a.key";
const KEY_B = "F:/Documents/systems_orchestration_manager/keys/release-b.key";
export const AGENTS_DIGEST = "blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da";
export const TICKET = "T-MAKO-0002 agents=" + AGENTS_DIGEST + "@mako-ios6";
export const TICKET_ID = "T-MAKO-0002";

export function door(args, input) {
  const payload = input === undefined ? undefined : (Buffer.isBuffer(input) ? input : Buffer.from(input));
  const r = spawnSync(DOOR, args, {
    cwd: ROOT,
    input: payload,
    encoding: "utf8",
    maxBuffer: 512 * 1024 * 1024,
  });
  const out = r.stdout || "";
  let parsed;
  try { parsed = JSON.parse(out); } catch (e) { throw new Error("door output not JSON: " + out.slice(0, 600) + " stderr=" + (r.stderr || "").slice(0, 600)); }
  return { ...parsed, exit: r.status, stderr: r.stderr || "" };
}

export function sign(claim) {
  writeFileSync(ROOT + "/data/door/current.claim", claim, "utf8");
  const r = spawnSync(DOOR, ["envelope", "sign", "data/door/current.claim", KEY_A, KEY_B], {
    cwd: ROOT, encoding: "utf8", maxBuffer: 4 * 1024 * 1024,
  });
  if (r.status !== 0) throw new Error("envelope sign failed: " + (r.stderr || r.stdout));
  return r.stdout.trim();
}

function absWin(p) {
  let s = p;
  if (!/^[A-Za-z]:/.test(s)) s = ROOT + "/" + s;
  return s.replaceAll("/", "\\");
}

export function doorRead(p, ticket = TICKET) {
  const r = door(["read", "--path", p, "--ticket", ticket]);
  if (r.refusal === "drift-parent-changed" || r.refusal === "drift-door-changed" || r.refusal === "drift-source-changed") {
    throw new Error("door drift refusal: " + JSON.stringify(r));
  }
  return r;
}

export function doorList(p, ticket = TICKET) { return door(["list", "--path", p, "--ticket", ticket]); }

export function doorWrite(p, content, encoding = "utf8") {
  const buf = Buffer.isBuffer(content) ? content : Buffer.from(content, "utf8");
  const claim = "write|" + absWin(p) + "|blake3:" + blake3Hex(buf) + "|" + TICKET;
  const proof = sign(claim);
  const input = encoding === "base64" ? Buffer.from(buf.toString("base64"), "utf8") : buf;
  return door(["write", "--path", p, "--ticket", TICKET, "--encoding", encoding, "--proof", proof], input);
}

export function doorScript(file, toolArgs = []) {
  const base = ["script", "--file", file, "--ticket", TICKET, "--proof", ""];
  const first = door(base.slice());
  if (!first.claim) return first;
  return door(["script", "--file", file, "--ticket", TICKET, "--proof", sign(first.claim), "--", ...toolArgs]);
}

export function doorRun(program, programArgs = [], extra = []) {
  const base = ["run", "--program", program, "--ticket", TICKET, ...extra];
  const first = door([...base, "--", ...programArgs]);
  return first;
}

export function doorCommit(args) {
  const base = ["commit", "--path", ROOT, "--ticket", TICKET, "--proof", ""];
  const hint = door([...base, ...args]);
  if (!hint.claim) return hint;
  return door(["commit", "--path", ROOT, "--ticket", TICKET, "--proof", sign(hint.claim), ...args]);
}
