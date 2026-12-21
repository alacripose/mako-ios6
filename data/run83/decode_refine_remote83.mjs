import { doorRead, doorWrite, debianRun } from "../../tools/door_act.mjs";

const ROOT = "F:/Documents/mako-ios6";
const SSH_BASE = ["-i", "/root/.ssh/desktop_ed25519", "-o", "BatchMode=yes", "-o", "StrictHostKeyChecking=no", "-o", "UserKnownHostsFile=/dev/null", "-o", "ConnectTimeout=5", "-o", "LogLevel=ERROR", "ala@192.168.0.38"];
const script = doorRead(ROOT + "/data/run83/decode83_refine.py");
if (!script.held) throw new Error("refine script read failed");
const b64 = Buffer.from(script.content, "utf8").toString("base64");
const remoteCmd = "python3 -c \"import base64;open('/home/ala/decode83_refine.py','wb').write(base64.b64decode('" + b64 + "'))\" && python3 /home/ala/decode83_refine.py /home/ala/mako-run83.mp4";
const r = debianRun("/usr/bin/ssh", [...SSH_BASE, remoteCmd]);
if (!r.held) throw new Error("refine ssh refused: " + JSON.stringify(r).slice(0, 1000));
const out = r.stdout || "";
const wr = doorWrite(ROOT + "/data/run83/decode83-refine-output.txt", out);
console.log(JSON.stringify({ held: r.held, exit: r.exit, bytes: Buffer.byteLength(out, "utf8"), lines: out.split(/\r?\n/).length, written: wr.held, digest: wr.digest, stderr: r.stderr }));
const keep = out.split(/\r?\n/).filter((x) => /tag=(7[4-9A-F]|8[0-9A-B]|E0|FA|FB|F4|60|61|62|63|64|70|71|72|73|EB|E1|E2|E3|E8|F1|F2)/.test(x));
console.log(keep.join("\n"));
