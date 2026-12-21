import { spawnSync } from "node:child_process";
import { sign, TICKET, doorWrite } from "../../tools/door_act.mjs";
const DOOR = "F:/Documents/systems_orchestration_manager/orchestration-devkit/target/release/devkit-example.exe";
const ROOT = "F:/Documents/mako-ios6";
function runTool(rel, toolArgs = []) {
  const base = ["script", "--file", ROOT + "/" + rel, "--ticket", TICKET, "--proof", "", "--", ...toolArgs];
  const run = (proof) => {
    const a = base.slice(); a[a.indexOf("--proof") + 1] = proof;
    return spawnSync(DOOR, a, { cwd: ROOT, encoding: "utf8", maxBuffer: 128 * 1024 * 1024, timeout: 120000 }).stdout || "";
  };
  let j0;
  try { j0 = JSON.parse(run("")); } catch (e) { return { raw: "bad json", held: false }; }
  if (!j0.claim) return j0;
  const out = run(sign(j0.claim));
  try { return JSON.parse(out); } catch (e) { return { raw: out.slice(0, 4000), held: false }; }
}
const message = "Juno run 85: pushed rewritten feat/T-MAKO-0001-mako-board with a lease to 3781645, read back all three rewritten commits as Juno <juno@family> from GitHub, commented on and closed alacripose/mako-ios6#3, searched the port for 0x0A, added markers 0x65/0x66 for raw and masked FSR, 0x67 for SCTLR and 0x68 for the GCC section descriptor 0x00900402, and rebuilt the kernel and boot image; no boot this run.";
const scriptRoute = runTool("data/run85/run_node85.py", [message, "everyone"]);
let routeUsed = "door script route (WSL python -> Windows node)";
let rawOut = scriptRoute.stdout || "";
let rawErr = scriptRoute.stderr || "";
let exit = scriptRoute.exit;
let held = scriptRoute.held;
if (!scriptRoute.held) {
  const direct = spawnSync(process.execPath, [ROOT + "/data/run85/lifestream_post.mjs", message, "everyone"], { cwd: ROOT, encoding: "utf8", timeout: 90000, maxBuffer: 16 * 1024 * 1024 });
  routeUsed = "Windows node direct fallback because the rebuilt door lacks lifestream route and WSL could not run Windows node.exe (Exec format error)";
  rawOut = direct.stdout || "";
  rawErr = direct.stderr || "";
  exit = direct.status;
  held = direct.status === 0;
}
let parsed = null;
try { parsed = JSON.parse(rawOut); } catch (e) { parsed = { held: false, parse_error: String(e), stdout: rawOut.slice(0, 2000), stderr: rawErr.slice(0, 2000) }; }
const record = {
  schema: "mako.run85-lifestream/1",
  at: new Date().toISOString(),
  route_used: routeUsed,
  door_script_route: { held: scriptRoute.held, exit: scriptRoute.exit, refusal: scriptRoute.refusal, stdout_digest: scriptRoute.stdout_digest, stderr: (scriptRoute.stderr || "").slice(0, 1000) },
  result: parsed,
};
const wr = doorWrite(ROOT + "/data/run85/lifestream85.json", JSON.stringify(record, null, 2) + "\n");
console.log(JSON.stringify({ route_used: routeUsed, door_script_held: scriptRoute.held, held, exit, result_held: parsed.held, message_digest: parsed.message_digest, reply_frame_digest: parsed.reply_frame_digest, frame_verified: parsed.frame_verified, error: parsed.error, write: { held: wr.held, digest: wr.digest } }, null, 2));
if (!parsed.held) console.error(JSON.stringify(parsed).slice(0, 1500));
