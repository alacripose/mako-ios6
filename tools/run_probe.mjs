import { spawnSync } from "node:child_process";
import { sign } from "./door_act.mjs";
import { blake3Hex } from "./b3.mjs";

const ROOT = "F:/Documents/mako-ios6";
const DOOR = "F:/Documents/systems_orchestration_manager/orchestration-devkit/target/release/devkit-example.exe";
const T2P = "T-MAKO-0001 agents=blake3:2ca9a3557df30f1f1d51ac2ae9390ad450d55cea82749f73b33322a5c94b62da@mako-ios6";
const T3 = "T-MAKO-0003 agents=blake3:44d18e7577cec3d5ebe360d72282973c58b8fa8b6a323cd3f4a0b496e20cb8c4@systems_orchestration_manager";
const SERIAL = "01acf2a84f107762";
const CAPTURE = "/home/ala/mako-run80.mp4";
const CAPTURE_LOG = "/home/ala/mako-run80.log";
const CAPTURE_SECONDS = 90;
const LOCAL_MP4 = "F:/Documents/mako-ios6/artifacts/obs/run80.mp4";
const LOCAL_PREBOOT = "F:/Documents/mako-ios6/artifacts/obs/run80-preboot.json";
const LOCAL_RETURN = "F:/Documents/mako-ios6/artifacts/obs/run80-return.json";
const SSH_BASE = ["-i", "/root/.ssh/desktop_ed25519", "-o", "BatchMode=yes", "-o", "StrictHostKeyChecking=no", "-o", "UserKnownHostsFile=/dev/null", "-o", "ConnectTimeout=5", "-o", "LogLevel=ERROR", "ala@192.168.0.38"];

function door(args, input) {
  const payload = input === undefined ? undefined : (Buffer.isBuffer(input) ? input : Buffer.from(input));
  const r = spawnSync(DOOR, args, { cwd: ROOT, input: payload, encoding: "utf8", maxBuffer: 512 * 1024 * 1024 });
  const out = r.stdout || "";
  let parsed;
  try { parsed = JSON.parse(out); } catch (e) { throw new Error("door output not JSON: " + out.slice(0, 400) + " stderr=" + (r.stderr || "").slice(0, 400)); }
  return { ...parsed, exit: r.status, stderr: r.stderr || "" };
}
function debianRun(program, args, ticket = T2P) {
  const claim = "debian-run|192.168.0.15|" + [program, ...args].join(" ") + "|" + ticket;
  const proof = sign(claim);
  const dargs = ["debian-run", "--program", program];
  for (const a of args) dargs.push("--arg", a);
  dargs.push("--ticket", ticket, "--proof", proof);
  return door(dargs);
}
function absWin(p) { return p.replaceAll("/", "\\"); }
function doorWrite(p, content, encoding = "utf8") {
  const buf = Buffer.isBuffer(content) ? content : Buffer.from(content, "utf8");
  const claim = "write|" + absWin(p) + "|blake3:" + blake3Hex(buf) + "|" + T2P;
  const proof = sign(claim);
  const input = encoding === "base64" ? Buffer.from(buf.toString("base64"), "utf8") : buf;
  return door(["write", "--path", p, "--ticket", T2P, "--encoding", encoding, "--proof", proof], input);
}
function debianPull(remote, localPath) {
  const r = debianRun("/usr/bin/ssh", [...SSH_BASE, "base64 -w0 " + remote], T2P);
  if (!r.held) throw new Error("debian base64 failed: " + JSON.stringify(r));
  const b64 = (r.stdout || "").replace(/\s+/g, "");
  const buf = Buffer.from(b64, "base64");
  if (!buf.length) throw new Error("empty pull: " + remote);
  const written = doorWrite(localPath, buf, "base64");
  return { remote, localPath, bytes: buf.length, blake3: blake3Hex(buf), written };
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function must(step, r) {
  if (!r.held) { console.log(JSON.stringify({ step, held: false, refusal: r.refusal, detail: r.detail, claim: r.claim })); process.exit(1); }
  return r;
}
function sshRun(remoteCmd) {
  return debianRun("/usr/bin/ssh", [...SSH_BASE, remoteCmd], T2P);
}
async function captureState(label) {
  let r = null;
  for (let tryNo = 0; tryNo < 3; tryNo++) {
    r = sshRun("pgrep -a -x ffmpeg 2>&1; echo ---CAPSIZE---; stat -c %s " + CAPTURE + " 2>&1");
    if (r.held && (r.stdout || "").trim().length > 0) break;
    await sleep(600);
  }
  const out = (r && r.stdout) || "";
  const marker = "---CAPSIZE---";
  const idx = out.indexOf(marker);
  const proc = idx >= 0 ? out.slice(0, idx).trim() : "";
  const sizeText = idx >= 0 ? out.slice(idx + marker.length).trim() : "";
  const size = /^[0-9]+$/.test(sizeText) ? Number(sizeText) : -1;
  const state = { label, held: r.held, refusal: r.refusal, running: proc.includes("ffmpeg"), proc, size, stdout: out, stderr: r.stderr };
  console.log(JSON.stringify({ step: "capture-state", ...state }));
  return state;
}
async function requireCaptureGrowing(label) {
  const a = await captureState(label + "-a");
  await sleep(1200);
  const b = await captureState(label + "-b");
  const growing = a.held && b.held && a.running && b.running && a.size > 0 && b.size > a.size;
  console.log(JSON.stringify({ step: "capture-growth", label, a_size: a.size, b_size: b.size, growing }));
  return { growing, a, b };
}
function isAndroidDevice(out) {
  return (out || "").split(String.fromCharCode(10)).some((line) => {
    const t = line.trim();
    return t.startsWith(SERIAL + " ") && t.includes("device");
  });
}
async function main() {
  const pre = door(["run", "--program", "adb.exe", "--ticket", T3, "--", "devices", "-l"]);
  const preOut = pre.stdout || "";
  const preOk = pre.held && isAndroidDevice(preOut);
  console.log(JSON.stringify({ step: "adb-preflight", held: pre.held, refusal: pre.refusal, ok: preOk, stdout: preOut, stderr: pre.stderr }));
  if (!preOk) { console.log(JSON.stringify({ step: "adb-preflight", held: false, detail: "phone is not in Android (adb device missing); aborting before capture" })); process.exit(1); }

  const wake = must("wake", door(["run", "--program", "adb.exe", "--ticket", T3, "--", "shell", "input", "keyevent", "KEYCODE_WAKEUP"]));
  console.log(JSON.stringify({ step: "wake", held: wake.held, stdout: wake.stdout, stderr: wake.stderr }));

  const remoteCmd = "nohup ffmpeg -y -hide_banner -loglevel error -f v4l2 -input_format mjpeg -framerate 30 -video_size 1280x720 -i /dev/video0 -t " + CAPTURE_SECONDS + " -c:v libx264 -preset ultrafast -pix_fmt yuv420p -movflags +faststart " + CAPTURE + " >" + CAPTURE_LOG + " 2>&1 & echo $!";
  const cap = must("capture-start", sshRun(remoteCmd));
  console.log(JSON.stringify({ step: "capture-start", held: cap.held, stdout: cap.stdout, stderr: cap.stderr }));
  await sleep(1500);

  const first = await requireCaptureGrowing("pre-reboot");
  const evidence = { at: new Date().toISOString(), capture: CAPTURE, log: CAPTURE_LOG, checks: [] };
  if (!first.growing) {
    console.log(JSON.stringify({ step: "capture-preboot-check", held: false, detail: "capture is not running or frames are not landing; aborting before boot", a_size: first.a.size, b_size: first.b.size, a_running: first.a.running, b_running: first.b.running }));
    process.exit(1);
  }
  evidence.checks.push({ name: "pre-reboot", growing: true, a_size: first.a.size, b_size: first.b.size, a_running: first.a.running, b_running: first.b.running });
  const logTail = sshRun("tail -n 20 " + CAPTURE_LOG + " 2>&1");
  evidence.log_tail = logTail.stdout || "";
  evidence.at = new Date().toISOString();
  let ev = doorWrite(LOCAL_PREBOOT, JSON.stringify(evidence, null, 2) + "\n");
  console.log(JSON.stringify({ step: "preboot-evidence", held: ev.held, refusal: ev.refusal, path: LOCAL_PREBOOT, bytes: ev.bytes, digest: ev.digest }));

  let bootOk = true;
  let backOk = false;
  let bootAt = null;
  const reb = door(["run", "--program", "adb.exe", "--ticket", T3, "--", "reboot", "bootloader"]);
  console.log(JSON.stringify({ step: "adb-reboot-bootloader", held: reb.held, refusal: reb.refusal, stdout: reb.stdout, stderr: reb.stderr }));
  if (!reb.held) bootOk = false;

  if (bootOk) {
    let fast = null;
    for (let i = 0; i < 40; i++) {
      const r = door(["run", "--program", "fastboot.exe", "--ticket", T3, "--", "devices"]);
      if (r.held && (r.stdout || "").includes(SERIAL)) { fast = r; break; }
      await sleep(1000);
    }
    if (!fast) {
      bootOk = false;
      console.log(JSON.stringify({ step: "fastboot-wait", held: false, detail: "no fastboot device after 40 s" }));
    } else {
      console.log(JSON.stringify({ step: "fastboot-wait", held: fast.held, stdout: fast.stdout }));
      const finalCheck = await requireCaptureGrowing("before-fastboot-boot");
      if (!finalCheck.growing) {
        bootOk = false;
        console.log(JSON.stringify({ step: "capture-before-boot", held: false, detail: "capture is not running or frames are not landing before fastboot boot; aborting before boot", a_size: finalCheck.a.size, b_size: finalCheck.b.size, a_running: finalCheck.a.running, b_running: finalCheck.b.running }));
      } else {
        evidence.checks.push({ name: "before-fastboot-boot", growing: true, a_size: finalCheck.a.size, b_size: finalCheck.b.size, a_running: finalCheck.a.running, b_running: finalCheck.b.running });
        evidence.at = new Date().toISOString();
        ev = doorWrite(LOCAL_PREBOOT, JSON.stringify(evidence, null, 2) + "\n");
        console.log(JSON.stringify({ step: "preboot-evidence-final", held: ev.held, refusal: ev.refusal, path: LOCAL_PREBOOT, bytes: ev.bytes, digest: ev.digest }));
        bootAt = new Date().toISOString();
        console.log(JSON.stringify({ step: "fastboot-boot-at", boot_at: bootAt }));
        const boot = door(["run", "--program", "fastboot.exe", "--ticket", T3, "--", "boot", "build/mako-boot-test.img"]);
        console.log(JSON.stringify({ step: "fastboot-boot", boot_at: bootAt, held: boot.held, refusal: boot.refusal, stdout: boot.stdout, stderr: boot.stderr }));
        if (!boot.held) bootOk = false;
      }
    }
  }

  const returnStart = new Date().toISOString();
  let back = null;
  let lastAt = null;
  let lastOut = "";
  let polls = 0;
  const pollLog = [];
  for (let i = 0; i < 150; i++) {
    lastAt = new Date().toISOString();
    const r = door(["run", "--program", "adb.exe", "--ticket", T3, "--", "devices", "-l"]);
    lastOut = r.stdout || "";
    polls++;
    pollLog.push({ at: lastAt, held: r.held, refusal: r.refusal, stdout: lastOut });
    if (r.held && isAndroidDevice(lastOut)) { back = r; backOk = true; break; }
    await sleep(2000);
  }
  let bootCompleted = null;
  if (backOk) {
    const bc = door(["run", "--program", "adb.exe", "--ticket", T3, "--", "shell", "getprop", "sys.boot_completed"]);
    bootCompleted = (bc.stdout || "").trim();
  }
  const gapSeconds = bootAt && backOk ? Number(((Date.parse(lastAt) - Date.parse(bootAt)) / 1000).toFixed(3)) : null;
  const returnReceipt = { schema: "mako.android-return/1", boot_at: bootAt, started_at: returnStart, returned: backOk, returned_at: backOk ? lastAt : null, gap_seconds: gapSeconds, boot_completed: bootCompleted, last_check_at: lastAt, last_adb_stdout: lastOut, polls, poll_log: pollLog, wait_seconds: 300, watchdog_seconds: 100, capture: CAPTURE };
  const rw = doorWrite(LOCAL_RETURN, JSON.stringify(returnReceipt, null, 2) + String.fromCharCode(10));
  console.log(JSON.stringify({ step: "android-return", held: backOk, boot_at: bootAt, at: lastAt, gap_seconds: gapSeconds, boot_completed: bootCompleted, stdout: back ? back.stdout : undefined, detail: backOk ? "first adb device answer after boot" : "no adb device after 300 s; continuing to collect capture before exit", receipt_path: LOCAL_RETURN, receipt_held: rw.held, receipt_digest: rw.digest }));

  let done = false;
  for (let i = 0; i < 60; i++) {
    const r = sshRun("pgrep -a -x ffmpeg 2>&1");
    if (r.held && !(r.stdout || "").includes("ffmpeg")) { done = true; break; }
    await sleep(2000);
  }
  console.log(JSON.stringify({ step: "capture-finish", done }));

  const probe = sshRun("ffprobe -v error -show_entries format=duration,size -of default=nw=1 " + CAPTURE);
  console.log(JSON.stringify({ step: "ffprobe", held: probe.held, stdout: probe.stdout, stderr: probe.stderr }));
  const atoms = sshRun("od -An -tx1 -N 32 " + CAPTURE + " 2>&1");
  console.log(JSON.stringify({ step: "atoms", held: atoms.held, stdout: atoms.stdout, stderr: atoms.stderr }));
  const pulled = debianPull(CAPTURE, LOCAL_MP4);
  console.log(JSON.stringify({ step: "pull", remote: pulled.remote, localPath: pulled.localPath, bytes: pulled.bytes, blake3: pulled.blake3, written: { held: pulled.written.held, refusal: pulled.written.refusal, bytes: pulled.written.bytes, digest: pulled.written.digest } }));
  const ok = bootOk && backOk && done;
  console.log(JSON.stringify({ step: "final", ok, bootOk, backOk, captureFinished: done, pulled: pulled.bytes }));
  if (!ok) process.exit(1);
}
main().catch((e) => { console.error(e); process.exit(1); });
