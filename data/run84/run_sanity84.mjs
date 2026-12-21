import { spawnSync } from "node:child_process";
import { doorRead, doorWrite, debianRun, TICKET } from "../../tools/door_act.mjs";
const DOOR = "F:/Documents/systems_orchestration_manager/orchestration-devkit/target/release/devkit-example.exe";
const ROOT = "F:/Documents/mako-ios6";
const SSH = ["-i","/root/.ssh/desktop_ed25519","-o","BatchMode=yes","-o","StrictHostKeyChecking=no","-o","UserKnownHostsFile=/dev/null","-o","ConnectTimeout=5","-o","LogLevel=ERROR","ala@192.168.0.38"];
const out = { at: new Date().toISOString() };
const adb = spawnSync(DOOR, ["run","--ticket",TICKET,"--program","adb.exe","--","devices","-l"], { cwd: ROOT, encoding: "utf8" });
out.adb = JSON.parse(adb.stdout || "{}");
const cap = debianRun("/usr/bin/ssh", [...SSH, "sha256sum /home/ala/mako-run83.mp4; stat -c '%s' /home/ala/mako-run83.mp4; ffprobe -v error -show_entries format=duration,size -of default=nw=1 /home/ala/mako-run83.mp4"]);
out.capture = { held: cap.held, exit: cap.exit, stdout: cap.stdout, stderr: cap.stderr };
for (const p of ["artifacts/obs/run83-preboot.json","artifacts/obs/run83-return.json","artifacts/receipts/boot-image-run83.json","data/run83/decode_final_output.txt","data/run83/decode_seg_43_57.txt","data/run83/decode_seg_49_60.txt","data/run83/decode_seg_58_72.txt"]) {
  const r = doorRead(ROOT + "/" + p, TICKET);
  out[p] = { held: r.held, bytes: r.bytes, digest: r.digest };
}
const wr = doorWrite(ROOT + "/data/run84/sanity84.json", JSON.stringify(out, null, 2) + "\n");
out.write = { held: wr.held, digest: wr.digest };
console.log(JSON.stringify(out, null, 2));
