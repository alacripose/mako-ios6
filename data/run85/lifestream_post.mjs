import tls from "node:tls";
import fs from "node:fs";
import crypto from "node:crypto";
import { blake3Hex } from "../../tools/b3.mjs";

const OFFICE = process.platform === "win32" ? "F:/Documents/systems_orchestration_manager" : "/mnt/f/Documents/systems_orchestration_manager";
const TICKET = "T-MAKO-0001 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6";
const message = process.argv[2] || "";
const to = process.argv[3] || "everyone";
if (!message) { console.error("message required"); process.exit(2); }

function canonicalJson(value) {
  if (Array.isArray(value)) return "[" + value.map(canonicalJson).join(",") + "]";
  if (value && typeof value === "object") {
    return "{" + Object.keys(value).sort().map((k) => JSON.stringify(k) + ":" + canonicalJson(value[k])).join(",") + "}";
  }
  return JSON.stringify(value);
}
function derivePrivateKey(seedHex) {
  const seed = Buffer.from(seedHex.trim(), "hex");
  if (seed.length !== 32) throw new Error("seed length " + seed.length);
  const der = Buffer.concat([Buffer.from("302e020100300506032b657004220420", "hex"), seed]);
  const priv = crypto.createPrivateKey({ key: der, format: "der", type: "pkcs8" });
  const pubDer = crypto.createPublicKey(priv).export({ format: "der", type: "spki" });
  return { priv, pubHex: pubDer.subarray(-32).toString("hex") };
}
function publicKeyFromHex(pubHex) {
  const raw = Buffer.from(pubHex, "hex");
  if (raw.length !== 32) throw new Error("public key length " + raw.length);
  const der = Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), raw]);
  return crypto.createPublicKey({ key: der, format: "der", type: "spki" });
}
function verifyFrame(frame) {
  const bodyText = canonicalJson(frame.body);
  const computed = "blake3:" + blake3Hex(Buffer.from(bodyText, "utf8"));
  if (computed !== frame.digest) throw new Error("frame-tampered: " + computed + " != " + frame.digest);
  if (!frame.expires_ms || frame.expires_ms <= frame.started_ms) throw new Error("probe-stale: bad lifetime");
  if (Date.now() > frame.expires_ms) throw new Error("probe-stale: expired");
  const signers = frame.signers || [];
  const sigs = frame.signatures || [];
  if (signers.length !== 2 || sigs.length !== 2) throw new Error("signature-absent");
  if (signers[0] === signers[1]) throw new Error("signature-not-dual");
  const claim = `frame\x1f${frame.sequence}\x1f${frame.digest}\x1f${frame.started_ms}\x1f${frame.expires_ms}`;
  for (let i = 0; i < 2; i++) {
    const key = publicKeyFromHex(signers[i]);
    const ok = crypto.verify(null, Buffer.from(claim, "utf8"), key, Buffer.from(sigs[i], "hex"));
    if (!ok) throw new Error("signature-invalid at " + i);
  }
  return `${computed} signed by 2 distinct keys`;
}

const roster = JSON.parse(fs.readFileSync(OFFICE + "/orchestration-devkit/roster.json", "utf8"));
const member = (roster.members || []).find((m) => String(m.key || "").toLowerCase() === "juno");
if (!member || !member.lifestream_tls) { console.error("roster-row-absent"); process.exit(1); }
const [host, portText] = member.lifestream_tls.split(":");
const port = Number(portText);
if (!host || !port || port === 8742) { console.error("lifestream-not-tls"); process.exit(1); }

const request = JSON.stringify({ stream: true, method: "say", params: { from: member.name, to, body: message } }) + "\n";
const socket = tls.connect({
  host,
  port,
  ca: fs.readFileSync(OFFICE + "/keys/certs/ca.pem"),
  cert: fs.readFileSync(OFFICE + "/keys/certs/desk-client.pem"),
  key: fs.readFileSync(OFFICE + "/keys/certs/desk-client.key"),
  rejectUnauthorized: true,
});
let buffer = "";
let done = false;
function finish(code, payload) {
  if (done) return;
  done = true;
  try { socket.destroy(); } catch (e) {}
  if (code !== 0) console.error(payload.error || JSON.stringify(payload));
  else console.log(JSON.stringify(payload, null, 2));
  process.exit(code);
}
socket.setTimeout(20000, () => finish(1, { error: "lifestream-timeout" }));
socket.on("error", (err) => finish(1, { error: "lifestream-not-answering: " + err.message }));
socket.on("secureConnect", () => {
  if (!socket.authorized) return finish(1, { error: "tls-not-authorized: " + socket.authorizationError });
  socket.write(request);
});
socket.on("data", (chunk) => {
  buffer += chunk.toString("utf8");
  const nl = buffer.indexOf("\n");
  if (nl < 0) return;
  const line = buffer.slice(0, nl).trim();
  let frame;
  try { frame = JSON.parse(line); } catch (e) { return finish(1, { error: "lifestream-frame-malformed", line: line.slice(0, 500) }); }
  let verified;
  try { verified = verifyFrame(frame); } catch (e) { return finish(1, { error: e.message, frame }); }
  const body = frame.body || {};
  if (body.held !== true) return finish(1, { error: "lifestream-post-refused", body, frame_verified: verified });
  const messageDigest = typeof body.digest === "string" ? body.digest : "";
  const row = member.row || "";
  const claim = `lifestream|${member.name}|${row}|${messageDigest}|${TICKET}`;
  const keyA = derivePrivateKey(fs.readFileSync(OFFICE + "/keys/release-a.key", "utf8"));
  const keyB = derivePrivateKey(fs.readFileSync(OFFICE + "/keys/release-b.key", "utf8"));
  const envelope = {
    claim,
    digest: blake3Hex(Buffer.from(claim, "utf8")),
    signers: [keyA.pubHex, keyB.pubHex],
    signatures: [
      crypto.sign(null, Buffer.from(claim, "utf8"), keyA.priv).toString("hex"),
      crypto.sign(null, Buffer.from(claim, "utf8"), keyB.priv).toString("hex"),
    ],
  };
  finish(0, {
    held: true,
    route: "lifestream",
    method: "TLS script route with mTLS client cert and signed stream frame",
    name: member.name,
    member: member.key,
    roster_row: row,
    tls: true,
    address: member.lifestream_tls,
    to,
    ticket: TICKET,
    message,
    message_digest: messageDigest,
    reply_frame_digest: frame.digest,
    frame_verified: verified,
    frame,
    claim,
    signers: envelope.signers,
    signatures: envelope.signatures,
    envelope_digest: envelope.digest,
    envelope,
  });
});
