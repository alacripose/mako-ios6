import { doorWrite, debianRun } from "../../tools/door_act.mjs";

const ROOT = "F:/Documents/mako-ios6";
const SSH_BASE = ["-i", "/root/.ssh/desktop_ed25519", "-o", "BatchMode=yes", "-o", "StrictHostKeyChecking=no", "-o", "UserKnownHostsFile=/dev/null", "-o", "ConnectTimeout=5", "-o", "LogLevel=ERROR", "ala@192.168.0.38"];
const times = process.argv.slice(2);
if (!times.length) process.exit(1);
for (const t of times) {
  const remote = "/home/ala/run83-t" + t + ".jpg";
  const extract = debianRun("/usr/bin/ssh", [...SSH_BASE, "ffmpeg -y -v error -ss " + t + " -i /home/ala/mako-run83.mp4 -frames:v 1 -q:v 1 " + remote], );
  if (!extract.held) throw new Error("extract refused " + JSON.stringify(extract).slice(0, 500));
  const r = debianRun("/usr/bin/ssh", [...SSH_BASE, "base64 -w0 " + remote]);
  if (!r.held) throw new Error("base64 refused");
  const b64 = (r.stdout || "").replace(/\s+/g, "");
  const buf = Buffer.from(b64, "base64");
  const local = ROOT + "/artifacts/obs/run83-t" + t + ".jpg";
  const wr = doorWrite(local, buf, "base64");
  console.log(JSON.stringify({ t, bytes: buf.length, local, held: wr.held, digest: wr.digest }));
}
