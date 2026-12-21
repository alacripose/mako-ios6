import { door, sign, TICKET, doorWrite } from "./door.mjs";
import { blake3Hex } from "../../tools/b3.mjs";
export function doorReplace(p, find, replace) {
  const base = ["replace", "--path", p, "--ticket", TICKET, "--find", find, "--replace", replace, "--proof", ""];
  let r = door(base);
  if (!r.claim) throw new Error("no claim from replace: " + JSON.stringify(r));
  return door(["replace", "--path", p, "--ticket", TICKET, "--find", find, "--replace", replace, "--proof", sign(r.claim)]);
}
export function debianRun(program, args = []) {
  const claim = "debian-run|192.168.0.15|" + [program, ...args].join(" ") + "|" + TICKET;
  const dargs = ["debian-run", "--program", program];
  for (const a of args) dargs.push("--arg", a);
  dargs.push("--ticket", TICKET, "--proof", sign(claim));
  return door(dargs);
}
export function debianWrite(remote, content, encoding = "utf8") {
  const buf = Buffer.isBuffer(content) ? content : Buffer.from(content, "utf8");
  const claim = "debian-write|192.168.0.15|" + remote + "|blake3:" + blake3Hex(buf) + "|" + buf.length + "|" + TICKET;
  const args = ["debian-write", "--path", remote, "--ticket", TICKET, "--proof", sign(claim)];
  if (encoding === "base64") args.push("--encoding", "base64");
  const input = encoding === "base64" ? Buffer.from(buf.toString("base64"), "utf8") : buf;
  return door(args, input);
}
export function debianPull(remote, localPath) {
  const r = debianRun("/usr/bin/base64", ["-w0", "--", remote]);
  if (!r.held) throw new Error("debian base64 failed: " + JSON.stringify(r));
  const b64 = (r.stdout || "").replace(/\s+/g, "");
  const buf = Buffer.from(b64, "base64");
  const written = doorWrite(localPath, buf, "base64");
  return { remote, localPath, bytes: buf.length, blake3: blake3Hex(buf), written: written.held, refusal: written.refusal || null };
}
if (process.argv[1] && process.argv[1].endsWith("act86.mjs")) {
  const fs = await import("node:fs");
  const action = process.argv[2];
  const rest = process.argv.slice(3);
  if (action === "replace-json") {
    const spec = JSON.parse(fs.readFileSync(0, "utf8"));
    console.log(JSON.stringify(doorReplace(spec.path, spec.find, spec.replace), null, 2));
  } else if (action === "debian-run") {
    console.log(JSON.stringify(debianRun(rest[0], rest.slice(1)), null, 2));
  } else if (action === "debian-write") {
    const enc = rest[1] || "utf8";
    const raw = fs.readFileSync(0);
    const content = enc === "base64" ? Buffer.from(raw.toString("utf8").trim(), "base64") : raw;
    console.log(JSON.stringify(debianWrite(rest[0], content, enc), null, 2));
  } else if (action === "debian-pull") {
    console.log(JSON.stringify(debianPull(rest[0], rest[1]), null, 2));
  }
}
