import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { blake3Hex } from "./b3.mjs";

const ROOT = "F:/Documents/mako-ios6";
const DOOR = "F:/Documents/systems_orchestration_manager/orchestration-devkit/target/release/devkit-example.exe";
const KEY_A = "F:/Documents/systems_orchestration_manager/keys/release-a.key";
const KEY_B = "F:/Documents/systems_orchestration_manager/keys/release-b.key";
export const TICKET = "T-MAKO-0001 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6";

function door(args, input) {
  const payload = input === undefined ? undefined : (Buffer.isBuffer(input) ? input : Buffer.from(input));
  const r = spawnSync(DOOR, args, { cwd: ROOT, input: payload, encoding: "utf8", maxBuffer: 512 * 1024 * 1024 });
  const out = r.stdout || "";
  let parsed;
  try { parsed = JSON.parse(out); } catch (e) { throw new Error("door output not JSON: " + out.slice(0, 400) + " stderr=" + (r.stderr || "").slice(0, 400)); }
  return { ...parsed, exit: r.status, stderr: r.stderr || "" };
}
export function sign(claim) {
  writeFileSync(ROOT + "/data/door/current.claim", claim, "utf8");
  const r = spawnSync(DOOR, ["envelope", "sign", "data/door/current.claim", KEY_A, KEY_B], { cwd: ROOT, encoding: "utf8", maxBuffer: 1024 * 1024 });
  if (r.status !== 0) throw new Error("envelope sign failed: " + (r.stderr || r.stdout));
  return r.stdout.trim();
}
function absWin(p) {
  let s = p;
  if (!/^[A-Za-z]:/.test(s)) s = ROOT + "/" + s;
  return s.replaceAll("/", "\\");
}
export function doorRead(p, ticket = TICKET) { return door(["read", "--path", p, "--ticket", ticket]); }
export function doorList(p, ticket = TICKET) { return door(["list", "--path", p, "--ticket", ticket]); }
export function doorWrite(p, content, encoding = "utf8") {
  const buf = Buffer.isBuffer(content) ? content : Buffer.from(content, "utf8");
  const claim = "write|" + absWin(p) + "|blake3:" + blake3Hex(buf) + "|" + TICKET;
  const proof = sign(claim);
  const input = encoding === "base64" ? Buffer.from(buf.toString("base64"), "utf8") : buf;
  return door(["write", "--path", p, "--ticket", TICKET, "--encoding", encoding, "--proof", proof], input);
}
export function doorReplace(p, find, replace) {
  let r = door(["replace", "--path", p, "--ticket", TICKET, "--find", find, "--replace", replace, "--proof", ""]);
  if (!r.claim) throw new Error("no claim from replace: " + JSON.stringify(r));
  const proof = sign(r.claim);
  return door(["replace", "--path", p, "--ticket", TICKET, "--find", find, "--replace", replace, "--proof", proof]);
}
export function debianRun(program, args = []) {
  const claim = "debian-run|192.168.0.15|" + [program, ...args].join(" ") + "|" + TICKET;
  const proof = sign(claim);
  const dargs = ["debian-run", "--program", program];
  for (const a of args) dargs.push("--arg", a);
  dargs.push("--ticket", TICKET, "--proof", proof);
  return door(dargs);
}
export function debianWrite(remote, content, encoding = "utf8") {
  const buf = Buffer.isBuffer(content) ? content : Buffer.from(content, "utf8");
  const claim = "debian-write|192.168.0.15|" + remote + "|blake3:" + blake3Hex(buf) + "|" + buf.length + "|" + TICKET;
  const proof = sign(claim);
  const input = encoding === "base64" ? Buffer.from(buf.toString("base64"), "utf8") : buf;
  const args = ["debian-write", "--path", remote, "--ticket", TICKET, "--proof", proof];
  if (encoding === "base64") args.push("--encoding", "base64");
  return door(args, input);
}
export function debianPull(remote, localPath) {
  const r = debianRun("/usr/bin/base64", ["-w0", "--", remote]);
  if (!r.held) throw new Error("debian base64 failed: " + JSON.stringify(r));
  const b64 = (r.stdout || "").replace(/\s+/g, "");
  const buf = Buffer.from(b64, "base64");
  const written = doorWrite(localPath, buf, "base64");
  return { remote, localPath, bytes: buf.length, blake3: blake3Hex(buf), written };
}

if (process.argv[1] && process.argv[1].endsWith("door_act.mjs")) {
  const action = process.argv[2];
  const rest = process.argv.slice(3);
  const stdin = () => readFileSync(0);
  if (action === "write") {
    const enc = rest[1] || "utf8";
    const raw = stdin();
    const content = enc === "base64" ? Buffer.from(raw.toString("utf8").trim(), "base64") : raw;
    console.log(JSON.stringify(doorWrite(rest[0], content, enc), null, 2));
  }
  else if (action === "replace-json") {
    const spec = JSON.parse(stdin().toString("utf8"));
    console.log(JSON.stringify(doorReplace(spec.path, spec.find, spec.replace), null, 2));
  }
  else if (action === "debian-run") {
    console.log(JSON.stringify(debianRun(rest[0], rest.slice(1)), null, 2));
  }
  else if (action === "debian-write") {
    const enc = rest[1] || "utf8";
    const raw = stdin();
    const content = enc === "base64" ? Buffer.from(raw.toString("utf8").trim(), "base64") : raw;
    console.log(JSON.stringify(debianWrite(rest[0], content, enc), null, 2));
  }
  else if (action === "debian-pull") {
    console.log(JSON.stringify(debianPull(rest[0], rest[1]), null, 2));
  }
  else if (action === "read") {
    console.log(JSON.stringify(doorRead(rest[0]), null, 2));
  }
  else { throw new Error("unknown action: " + action); }
}
